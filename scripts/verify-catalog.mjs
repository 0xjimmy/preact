import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const raw = readFileSync("docs/work-map.md", "utf8");
const references = [...raw.matchAll(/https:\/\/ui\.shadcn\.com(\/docs\/(components|ai-elements)\/base\/([^)]+))/g)];
const registry = JSON.parse(readFileSync("packages/ui/registry.json", "utf8")).items;
const items = new Map(registry.map((entry) => [entry.name, entry]));
assert.equal(items.size, registry.length, "Registry item names must be unique.");

for (const entry of registry) {
  for (const dep of entry.registryDependencies ?? []) assert.ok(items.has(dep), `${entry.name} depends on missing item ${dep}`);
  for (const file of entry.files) assert.ok(existsSync(path.join("packages/ui", file.path)), `${entry.name} has a missing file: ${file.path}`);
}

const routes = [
  "/", "/blocks", "/blocks/sidebar", "/blocks/login", "/blocks/signup", "/create", "/typeset", "/docs", "/docs/installation", "/docs/installation/vite", "/docs/cli",
  "/docs/theming", "/docs/types", "/docs/typeset", "/docs/dark-mode", "/docs/rtl",
  "/docs/directory", "/docs/components-json", "/docs/package-imports", "/docs/monorepo", "/docs/javascript",
  "/docs/registry", "/docs/changelog", "/docs/skills", "/docs/components", "/docs/ai-elements", "/docs/utils/scroll-fade", "/docs/utils/shimmer",
  "/docs/components/base/docs-controls", "/docs/components/base/navigation-bar", "/docs/components/base/portfolio-preview", "/docs/components/base/device-pairing", "/docs/components/base/preset-control", "/docs/components/base/block-preview", "/docs/components/base/preset-picker",
  "/preview/base/preview", "/preview/base/preview-02", "/preview/base/accordion-example",
  ...["docs", "chat", "article", "changelog", "notes"].map((name) => `/preview/typeset/${name}`),
  "/docs/components/base/copy-button",
  "/docs/components/base/power-usage",
  "/docs/components/base/theme-swatches",
  "/docs/components/base/icon-preview-grid",
  "/docs/components/base/environment-variables",
  ...registry.filter(({ name }) => /^(dashboard|sidebar|login|signup)-\d\d$/.test(name)).map(({ name }) => `/view/new-york-v4/${name}`),
];
const incomplete = [];
assert.ok(readFileSync("apps/demo/dist/typeset.css", "utf8").includes(".typeset"), "Missing Typeset stylesheet.");
for (const [, route, family, slug] of references) {
  const id = family === "ai-elements" ? `ai-${slug}` : slug;
  if (!items.has(id)) incomplete.push(`Missing installer item ${id}`);
  routes.push(route);
}
for (const route of routes) {
  const file = path.join("apps/demo/dist", route, "index.html");
  if (!existsSync(file)) {
    incomplete.push(`Missing prerendered route ${route}`);
    continue;
  }
  const html = readFileSync(file, "utf8");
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
  console.log(`Verified ${routes.length} prerendered routes and ${registry.length} registry items.`);
}
