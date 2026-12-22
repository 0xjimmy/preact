import { test, expect } from "bun:test";
import { Hono } from "hono";
import { mkdtemp, rm, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { applyCache, cacheBypassReason, createCache, memo, workersCache } from "../packages/framework/src/cache";
import { fileStore } from "../packages/framework/src/cache/file";

const policy = { revalidate: 5, stale: 3, staleIfError: 6, browser: 1, tags: ["products"], vary: ["Accept-Language"] };
test("explain a request bypass without disclosing credentials, cookies or query values", () => {
  const check = (headers: Record<string, string>, url = "/") => cacheBypassReason(new Request("https://site.test" + url, { headers }));
  expect(check({})).toBeUndefined();
  expect(check({ "Cache-Control": "max-age=0" })).toBeUndefined();
  for (const value of ["no-cache", "max-age=0, no-store"]) expect(check({ "Cache-Control": value })).toBe("request-policy");
  for (const name of ["Authorization", "Proxy-Authorization", "X-API-Key"]) expect(check({ [name]: "not-public" })).toBe("credentials");
  expect(check({ Cookie: "not-public" })).toBe("cookie");
  expect(check({ Range: "bytes=0-1" })).toBe("range");
  expect(check({}, "/?token=not-public")).toBe("private-query");
  expect(check({ "X-Draft": "yes" })).toBe("preview");
  expect(check({}, "/preview/something")).toBe("preview");
  expect(cacheBypassReason(new Request("https://site.test", { method: "POST" }))).toBe("method");
  expect(cacheBypassReason(new Request("https://site.test", { signal: AbortSignal.abort() }))).toBe("aborted");
});

test("page hits, private bypasses and background refresh keep independent clocks", async () => {
  let now = 0;
  const jobs: Promise<unknown>[] = [];
  const store = createCache({ version: "clock", now: () => now, waitUntil: (job) => jobs.push(job) });
  const app = new Hono();
  const clock = { revalidate: 10, stale: 15 };
  app.get(
    "/clock",
    store.response(clock, (request) => app.fetch(request)),
    (c) => {
      applyCache(c, clock);
      return c.text(String(now));
    },
  );
  async function read(headers: Record<string, string> = {}) {
    const result = await app.request("/clock", { headers });
    return [await result.text(), result.headers.get("Age")];
  }
  expect(await read()).toEqual(["0", null]);
  now = 120;
  expect(await read()).toEqual(["0", "0"]);
  for (const headers of [{ cookie: "example" }, { "cache-control": "no-cache" }, { authorization: "example" }]) expect(await read(headers)).toEqual(["120", null]);
  now = 9999;
  expect(await read()).toEqual(["0", "9"]);
  now = 10000;
  expect(await read()).toEqual(["0", "10"]);
  expect(jobs).toHaveLength(1);
  await Promise.all(jobs);
  expect(await read()).toEqual(["10000", "0"]);
  now = 35000;
  expect(await read()).toEqual(["35000", null]);
  expect(jobs).toHaveLength(1);
});

test("HTTP uses separate lifetimes and bypasses private requests", async () => {
  const app = new Hono().get("*", (c) => {
    applyCache(c, c.req.path === "/private" ? false : policy);
    return c.text("hello");
  });
  const { headers } = await app.request("/");
  expect(headers.get("cache-control")).toBe("public, max-age=1");
  expect(headers.get("cdn-cache-control")).toBe("public, max-age=5, stale-while-revalidate=3, stale-if-error=6");
  expect(headers.get("cache-tag")).toBe("products");
  expect(headers.get("vary")).toBe("accept-language");
  for (const path of ["/private", "/draft", "/?preview=true", "/?token=x"]) expect((await app.request(path)).headers.get("cache-control")).toBe("private, no-store");
  for (const name of ["authorization", "cookie", "range", "x-draft"])
    expect((await app.request("/", { headers: { [name]: "x" } })).headers.get("cache-control")).toBe("private, no-store");
});
test("memo shares one read per request", async () => {
  let n = 0;
  const app = new Hono().get("/", async (c) => {
    const load = async () => ++n;
    const a = memo(c, "item", load);
    expect(a).toBe(memo(c, "item", load));
    return c.text(String(await a));
  });
  expect(await Promise.all([app.request("/"), app.request("/")]).then((results) => Promise.all(results.map((r) => r.text())))).toEqual(["1", "2"]);
});
test("public data and HTML fragments deduplicate, expire, and respect purge fences", async () => {
  let now = 0,
    n = 0;
  const jobs: Promise<unknown>[] = [];
  const cache = createCache({ version: "v1", now: () => now, waitUntil: (job) => jobs.push(job) });
  const read = () => cache.data("fragment", policy, async () => "<p>" + ++n + "</p>");
  expect(await Promise.all([read(), read()])).toEqual(["<p>1</p>", "<p>1</p>"]);
  now = 5000;
  expect(await Promise.all([read(), read()])).toEqual(["<p>1</p>", "<p>1</p>"]);
  await Promise.all(jobs);
  expect(await read()).toBe("<p>2</p>");
  now = 13000;
  const fail = () =>
    cache.data<string>("fragment", policy, async () => {
      throw new Error("offline");
    });
  expect(await fail()).toBe("<p>2</p>");
  now = 16000;
  await expect(fail()).rejects.toThrow("offline");
  const ready = Promise.withResolvers<void>(),
    resume = Promise.withResolvers<void>();
  const old = cache.data("fragment", policy, async () => {
    ready.resolve();
    await resume.promise;
    return "old";
  });
  await ready.promise;
  await cache.purge({ tags: ["products"] });
  expect(await read()).toBe("<p>3</p>");
  resume.resolve();
  await old;
  expect(await read()).toBe("<p>3</p>");
});
test("Hono refresh uses a separate request, exact path, origin, query, and variant", async () => {
  let now = 0,
    n = 0;
  const jobs: Promise<unknown>[] = [];
  const cache = createCache({ version: "v1", now: () => now, waitUntil: (job) => jobs.push(job) });
  const app = new Hono();
  app.get(
    "/*",
    cache.response(policy, (r) => app.fetch(r)),
    (c) => {
      applyCache(c, policy);
      return c.html("🔥" + ++n);
    },
  );
  const read = async (path = "/a", language = "en") => (await app.request(path, { headers: { "Accept-Language": language } })).text();
  expect(await Promise.all([read(), read()])).toEqual(["🔥1", "🔥1"]);
  expect(await read("/a", "fr")).toBe("🔥2");
  expect(await read("/a?x")).toBe("🔥3");
  expect(await read("https://example.org/a")).toBe("🔥4");
  expect(await read("/ab")).toBe("🔥5");
  await cache.invalidate({ path: "/a" });
  expect(await read()).toBe("🔥1");
  await Promise.all(jobs);
  expect(await read()).toBe("🔥6");
  await cache.purge({ path: "/a" });
  expect(await read("/ab")).toBe("🔥5");
  expect(await read()).toBe("🔥7");
  now = 8000;
  expect(await read()).toBe("🔥8");
});
test("last good response survives blocking failures only inside allowance", async () => {
  let now = 0;
  const cache = createCache({ version: "v1", now: () => now });
  const app = new Hono().get("/", cache.response(policy), (c) => {
    if (now) return c.text("failed", 503);
    applyCache(c, policy);
    return c.text("good");
  });
  expect(await (await app.request("/")).text()).toBe("good");
  now = 9000;
  expect(await (await app.request("/")).text()).toBe("good");
  now = 11000;
  expect((await app.request("/")).status).toBe(503);
});
test("never share rejected responses, even on concurrent misses", async () => {
  for (const path of ["redirect", "cookie", "private", "vary", "partial", "error", "broken"]) {
    let n = 0;
    const cache = createCache({ version: "v1" });
    const app = new Hono().get("*", cache.response(policy), (c) => {
      n++;
      applyCache(c, policy);
      if (path === "redirect") return c.redirect("/");
      if (path === "cookie") c.header("Set-Cookie", "user=a");
      if (path === "private") c.header("Cache-Control", "private");
      if (path === "vary") c.header("Vary", "*");
      if (path === "partial") return c.text("partial", 206);
      if (path === "error") return c.text("error", 500);
      if (path === "broken")
        return c.body(
          new ReadableStream({
            start(controller) {
              controller.error(new Error("broken"));
            },
          }),
        );
      return c.text("body");
    });
    await Promise.all([app.request("/"), app.request("/")]);
    await app.request("/");
    expect(n).toBe(3);
  }
});
test("file snapshots survive reopening, bound entries and isolate versions", async () => {
  const dir = await mkdtemp(join(tmpdir(), "cache-"));
  try {
    const open = (version = "a") => createCache({ version, store: fileStore(join(dir, "snapshot")), limit: 2 });
    let n = 0;
    const load = async () => ++n;
    expect(await open().data("a", policy, load)).toBe(1);
    expect(await open().data("b", policy, load)).toBe(2);
    expect(await open().data("a", policy, load)).toBe(1);
    expect(await open("b").data("a", policy, load)).toBe(3);
    expect(await open().data("a", policy, load)).toBe(4);
    expect(await readdir(dir)).toEqual(["snapshot"]);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test("reject bad keys, unsafe variants, and invalid paths", async () => {
  const cache = createCache({ version: "a" });
  await expect(cache.data("", policy, async () => 1)).rejects.toThrow("key");
  expect(() => cache.response({ ...policy, vary: ["Cookie"] })).toThrow("variant");
  expect(() => cache.invalidate({ path: "/a/../b" })).toThrow("path");
  expect(() => cache.purge({ tags: [] })).toThrow("tags");
  const edge = workersCache({ invalidate: async (options) => options, purge: async (options) => options });
  expect(await edge.invalidate({ tags: ["item"] })).toEqual({ tags: ["item"] });
  expect(await edge.purge({ path: "/item" })).toEqual({ pathPrefixes: ["/item"] });
});

test("warm selected public paths and authenticate a fixed invalidation webhook", async () => {
  const cache = createCache({ version: "v1" });
  const app = new Hono();
  const secret = crypto.randomUUID();
  let renders = 0;
  app.get("/items/:id", cache.response(policy), (c) => {
    applyCache(c, policy);
    return c.text(String(++renders));
  });
  app.post("/refresh", async (c) => {
    if (c.req.header("Authorization") !== "Bearer " + secret) return c.body(null, 401);
    await cache.invalidate({ tags: ["products"] });
    return c.body(null, 204);
  });
  for (const path of ["/items/1", "/items/2"]) await app.request(path);
  expect((await app.request("/refresh", { method: "POST" })).status).toBe(401);
  expect(await (await app.request("/items/1")).text()).toBe("1");
  expect((await app.request("/refresh", { method: "POST", headers: { Authorization: "Bearer " + secret } })).status).toBe(204);
  expect(await (await app.request("/items/1")).text()).toBe("3");
});
