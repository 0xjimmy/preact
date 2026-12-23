import { test } from "bun:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { computed, signal } from "@preact/signals";

import { cn } from "../packages/ui/src/lib/utils";
import registry from "../packages/ui/registry.json" with { type: "json" };

test("spacing overrides preserve responsive classes", () => {
  assert.equal(cn("px-6 py-6 md:px-4", "p-0"), "md:px-4 p-0");
  assert.equal(cn("px-6 py-6", "px-2 py-4"), "px-2 py-4");
  assert.equal(cn("mt-4 sm:mt-6", "-mt-2"), "sm:mt-6 -mt-2");
});

test("class lists normalize whitespace and track each reactive input", () => {
  assert.equal(cn("   ", ["", " p-3  \t px-2"], { "m-1": true }), "p-3 px-2 m-1");
  assert.equal(cn(""), "");
  assert.equal(cn("container"), "container");
  const first = signal("px-2");
  const second = signal("px-2");
  const a = computed(() => cn("px-4 py-3", first));
  const b = computed(() => cn("px-4 py-3", second));
  assert.equal(a.value, "py-3 px-2");
  assert.equal(b.value, a.value);
  second.value = "p-0";
  assert.equal(b.value, "p-0");
  assert.equal(a.value, "py-3 px-2");
});

const raw = readFileSync("docs/components.md", "utf8");
const inventory = [...raw.matchAll(/^\| \[([^\]]+)\]\(\.\.\/packages\/ui\/src\/([^)]+)\)/gm)];
const documented = new Set([...raw.matchAll(/http:\/\/localhost:5173(\/[^)]+)/g)].map((match) => match[1]!));
const items = new Map(registry.map((entry) => [entry.name, entry]));
test("the component index matches the registry", () => {
  assert.deepEqual(inventory.map(([, name, file]) => [name, file]).sort(), registry.map(({ name, file }) => [name, file]).sort(), "Sync docs/components.md with ui/registry.json");
  assert.equal(items.size, registry.length, "Registry item names must be unique.");
});

test.skipIf(!process.env["CHECK_BUILD"] && !existsSync("packages/docs/dist/public"))("static docs, links and installation examples", () => {
  const index = readFileSync("packages/docs/dist/public/llms.txt", "utf8");
  for (const path of ["/docs/setup", "/docs/agents", "/r/index.json"]) assert.ok(index.includes(path), "Missing " + path);
  const routes = [
    "/",
    "/blocks",
    "/blocks/all",
    "/blocks/sidebar",
    "/blocks/login",
    "/blocks/signup",
    "/create",
    "/typeset",
    "/docs",
    "/docs/setup",
    "/docs/structure",
    "/docs/agents",
    "/framework",
    "/framework/routing",
    "/framework/rendering",
    "/framework/islands",
    "/framework/cache",
    "/framework/build",
    "/framework/deployment",
    "/framework/api",
    "/framework/examples",
    "/blocks/docs",
    "/charts",
    "/create/docs",
    "/components/gallery",
    "/components/installation",
    "/components/theming",
    "/components/types",
    "/typeset/docs",
    "/components",
    "/components/ai-elements",
    "/components/utils/scroll-fade",
    "/components/utils/shimmer",
    ...documented,
    "/preview/base/preview",
    "/preview/base/preview-02",
    "/preview/base/accordion-example",
    ...["docs", "chat", "article", "changelog", "notes"].map((name) => `/preview/typeset/${name}`),
    ...registry.filter(({ name }) => /^(dashboard|sidebar|login|signup)-\d\d$/.test(name)).map(({ name }) => `/view/new-york-v4/${name}`),
  ];
  const incomplete = [];
  assert.ok(readFileSync("packages/docs/dist/public/typeset.css", "utf8").includes(".typeset"), "Missing Typeset stylesheet.");
  const pages = new Set(routes);
  const sidebars = new Map<string, string[]>();
  const targets = new Map<string, Set<string>>();
  const anchors: [string, string, string][] = [];
  const guides = new Set(["/components/installation", "/components/theming", "/components/types", "/components/gallery", "/components/ai-elements"]);
  for (const file of new Bun.Glob("**/index.html").scanSync({ cwd: "packages/docs/dist/public" })) {
    const route = "/" + path.dirname(file);
    if (file !== "index.html") pages.add(route);
  }
  for (const route of pages) {
    const file = path.join("packages/docs/dist/public", route, "index.html");
    if (!existsSync(file)) {
      incomplete.push(`Missing prerendered route ${route}`);
      continue;
    }
    const html = readFileSync(file, "utf8");
    if (/<a\b[^>]*>\s*(?:learn more|click here|read more)\s*(?:<svg\b|<\/a>)/i.test(html)) incomplete.push(`Generic link on ${route}`);
    if (route === "/examples/article") {
      const sources = [...html.matchAll(/srcset="[^"]*?(\/demo-images\/[^", ]+) 2x"/gi)];
      if (sources.length !== 2 || sources.some(([, url]) => !existsSync("packages/docs/dist/public" + url))) incomplete.push("Missing high-density article image");
    }
    if (/\.tar\.gz|Download files|Download theme files/.test(html)) incomplete.push(`Archive link on ${route}`);
    const detail = !guides.has(route) && route.match(/^\/components\/(?:(ai-elements|utils)\/)?([^/]+)$/);
    if (detail) {
      if (!documented.has(route)) incomplete.push(`Missing inventory link for ${route}`);
      const slug = detail[1] === "ai-elements" ? `ai-${detail[2]}` : detail[2];
      if (!slug || !items.has(slug)) incomplete.push(`Missing installer entry for ${route}`);
      if (!html.includes(">CLI</button>") || !html.includes(">Manual</button>")) incomplete.push(`Missing installation tabs on ${route}`);
      const commands = [`bun run add ${slug}`, `npm run add -- ${slug}`, `pnpm run add ${slug}`, `yarn run add ${slug}`];
      for (const run of commands) {
        if (!html.includes(`>${run}</code>`)) incomplete.push(`Missing ${run} command on ${route}`);
      }
    }
    if (route === "/components/gallery" || route === "/components/ai-elements") {
      const ai = route === "/components/ai-elements";
      const details = [...documented].filter((path) => (ai ? path.startsWith(route + "/") : /^\/components\/[^/]+$/.test(path) && !guides.has(path)));
      const previews = html.match(/data-slot="catalog-preview"/g) ?? [];
      const restarts = html.match(/aria-label="Restart [^"]+ preview"/g) ?? [];
      if (restarts.length !== Math.min(4, details.length)) incomplete.push(`Expected one restart per initial example on ${route}`);
      for (const path of details) if (!html.includes(`href="${path}"`)) incomplete.push(`Missing gallery link to ${path}`);
      if (previews.length !== details.length) incomplete.push(`Missing previews on ${route}`);
    }
    targets.set(route, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]!)));
    for (const [, href, anchor] of html.matchAll(/<a\b[^>]*\shref="(\/(?:docs|framework|components|blocks|charts|typeset|create)(?:\/[^"#?]*)?)(?:\?[^"#]*)?(?:#([^"]*))?"/g)) {
      if (!pages.has(href!)) incomplete.push(`Broken link: ${route} → ${href}`);
      if (anchor) anchors.push([route, href!, anchor]);
    }
    const root = "/" + route.split("/")[1];
    if (["/docs", "/framework", "/components"].includes(root)) {
      if (route.includes("/base/")) incomplete.push(`Duplicate base route: ${route}`);
      const sidebar = html.match(/<aside [^>]*data-slot="site-docs-sidebar"[^>]*>([\s\S]*?)<\/aside>/)?.[1] ?? "";
      const links = [...sidebar.matchAll(/<a [^>]*href="([^"]+)"[^>]*>/g)];
      const hrefs = links.map((match) => match[1]!);
      if (!sidebars.has(root)) sidebars.set(root, hrefs);
      if (hrefs.join() !== sidebars.get(root)!.join() || new Set(hrefs).size !== hrefs.length) incomplete.push(`Inconsistent sidebar on ${route}`);
      if (hrefs.some((href) => href !== root && !href.startsWith(root + "/"))) incomplete.push(`Mixed sidebar on ${route}`);
      const active = links.filter(([tag]) => tag.includes('aria-current="page"'));
      if (active.length !== 1 || active[0]![1] !== route) incomplete.push(`Wrong current page on ${route}`);
    }
    const headingIds = new Set();
    for (const [, id] of html.matchAll(/<h[2-4][^>]* id="([^"]+)"/g)) {
      if (headingIds.has(id)) incomplete.push(`Duplicate heading ID #${id} on ${route}`);
      headingIds.add(id);
    }
    if ((!route.startsWith("/examples") && !html.includes('<div id="app"><')) || !html.includes("</html>") || html.includes(">Page not found</h1>")) {
      incomplete.push(`Invalid prerendered route ${route}`);
    }
  }
  for (const [route, href, anchor] of anchors) if (!targets.get(href)?.has(anchor)) incomplete.push(`Broken anchor: ${route} → ${href}#${anchor}`);
  assert.deepEqual(incomplete, []);
});

test("each registry entry has exactly one scripted bench scenario", async () => {
  const { scenarios } = await import("../packages/docs/bench/actions");
  const { fixtures } = await import("../packages/docs/bench/fixtures");
  assert.deepEqual([...Object.keys(fixtures), ...scenarios.keys()].sort(), [...items.keys()].sort());
});
