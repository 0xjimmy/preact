import { expect, test } from "bun:test";
import { Hono } from "hono";
import { renderToString } from "preact-render-to-string";
import { stream, progressive, Deferred } from "@0xjimmy/preact/server";

function gate() {
  let open!: () => void;
  const promise = new Promise<void>((resolve) => {
    open = resolve;
  });
  return { promise, open };
}

async function read(reader: ReadableStreamDefaultReader<Uint8Array>) {
  return new TextDecoder().decode((await reader.read()).value);
}

test("the head arrives before slow ordered content with the chosen status and headers", async () => {
  const data = gate();
  const app = new Hono().get("/", (c) => {
    c.status(202);
    c.header("X-Test", "kept");
    c.header("CDN-Cache-Control", "public");
    return stream(
      c,
      async function* () {
        await data.promise;
        yield <p>First</p>;
        yield <p>Second</p>;
      },
      { title: "A & B", lang: "fr", root: { "data-style": "nova" }, styles: ["/one.css"] },
    );
  });
  const response = await app.request("/");
  expect(response.status).toBe(202);
  expect(response.headers.get("X-Test")).toBe("kept");
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(response.headers.get("CDN-Cache-Control")).toBeNull();
  const reader = response.body!.getReader();
  const head = await read(reader);
  expect(head).toStartWith('<!doctype html><html lang="fr" data-style="nova">');
  expect(head).toContain("<title>A &amp; B</title>");
  expect(head).toContain('href="/one.css"');
  expect(head).not.toContain("<script");
  expect(head).toEndWith("<body>");
  data.open();
  expect(await read(reader)).toBe("<p>First</p>");
  expect(await read(reader)).toBe("<p>Second</p>");
  expect(await read(reader)).toBe("</body></html>");
  expect((await reader.read()).done).toBe(true);
});

test("head errors reach Hono, late errors retain status without exception details", async () => {
  function Fail(): never {
    throw new Error("sensitive");
  }
  const app = new Hono()
    .onError((_error, c) => c.text("failed", 503))
    .get("/:mode", (c) =>
      stream(
        c,
        async function* () {
          yield <p>Ready</p>;
          yield <Fail />;
        },
        { head: c.req.param("mode") === "early" ? <Fail /> : null, fallback: <p>Unavailable</p> },
      ),
    );
  expect((await app.request("/early")).status).toBe(503);
  const result = await app.request("/late");
  expect(result.status).toBe(200);
  const body = await result.text();
  expect(body).not.toContain("sensitive");
  expect(body).toEndWith("<p>Ready</p><p>Unavailable</p></body></html>");
});

test("request abort, consumer cancellation and timeout signal work, even during a pending read", async () => {
  for (const mode of ["request", "reader", "timeout"]) {
    const started = gate();
    const request = new AbortController();
    let aborted = false;
    const app = new Hono().get("/", (c) =>
      stream(
        c,
        async function* (signal) {
          started.open();
          await new Promise<void>((resolve) =>
            signal.addEventListener("abort", () => {
              aborted = true;
              resolve();
            }),
          );
          yield "late";
        },
        { timeout: mode === "timeout" ? 20 : 1000, fallback: "expired" },
      ),
    );
    const response = await app.request("/", { signal: request.signal });
    const reader = response.body!.getReader();
    await read(reader);
    const next = read(reader);
    await started.promise;
    if (mode === "request") request.abort();
    if (mode === "reader") await reader.cancel();
    expect(await next).toBe(mode === "timeout" ? "expired</body></html>" : "");
    expect(aborted).toBe(true);
    expect((await reader.read()).done).toBe(true);
  }
});

test("progressive slots resolve independently, failed sections retain the fallback", async () => {
  const slow = gate();
  const app = new Hono().get("/", (c) =>
    progressive(
      c,
      [
        {
          id: "first",
          fallback: "waiting",
          render: async () => {
            await slow.promise;
            return <p>slow</p>;
          },
        },
        { id: "second", fallback: "loading", render: () => <p>fast</p> },
        {
          id: "third",
          fallback: "offline",
          render: () => {
            throw Error("sensitive");
          },
        },
      ],
      { script: "/entry.js", nonce: "nonce", title: "Sections", description: "Two sections" },
    ),
  );
  const response = await app.request("/");
  const reader = response.body!.getReader();
  const head = await read(reader);
  expect(head).toContain('src="/entry.js"');
  expect(head).toContain("async");
  expect(head).toContain('nonce="nonce"');
  expect(head).toContain('<meta name="description" content="Two sections"/>');
  expect(head).toContain('<main><div data-slot="first">waiting</div>');
  expect(head).toContain('data-slot="third">offline</div>');
  expect(await read(reader)).toBe('<template data-resolved="second"><p>fast</p></template><!--resolved-->');
  slow.open();
  expect(await read(reader)).toBe('<template data-resolved="first"><p>slow</p></template><!--resolved-->');
  expect(await read(reader)).toBe("</body></html>");
});

test("deferred shell contains only the fallback and URL, and the endpoint checks each request", async () => {
  const app = new Hono().get("/private", (c) => {
    c.header("Cache-Control", "private, no-store");
    if (!c.req.header("Authorization")) return c.text("Unauthorized", 401);
    return c.html(renderToString(<p>Personal</p>));
  });
  const shell = renderToString(<Deferred src="/private" fallback={<p>Sign in</p>} />);
  expect(shell).toBe('<div data-deferred="/private"><p>Sign in</p></div>');
  expect((await app.request("/private")).status).toBe(401);
  const result = await app.request("/private", { headers: { Authorization: "test" } });
  expect(result.headers.get("Cache-Control")).toBe("private, no-store");
  expect(await result.text()).toBe("<p>Personal</p>");
  for (const src of ["https://external.example", "//external.example", "/\\external.example", "javascript:alert()"])
    expect(() => renderToString(<Deferred src={src} fallback={null} />)).toThrow();
});

test("duplicate slot names fail before rendering and a progressive timeout stops pending work", async () => {
  let started = 0;
  let aborted = false;
  const section = {
    id: "item",
    fallback: "pending",
    async render(signal: AbortSignal) {
      started++;
      await new Promise<void>((resolve) =>
        signal.addEventListener("abort", () => {
          aborted = true;
          resolve();
        }),
      );
      return "expired result";
    },
  };
  const app = new Hono()
    .onError((_error, c) => c.text("invalid", 500))
    .get("/:mode", (c) => progressive(c, c.req.param("mode") === "duplicate" ? [section, section] : [section], { script: "/entry.js", timeout: 20 }));
  expect((await app.request("/duplicate")).status).toBe(500);
  expect(started).toBe(0);
  const body = await (await app.request("/once")).text();
  expect(started).toBe(1);
  expect(aborted).toBe(true);
  expect(body).toEndWith('data-slot="item">pending</div></main></body></html>');
});
