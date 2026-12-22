import { afterEach, beforeEach, test } from "bun:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Hono } from "hono";
import { h } from "preact";
import { page, staticRoute } from "@0xjimmy/preact/server";
import { prerender } from "../packages/framework/src/build/prerender";

let outDir: string;
beforeEach(async () => {
  outDir = await mkdtemp(join(tmpdir(), "prerender-"));
});
afterEach(() => rm(outDir, { recursive: true, force: true }));

test("Hono generates locale and page parameters, static assets, feeds and a sitemap", async () => {
  const app = new Hono()
    .get(
      "/",
      page({ prerender: true, styles: ["/assets/main.css"] }, () => h("a", { href: "/fr/2" }, "fr")),
    )
    .get(
      "/:lang/:number",
      page({ prerender: { params: async () => [{ lang: "fr", number: "2" }] } }, (c) => c.req.param("lang") + " " + c.req.param("number")),
    )
    .get(
      "/404.html",
      page({ prerender: true }, () => "missing"),
    )
    .get("/feed.xml", staticRoute(), () => new Response("<rss/>", { headers: { "Content-Type": "application/rss+xml" } }))
    .get("/robots.txt", staticRoute(), (c) => c.text("Allow: /"))
    .get("/data.json", staticRoute(), (c) => c.json({ ok: true }));
  await Bun.write(join(outDir, "assets/main.css"), "body{}");
  const results = await prerender(app, { outDir, site: "https://example.com", sitemap: true, validateLinks: true });
  assert.equal(results.length, 7);
  for (const item of results) assert.equal(Bun.file(join(outDir, item.file)).size, item.bytes);
  assert.deepEqual(results.find((item) => item.path === "/")?.dependencies, ["/assets/main.css", "/fr/2"]);
  assert.match(await Bun.file(join(outDir, "fr/2/index.html")).text(), /fr 2/);
  assert.match(await Bun.file(join(outDir, "sitemap.xml")).text(), /https:\/\/example.com\/fr\/2/);
  assert.deepEqual(await Bun.file(join(outDir, "data.json")).json(), { ok: true });
  assert.equal((await app.request("/fr/3")).status, 404);
});

test("reject unsafe inputs, duplicate files and asset collisions", async () => {
  const app = new Hono().get("*", (c) => c.html("<html></html>"));
  for (const path of ["//example.org", "/..", "/a/%2e%2e", "/%252F", "/%5C", "/x?token=1", "/CON", "/.env", "/assets/a", "/_headers"]) {
    await assert.rejects(prerender(app, { outDir, paths: [path] }), /path|segment/);
  }
  for (const paths of [
    ["/a", "/a/"],
    ["/a", "/a/index.html"],
    ["/A", "/a"],
  ]) {
    await assert.rejects(prerender(app, { outDir, paths }), /Duplicate|collision/);
  }
  const asset = join(outDir, "index.html");
  await Bun.write(asset, "keep");
  await assert.rejects(prerender(app, { outDir, paths: ["/"] }), /collision/);
  assert.equal(await Bun.file(asset).text(), "keep");
  await symlink(outDir, join(outDir, "linked"));
  await assert.rejects(prerender(app, { outDir, paths: ["/linked"] }), /Unsafe asset/);
});

test("reject incomplete, private and unsuccessful responses and remove successful siblings", async () => {
  const app = new Hono()
    .get(
      "/",
      page({ prerender: true }, () => "good"),
    )
    .get("/private", (c) => c.html("<html></html>", 200, { "Cache-Control": "private" }))
    .get("/cookie", (c) => c.html("<html></html>", 200, { "Set-Cookie": "session=1" }))
    .get("/draft", (c) => c.html("<html></html>"))
    .get(
      "/account",
      page(() => "session"),
    )
    .get("/wrong.json", (c) => c.html("<html></html>"))
    .get("/redirect", (c) => c.redirect("/"))
    .get("/broken", (c) => c.html("<html>"))
    .get("/wrong", (c) => c.json({}));
  for (const path of ["/account", "/wrong.json", "/private", "/cookie", "/draft", "/redirect", "/missing", "/broken", "/wrong"]) {
    await assert.rejects(prerender(app, { outDir, paths: [path] }), new RegExp("failed for " + path));
    assert.equal(await Bun.file(join(outDir, "index.html")).exists(), false);
  }
});

test("discovery requests only selected anchors and validates local paths", async () => {
  const app = new Hono()
    .get("/", staticRoute(), (c) => c.html('<html><a href="/next">Go</a><a href="/private">Skip</a><a href="https://example.com/ext"></a></html>'))
    .get("/next", (c) => c.html("<html></html>"))
    .get("/private", () => {
      throw new Error("unexpected request");
    });
  const discover = (path: string) => path === "/next";
  await assert.rejects(prerender(app, { outDir, discover, validateLinks: true }), /Missing link \/private/);
  await assert.rejects(prerender(app, { outDir, discover, maxPages: 1 }), /limit/);
  assert.deepEqual(
    (await prerender(app, { outDir, discover })).map((item) => item.path),
    ["/", "/next"],
  );
});

test("enforce timeouts, retry and reuse only explicit matching inputs", async () => {
  let count = 0;
  const app = new Hono()
    .get("/data.json", staticRoute(), (c) => c.json({ count: ++count }, count === 1 ? 503 : 200))
    .get("/slow", staticRoute(), async (c) => {
      await Bun.sleep(60);
      return c.html("<html></html>");
    });
  await assert.rejects(prerender(app, { outDir, timeout: 5, include: (path) => path === "/slow" }), /failed for \/slow/);
  const directory = await mkdtemp(join(tmpdir(), "reuse-"));
  try {
    for (const [key, reused] of [
      ["a", false],
      ["a", true],
      ["b", false],
    ] as const) {
      const results = await prerender(app, { outDir, retries: 1, exclude: (path) => path === "/slow", reuse: { directory, key } });
      assert.equal(results[0]?.reused, reused);
      await rm(join(outDir, "data.json"));
    }
    assert.equal(count, 3);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
