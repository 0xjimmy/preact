import { expect, test } from "bun:test";
import { hc } from "hono/client";
import { preview } from "@0xjimmy/preact/build";
import type { App } from "../packages/starter/src/app";

const built = test.if(!!process.env["CHECK_BUILD"]);

built("each docs page loads one section script and server-rendered examples stay script-free", async () => {
  const root = "packages/docs/dist";
  const { pages, files, assets } = await Bun.file(root + "/manifest.json").json();
  const scripts = new Map<string, { bytes: number; imports: string[] }>(files.map((asset: { path: string }) => [asset.path, asset]));
  const byPath = new Map<string, string>();
  for (const page of pages as { path: string; file: string }[]) {
    const html = await Bun.file(root + "/public/" + page.file).text();
    if (page.path.startsWith("/examples")) {
      if (["/examples/about", "/examples/article"].includes(page.path)) expect(html, page.path).not.toContain("<script");
      continue;
    }
    const modules = [...html.matchAll(/<script type="module" src="([^"]+)"/g)];
    expect(modules, page.path).toHaveLength(1);
    const src = modules[0]![1]!;
    expect(scripts.get(src)?.imports, page.path).toEqual([]);
    byPath.set(page.path, src);
  }
  const { components } = await Bun.file("packages/docs/.generated/navigation.json").json();
  for (const { slug } of components) {
    const src = byPath.get("/docs/components/" + slug);
    expect(src, slug).toBeDefined();
    expect(src, slug).not.toBe(assets.catalog);
  }
  expect(byPath.get("/docs/components/tabs")).toBe(byPath.get("/docs/components/accordion"));
  for (const path of ["/docs/components/tabs", "/docs/framework", "/docs/installation"]) {
    expect(scripts.get(byPath.get(path)!)!.bytes, path).toBeLessThan(250_000);
  }
  expect(scripts.get(assets.starter)?.imports.some((entry) => entry.endsWith(".js"))).toBeTrue();
});

built("a standalone Hono client, CSP-free documents and the native form use the production starter", async () => {
  const server = await preview({ outDir: "packages/starter/dist", port: 0 });
  try {
    const client = hc<App>(server.url.href);
    const result = await client.api.greet[":name"].$get({ param: { name: "Casey" } });
    expect(await result.json()).toEqual({ greeting: "Hello, Casey" });
    const post = (name: string, origin = server.url.origin) =>
      fetch(new URL("/hello", server.url), { method: "POST", body: new URLSearchParams({ name }), headers: { Origin: origin }, redirect: "manual" });
    expect((await post("", "https://other.test")).status).toBe(403);
    expect((await post(" ")).status).toBe(400);
    const response = await post("<b>Casey</b>");
    expect(response.status).toBe(303);
    const live = await fetch(new URL(response.headers.get("location")!, server.url));
    expect(live.headers.get("cache-control")).toBe("private, no-store");
    const html = await live.text();
    expect(html).toContain("Hello, &lt;b");
    expect(html).not.toContain("<b>Casey");
    expect(html).not.toContain("<script");
  } finally {
    await server.stop(true);
  }
});

built("the docs publish the source that runs and keep live routes outside public output", async () => {
  const root = "packages/docs/dist";
  const manifest = await Bun.file(root + "/manifest.json").json();
  const file = (path: string) => Bun.file(root + "/public/" + path);
  const starter = await Bun.file("packages/starter/src/client.ts").text();
  const sources = await Bun.file("packages/docs/.generated/examples.json").json();
  expect(sources["src/client.ts"]).toBe(starter);
  const routes = await Bun.file("packages/docs/.generated/handlers.json").json();
  const home = routes["GET /"];
  expect(sources[home.file].slice(home.start, home.end)).toContain('<Count props={{ id: "total", initial: 0 }} when="interaction" />');
  const cached = routes["GET /cached/:item"];
  const policy = cached.settings.find((item: { name: string }) => item.name === "policy");
  expect(sources[cached.file].slice(policy.start, policy.end)).toContain("revalidate: 10, stale: 15");
  expect(sources["docs/cloudflare.config.ts"]).toBe(await Bun.file("packages/docs/cloudflare.config.ts").text());
  for (const page of manifest.pages as { path: string }[]) {
    if (page.path.startsWith("/examples")) continue;
    const html = await file((page.path === "/" ? "" : page.path.slice(1) + "/") + "index.html").text();
    expect(html, page.path).toStartWith('<!doctype html><html lang="en"><head><meta charset="utf-8"/><script data-theme-init>');
  }
  expect(sources["examples/streams.tsx"]).toBe(await Bun.file("packages/docs/src/examples/streams.tsx").text());
  expect(manifest.runtime).toContain("GET /examples/cached/:item");
  for (const path of ["examples/live/index.html", "examples/cached/one/index.html", "examples/stream/index.html", "bench/index.html", "manifest.json", "server/index.js"])
    expect(await file(path).exists()).toBeFalse();
  expect(await file("examples/about/index.html").text()).not.toContain("<script");
  expect(await file("examples/client/index.html").text()).not.toContain("<form");
  expect(await file("examples/search/index.html").text()).toContain("<form");
  expect(await file("docs/framework/rendering/index.html").text()).toContain("Ordered streaming");
  expect(await file("fonts/geist.woff2").exists()).toBeTrue();
  const server = await preview({ outDir: root, port: 0 });
  try {
    const get = (path: string, init?: RequestInit) => fetch(new URL("/examples/" + path, server.url), init);
    const open = await get("cached/one");
    const hit = await get("cached/one");
    expect(open.headers.get("Server-Timing")).toContain('policy;desc="public, max-age=10');
    expect(hit.headers.get("Server-Timing")).toContain('age;desc="' + hit.headers.get("Age") + '"');
    expect(await open.text()).toBe(await hit.text());
    expect(hit.headers.get("Age")).toBeTruthy();
    expect(hit.headers.get("CDN-Cache-Control")).toContain("stale-while-revalidate=15");
    for (const headers of [{ cookie: "a=1" }, { authorization: "test" }]) {
      const bypass = await get("cached/one", { headers });
      expect(bypass.headers.get("Age")).toBeNull();
      expect(bypass.headers.get("Cache-Control")).toBe("private, no-store");
      expect(bypass.headers.get("Server-Timing")).toBeNull();
    }
    for (const path of ["live", "stream", "results?q=server", "cached/two"]) expect(await (await get(path)).text(), path).not.toContain("<script");
    expect((await get("cached/unknown")).status).toBe(404);
    expect((await get("articles/missing")).status).toBe(404);
    expect((await get("fragment/private")).status).toBe(401);
    expect((await get("api/search")).status).toBe(400);
    expect(await (await get("api/search?q=server")).json()).toEqual({ topics: ["Server rendering", "Server fragments"] });
    const progressive = await (await get("progressive")).text();
    expect(progressive.indexOf('data-resolved="details"')).toBeGreaterThan(-1);
    expect(progressive.indexOf('data-resolved="details"')).toBeLessThan(progressive.indexOf('data-resolved="summary"'));
  } finally {
    await server.stop(true);
  }
});
