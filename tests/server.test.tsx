import { describe, expect, test } from "bun:test";
import { Hono } from "hono";
import { hc, type InferResponseType } from "hono/client";
import { validator } from "hono/validator";
import { ThemeScript } from "@0xjimmy/preact/ui";
import { html, page, staticRoute } from "@0xjimmy/preact/server";
import { getPrerender } from "../packages/framework/src/server/plan";

describe("native Hono rendering", () => {
  test("Create attributes are present before the theme loads and cannot replace document markup", async () => {
    const app = new Hono()
      .get(
        "/",
        page({ lang: "ar", root: { dir: "rtl", "data-style": "vega", "data-base-color": "stone" }, head: <ThemeScript /> }, () => <main />),
      )
      .get("/value", (c) => html(c, null, { root: { "data-note": 'a"b' } }))
      .get("/bad", (c) => {
        // @ts-expect-error Only direction and data attributes belong in root.
        return html(c, null, { root: { onload: "invalid" } });
      })
      .onError((error, c) => c.text(error.message, 400));
    expect(await (await app.request("/")).text()).toStartWith(
      '<!doctype html><html lang="ar" dir="rtl" data-style="vega" data-base-color="stone"><head><meta charset="utf-8"/><script data-theme-init>',
    );
    expect(await (await app.request("/value")).text()).toContain('data-note="a&quot;b"');
    expect((await app.request("/bad")).status).toBe(400);
  });

  test("the optional theme script runs directly after the charset and supports the request nonce", async () => {
    const app = new Hono().get(
      "/",
      page({ head: <ThemeScript nonce="one" />, title: "Home", description: 'A "quote" & <tag>', nonce: "one", styles: ["/base.css"], script: "/home.js" }, () => <main />),
    );
    const body = await (await app.request("/")).text();
    expect(body).toStartWith('<!doctype html><html lang="en"><head><meta charset="utf-8"/><script data-theme-init nonce="one">');
    expect(body.indexOf("</script>")).toBeLessThan(body.indexOf('rel="stylesheet"'));
    expect(body).toContain('<meta name="description" content="A &quot;quote&quot; &amp; &lt;tag>"/>');
    expect(body.match(/<script /g)).toHaveLength(2);
  });

  test("uses the current Hono context, status, metadata and CSP", async () => {
    const app = new Hono<{ Variables: { user: string } }>()
      .use(async (c, next) => {
        c.set("user", c.req.header("x-user") ?? "guest");
        c.header("X-Frame-Options", "DENY");
        await next();
      })
      .get("/item/:id", async (c) => {
        const { id } = c.req.param();
        const user: string = c.get("user");
        // @ts-expect-error The path has no slug parameter.
        void c.req.param().slug;
        await Bun.sleep(id === "a" ? 5 : 1);
        const title = id + " " + user;
        c.header("Content-Security-Policy", "script-src 'nonce-demo'");
        c.status(201);
        return html(
          c,
          <main>
            <h1>{title}</h1>
          </main>,
          { title, lang: "fr", cache: { revalidate: 10 }, script: "/app.js", nonce: "demo", styles: ["/style.css"], head: <link rel="canonical" href={c.req.url} /> },
        );
      });
    await Promise.all(
      ["a", "b", "c"].map(async (id) => {
        const res = await app.request("/item/" + id, { headers: { "x-user": "<" + id + ">" } });
        expect(res.status).toBe(201);
        expect(res.headers.get("X-Frame-Options")).toBe("DENY");
        expect(res.headers.get("Cache-Control")).toBe("private, no-store");
        const body = await res.text();
        expect(body).toStartWith('<!doctype html><html lang="fr">');
        expect(body).toContain('<link rel="stylesheet" href="/style.css"');
        expect(body).toContain('<link rel="canonical" href="http://localhost/item/' + id + '"');
        expect(body).toContain('<script type="module" nonce="demo" src="/app.js"></script>');
        expect(body).toContain("<title>" + id + " &lt;" + id + "></title>");
        expect(body).toContain("<h1>" + id + " &lt;" + id + "></h1>");
      }),
    );
  });

  test("preserves callback validation, RPC paths, typed JSON and raw responses", async () => {
    const router = new Hono()
      .get(
        "/post/:slug",
        page<"/post/:slug">({ prerender: { params: () => [{ slug: "one" }] } }, (c) => {
          const slug: string = c.req.param("slug");
          return <h1>{slug}</h1>;
        }),
      )
      .get("/api/:slug", staticRoute({ params: () => [{ slug: "one" }] }), (c) => c.json({ name: c.req.param("slug") }))
      .post(
        "/edit",
        validator("form", (values, c) => (typeof values["name"] === "string" ? { name: values["name"] } : c.text("Missing", 400))),
        (c) => {
          const name: string = c.req.valid("form").name;
          return c.redirect("/post/" + name, 303);
        },
      )
      .get(
        "/text",
        page(() => new Response("example", { headers: { "Content-Type": "text/plain" } })),
      );
    const app = new Hono().route("/blog", router);
    expect(getPrerender(app.routes[0]!.handler)).toBeTruthy();
    const client = hc<typeof app>("/");
    expect(client.blog.post[":slug"].$path({ param: { slug: "one" } })).toBe("/blog/post/one");
    type Article = InferResponseType<(typeof client.blog.api)[":slug"]["$get"], 200>;
    const article: Article = { name: "one" };
    // @ts-expect-error The JSON contract has no title.
    void article.title;
    expect(await (await app.request("/blog/api/one")).json()).toEqual(article);
    expect((await app.request("/blog/post/missing")).status).toBe(404);
    expect((await app.request("/blog/api/missing")).status).toBe(404);
    expect(await (await app.request("/blog/text")).text()).toBe("example");
    expect((await app.request("/blog/edit", { method: "POST" })).status).toBe(400);
    const form = await app.request("/blog/edit", { method: "POST", body: new URLSearchParams({ name: "one" }) });
    expect(form.status).toBe(303);
    expect(form.headers.get("Location")).toBe("/post/one");
  });

  test("defaults to HTML without JavaScript and never caches a failure", async () => {
    const app = new Hono()
      .get(
        "/",
        page(() => (
          <details>
            <summary>Open</summary>Text
          </details>
        )),
      )
      .get(
        "/public",
        page({ cache: { revalidate: 5 } }, () => <p>Shared</p>),
      )
      .get(
        "/missing",
        page({ cache: { revalidate: 5 } }, (c) => {
          c.status(404);
          return "Missing";
        }),
      )
      .get(
        "/error",
        page(() => {
          throw new Error("hidden");
        }),
      )
      .onError((_, c) => c.text("Failure", 500));
    const res = await app.request("/");
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await res.text()).not.toContain("<script");
    expect((await app.request("/public")).headers.get("CDN-Cache-Control")).toContain("max-age=5");
    expect((await app.request("/public", { headers: { cookie: "a=1" } })).headers.get("Cache-Control")).toBe("private, no-store");
    const failure = await app.request("/missing");
    expect(failure.status).toBe(404);
    expect(failure.headers.get("CDN-Cache-Control")).toBeNull();
    expect(failure.headers.get("Cache-Control")).toBe("private, no-store");
    expect((await app.request("/error")).status).toBe(500);
    expect(() => page({ prerender: { params: () => [], fallback: "generate" } }, () => null)).toThrow("cache");
  });
});
