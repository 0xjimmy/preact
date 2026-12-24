import { expect, test } from "bun:test";
import { hc } from "hono/client";
import { preview } from "@0xjimmy/preact/build";
import { defaultTypeset, typesetFonts } from "../packages/docs/src/pages/typeset/model";
import type { App } from "../packages/starter/src/app";

const built = test.if(!!process.env["CHECK_BUILD"]);

built("font preloads and section styles share versioned font URLs", async () => {
  const root = "packages/docs/dist";
  const { assets } = await Bun.file(root + "/manifest.json").json();
  const home = await Bun.file(root + "/public/index.html").text();
  const sheets = Object.entries<string>(assets).filter(([key]) => key.startsWith("style_"));
  expect(sheets.length).toBeGreaterThan(0);
  for (const name of ["geist.woff2", "geist-mono.woff2"]) {
    const url = assets[name];
    expect(url).toMatch(/^\/assets\/geist(?:-mono)?-[a-z0-9]{8}\.woff2$/);
    expect(home).toContain(`rel="preload" href="${url}" as="font"`);
    expect(await Bun.file(root + "/public" + url).bytes()).toEqual(await Bun.file("packages/docs/public/fonts/" + name).bytes());
    for (const [, css] of sheets) expect(await Bun.file(root + "/public" + css).text()).toContain(url);
  }
});

built("each docs page loads one section script and server-rendered examples stay script-free", async () => {
  const root = "packages/docs/dist";
  const { pages, files, assets } = await Bun.file(root + "/manifest.json").json();
  const scripts = new Map<string, { bytes: number; imports: string[] }>(files.map((asset: { path: string }) => [asset.path, asset]));
  const byPath = new Map<string, string>();
  const lazy = new Set([assets.catalog, assets.create]);
  for (const page of pages as { path: string; file: string }[]) {
    const html = await Bun.file(root + "/public/" + page.file).text();
    expect(html.match(/<meta name="description" content="[^"]+"/g), page.path).toHaveLength(1);
    if (page.path.startsWith("/examples")) {
      if (["/examples/about", "/examples/article"].includes(page.path)) expect(html, page.path).not.toContain("<script");
      continue;
    }
    const modules = [...html.matchAll(/<script type="module" src="([^"]+)"/g)];
    expect(modules, page.path).toHaveLength(1);
    const src = modules[0]![1]!;
    const imports = scripts.get(src)?.imports;
    if (lazy.has(src)) {
      expect(imports, page.path).toHaveLength(1);
      expect(scripts.has(imports![0]!), page.path).toBeTrue();
      expect(await Bun.file(root + "/public" + src).text()).toContain('import("./' + imports![0]!.split("/").pop() + '")');
    } else expect(imports, page.path).toEqual([]);
    const styles = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)];
    expect(styles, page.path).toHaveLength(1);
    expect(scripts.has(styles[0]![1]!), page.path).toBeTrue();
    byPath.set(page.path, src);
  }
  const { components } = await Bun.file("packages/docs/.generated/navigation.json").json();
  const examples = [...byPath.keys()].filter((path) => path.startsWith("/preview/base/") && path.endsWith("-example"));
  expect(examples.length).toBe(components.length);
  for (const { slug } of components) {
    const path = "/preview/base/" + slug + "-example";
    const example = byPath.get(path);
    expect(example, path).toBeDefined();
    expect(scripts.get(example!)!.bytes, path).toBeLessThan(225_000);
    const src = byPath.get("/components/" + slug);
    expect(src, slug).toBeDefined();
    expect(src, slug).not.toBe(assets.catalog);
  }
  expect(byPath.get("/components/tabs")).toBe(byPath.get("/components/accordion"));
  for (const path of ["/components/tabs", "/framework", "/components/installation"]) {
    expect(scripts.get(byPath.get(path)!)!.bytes, path).toBeLessThan(250_000);
  }
  for (const [path, limit] of [
    ["/", 90_000],
    ["/components/calendar", 155_000],
    ["/docs", 95_000],
    ["/components/gallery", 165_000],
    ["/create", 225_000],
  ] as const) {
    expect(scripts.get(byPath.get(path)!)!.bytes, path).toBeLessThan(limit);
  }
  expect(scripts.get(assets.starter)?.imports.some((entry) => entry.endsWith(".js"))).toBeTrue();
});

built("section styles cover lazy controls without including the full catalog in ordinary guides", async () => {
  const root = "packages/docs/dist";
  const { assets } = await Bun.file(root + "/manifest.json").json();
  const sheet = (name: string) => Bun.file(root + "/public" + assets["style_" + name]).text();
  for (const name of ["directory", "guides", "interactions"]) {
    const css = await sheet(name);
    expect(css.length, name).toBeLessThan(125_000);
    expect(css).toContain(".site-nav-link");
    expect(css).toContain(".sticky{");
    expect(css).not.toContain(".typeset{");
    expect(css).not.toContain("@container catalog");
  }
  expect(await sheet("typeset")).toContain(".typeset{");
  expect(await sheet("catalog")).toContain("@container catalog");
  expect(await sheet("catalog")).toContain("content-visibility:auto");
  expect(await sheet("create")).toContain(".grid-cols-7");
  const page = (path: string) => Bun.file(root + "/public/" + path + "index.html").text();
  const home = await page("");
  expect(home).toContain('data-slot="landing-preview" inert');
  expect(home).not.toContain("data-island=");
  expect(Buffer.byteLength(home)).toBeLessThan(100_000);
  expect(await page("components/date-picker/")).not.toContain('data-slot="calendar-day-button"');
  expect(await page("components/calendar/")).toContain('data-slot="calendar-day-button"');
  expect(home).toContain('href="/components/gallery"');
  expect(await sheet("home")).toContain("mask-image:linear-gradient");
  const gallery = await page("components/gallery/");
  expect(gallery.match(/title="Restart preview"/g)).toHaveLength(4);
  expect(gallery).toContain('href="/components/checkbox"');
  expect(gallery).not.toContain('aria-label="Restart Checkbox preview"');
  expect(Buffer.byteLength(gallery)).toBeLessThan(170_000);
  expect(await page("create/")).not.toContain("Recent Transactions");
  expect(await page("preview/base/preview-02/")).toContain("Recent Transactions");
  expect(await page("preview/base/accordion-example/")).toContain("Is it accessible?");
});

built("block lists start with one live preview and keep links to later examples without scripts", async () => {
  const files = Object.keys(await Bun.file("packages/docs/.generated/blocks.json").json());
  expect(files).toEqual(files.toSorted());
  for (const list of ["blocks", "blocks/all", "blocks/sidebar", "blocks/login", "blocks/signup"]) {
    const html = await Bun.file("packages/docs/dist/public/" + list + "/index.html").text();
    const cards = html.split('data-slot="block-preview"').slice(1);
    expect(cards.length, list).toBeGreaterThan(1);
    expect(cards[0], list).toContain("<iframe");
    for (const card of cards.slice(1)) {
      expect(card, list).not.toContain("<iframe");
      expect(card, list).toContain('href="/view/new-york-v4/');
      expect(card, list).not.toContain('data-slot="file-tree"');
    }
  }
});

test("the typeset editor only fetches fonts it does not host and exports a complete font list", () => {
  const local = ["geist", "geist-mono"] as const;
  expect(typesetFonts(defaultTypeset, local)).toBe("");
  const custom = typesetFonts({ ...defaultTypeset, body: "lora" }, local);
  expect(custom).toContain("Lora");
  expect(custom).not.toContain("Geist");
  expect(typesetFonts(defaultTypeset)).toContain("Geist+Mono");
});

built("a standalone Hono client, CSP-free documents and the native form use the production starter", async () => {
  const server = await preview({ outDir: "packages/starter/dist", port: 0 });
  try {
    const home = await fetch(server.url);
    expect(home.headers.get("cache-control")).toBe("public, max-age=30");
    const body = await home.text();
    const rules = JSON.parse(body.match(/<script type="speculationrules" data-hover="true">(.*?)<\/script>/)![1]!);
    const where = { selector_matches: "a[data-speculate]" };
    expect(rules).toEqual({ prefetch: [{ where, eagerness: "moderate" }], prerender: [{ where, eagerness: "conservative" }] });
    expect(body).toContain('<a href="/about" data-speculate');
    expect(body).not.toContain("data-prefetch");
    const about = await fetch(new URL("/about", server.url));
    expect(about.headers.get("cache-control")).toBe("public, max-age=30");
    expect(await about.text()).not.toContain("<script");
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
  expect(await file("framework/rendering/index.html").text()).toContain("Ordered streaming");
  expect(await file("fonts/geist.woff2").exists()).toBeTrue();
  const server = await preview({ outDir: root, port: 0 });
  try {
    for (const [old, current] of [
      ["/docs/packages", "/docs/structure"],
      ["/docs/framework", "/framework"],
      ["/framework/getting-started", "/framework"],
      ["/docs/framework/cache/", "/framework/cache"],
      ["/docs/ai-elements/file-tree", "/components/ai-elements/file-tree"],
      ["/docs/components", "/components/gallery"],
      ["/docs/components/chart", "/components/chart"],
      ["/docs/theming", "/components/theming"],
    ] as const) {
      const moved = await fetch(new URL(old + "?demo=1", server.url), { redirect: "manual" });
      expect(moved.status, old).toBe(301);
      expect(moved.headers.get("location"), old).toBe(current + "?demo=1");
    }
    expect((await fetch(new URL("/docs/components/missing", server.url), { redirect: "manual" })).status).toBe(404);
    const get = (path: string, init?: RequestInit) => fetch(new URL("/examples/" + path, server.url), init);
    const open = await get("cached/one");
    const hit = await get("cached/one");
    expect(open.headers.get("Server-Timing")).toContain('policy;desc="public, max-age=10');
    expect(open.headers.get("Server-Timing")).toContain('cache;desc="Miss"');
    expect(hit.headers.get("Server-Timing")).toContain('cache;desc="Hit"');
    expect(hit.headers.get("Server-Timing")).toContain('age;desc="' + hit.headers.get("Age") + '"');
    const original = await open.text();
    expect(original).toBe(await hit.text());
    expect(hit.headers.get("Age")).toBeTruthy();
    expect(hit.headers.get("CDN-Cache-Control")).toContain("stale-while-revalidate=15");
    for (const headers of [{ cookie: "secret-cookie=1" }, { authorization: "secret-header" }, { "cache-control": "no-cache" }]) {
      const bypass = await get("cached/one", { headers });
      expect(bypass.headers.get("Age")).toBeNull();
      expect(bypass.headers.get("Cache-Control")).toBe("private, no-store");
      expect(bypass.headers.get("Server-Timing")).toBeNull();
      const body = await bypass.text();
      expect(body).toContain("Page cache bypassed");
      expect(body).not.toContain("secret-");
      expect(body).not.toContain("<script");
    }
    expect(await (await get("cached/one")).text()).toBe(original);
    async function readClock(headers: Record<string, string>) {
      const result = await get("data", { headers });
      expect(result.headers.get("Cache-Control")).toBe("private, no-store");
      expect(result.headers.get("Age")).toBeNull();
      const body = await result.text();
      expect(body).not.toMatch(/<script|secret-/);
      const times = [...body.matchAll(/<time datetime="([^"]+)"/gi)].map((match) => match[1]);
      expect(times).toHaveLength(2);
      return times;
    }
    const first = await readClock({ cookie: "secret-cookie=1" });
    await Bun.sleep(4);
    const second = await readClock({ "cache-control": "no-cache" });
    expect(first[0]).toBe(second[0]);
    expect(first[1]).not.toBe(second[1]);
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

built("site examples embed the same chart components as the gallery", async () => {
  for (const [route, slots] of [
    ["", ["comparison-chart"]],
    ["components/power-usage", ["comparison-chart"]],
    ["components/chart", ["trend-chart", "comparison-chart"]],
    ["components/portfolio-preview", ["sparkline"]],
    ["view/new-york-v4/dashboard-01", ["layer-plot"]],
    ["preview/base/preview", ["comparison-chart", "composition-chart", "sparkline"]],
    ["preview/base/preview-02", ["comparison-chart", "sparkline"]],
    ["create", ["sparkline"]],
  ] as const) {
    const html = await Bun.file("packages/docs/dist/public/" + route + "/index.html").text();
    for (const slot of slots) expect(html, route).toContain(`data-slot="${slot}"`);
    expect(html, route).not.toContain('data-slot="chart-placeholder"');
  }
});
