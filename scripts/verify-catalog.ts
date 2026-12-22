import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { cn } from "../ui/src/lib/utils";
import registry from "../ui/registry.json" with { type: "json" };

assert.equal(cn("px-6 py-6 md:px-4", "p-0"), "md:px-4 p-0");
assert.equal(cn("px-6 py-6", "px-2 py-4"), "px-2 py-4");
assert.equal(cn("mt-4 sm:mt-6", "-mt-2"), "sm:mt-6 -mt-2");

const raw = readFileSync("docs/work-map.md", "utf8");
const references = [...raw.matchAll(/https:\/\/ui\.shadcn\.com(\/docs\/(components|ai-elements)\/base\/([^)]+))/g)];
const items = new Map(registry.map((entry) => [entry.name, entry]));
assert.equal(items.size, registry.length, "Registry item names must be unique.");

for (const { name, file } of registry) {
  const files: Record<string, string> = JSON.parse(readFileSync(`showcase/dist/r/${name}.json`, "utf8"));
  assert.equal(Object.keys(files)[0], file, `Missing entry for ${name}`);
  for (const [target, content] of Object.entries(files)) {
    assert.equal(content, readFileSync(path.join("ui/src", target), "utf8"), `Stale file: ${target}`);
  }
}

const routes = [
  "/", "/blocks", "/blocks/all", "/blocks/sidebar", "/blocks/login", "/blocks/signup", "/create", "/typeset", "/docs", "/docs/installation",
  "/docs/theming", "/docs/types", "/typeset/docs", "/docs/components", "/docs/ai-elements", "/docs/utils/scroll-fade", "/docs/utils/shimmer",
  "/docs/components/catalog", "/docs/components/docs-controls", "/docs/components/navigation-bar", "/docs/components/portfolio-preview", "/docs/components/device-pairing", "/docs/components/preset-control", "/docs/components/block-preview", "/docs/components/preset-picker",
  "/preview/base/preview", "/preview/base/preview-02", "/preview/base/accordion-example",
  ...["docs", "chat", "article", "changelog", "notes"].map((name) => `/preview/typeset/${name}`),
  "/docs/components/copy-button",
  "/docs/components/power-usage",
  "/docs/components/theme-swatches",
  "/docs/components/icon-preview-grid",
  "/docs/components/environment-variables",
  ...registry.filter(({ name }) => /^(dashboard|sidebar|login|signup)-\d\d$/.test(name)).map(({ name }) => `/view/new-york-v4/${name}`),
];
const incomplete = [];
assert.ok(readFileSync("showcase/dist/typeset.css", "utf8").includes(".typeset"), "Missing Typeset stylesheet.");
for (const [, route, family, slug] of references) {
  assert.ok(route && slug);
  const id = family === "ai-elements" ? `ai-${slug}` : slug;
  if (!items.has(id)) incomplete.push(`Missing installer item ${id}`);
  routes.push(`/docs/${family}/${slug}`);
}
const pages = new Set(routes);
for (const file of new Bun.Glob("**/index.html").scanSync({ cwd: "showcase/dist" })) {
  const route = "/" + path.dirname(file);
  if (file !== "index.html") pages.add(route);
}
for (const route of pages) {
  const file = path.join("showcase/dist", route, "index.html");
  if (!existsSync(file)) {
    incomplete.push(`Missing prerendered route ${route}`);
    continue;
  }
  const html = readFileSync(file, "utf8");
  if (/\.tar\.gz|Download files|Download theme files/.test(html)) incomplete.push(`Archive link on ${route}`);
  const detail = route.match(/^\/docs\/(components|ai-elements|utils)\/([^/]+)$/);
  if (detail) {
    const slug = detail[1] === "ai-elements" ? `ai-${detail[2]}` : detail[2];
    if (!slug || !items.has(slug)) incomplete.push(`Missing installer entry for ${route}`);
    if (!html.includes(">CLI</button>") || !html.includes(">Manual</button>")) incomplete.push(`Missing installation tabs on ${route}`);
    for (const runner of ["bunx", "npx", "pnpx", "yarn dlx"]) {
      if (!new RegExp(`>${runner} [^ <]+ add ${slug}</code>`).test(html)) incomplete.push(`Missing ${runner} command on ${route}`);
    }
  }
  if (route.startsWith("/docs/")) {
    if (route.includes("/base/")) incomplete.push(`Duplicate base route: ${route}`);
    for (const [, href] of html.matchAll(/href="(\/docs[^"#?]*)/g)) {
      if (href && !pages.has(href)) incomplete.push(`Broken docs link: ${route} → ${href}`);
    }
    if (route === "/docs/components" || route === "/docs/ai-elements") {
      const details = [...pages].filter(page => page.startsWith(route + "/"));
      const previews = html.match(/data-slot="catalog-preview"/g) ?? [];
      const restarts = html.match(/aria-label="Restart [^"]+ preview"/g) ?? [];
      if (restarts.length !== details.length) incomplete.push(`Missing restart controls on ${route}`);
      if (previews.length !== details.length) incomplete.push(`Missing previews on ${route}`);
    }
  }
  const headingIds = new Set();
  for (const [, id] of html.matchAll(/<h[2-4][^>]* id="([^"]+)"/g)) {
    if (headingIds.has(id)) incomplete.push(`Duplicate heading ID #${id} on ${route}`);
    headingIds.add(id);
  }
  if (!html.includes('<div id="app"><') || html.includes(">Page not found</h1>")) {
    incomplete.push(`Invalid prerendered route ${route}`);
  }
}
if (incomplete.length > 0) {
  console.error(incomplete.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Verified ${pages.size} prerendered routes and ${registry.length} registry items.`);
}
