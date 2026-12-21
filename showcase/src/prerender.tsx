import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { LocationProvider, prerender } from "preact-iso";
import { locationStub } from "preact-iso/prerender";
import { App } from "./app";
import { blockIds, blockPreviewPath } from "./pages/blocks";
import { createPreviewPaths } from "./pages/create";
import { AI_DOCS } from "./pages/ai";
import { DOCS } from "./docs/registry";

/**
 * Generate static HTML for every docs route with preact-iso's prerender
 * utility. The client hydrates the result.
 */
async function prerenderRoutes(outDir: string): Promise<string[]> {
  const template = readFileSync(path.join(outDir, "index.html"), "utf8");
  const routes = [
    "/",
    "/create",
    ...createPreviewPaths,
    "/blocks",
    "/blocks/sidebar",
    "/blocks/login",
    "/blocks/signup",
    ...blockIds.map(blockPreviewPath),
    "/typeset",
    "/docs/typeset",
    ...["docs", "chat", "article", "changelog", "notes"].map((name) => `/preview/typeset/${name}`),
    "/docs",
    "/docs/installation",
    "/docs/installation/vite",
    "/docs/theming",
    "/docs/cli",
    "/docs/components",
    "/docs/components/sonner",
    "/docs/components/base/sonner",
    "/docs/ai-elements",
    ...AI_DOCS.map(({ slug }) => `/docs/ai-elements/base/${slug}`),
    "/docs/utils/scroll-fade",
    "/docs/utils/shimmer",
    "/docs/types",
    "/docs/changelog",
    "/docs/skills",
    "/docs/dark-mode",
    "/docs/rtl",
    "/docs/components-json",
    "/docs/package-imports",
    "/docs/monorepo",
    "/docs/javascript",
    "/docs/directory",
    "/docs/registry",
    ...DOCS.flatMap(({slug}) => [`/docs/components/base/${slug}`, `/docs/components/${slug}`]),
  ];
  const done: string[] = [];
  for (const route of routes) {
    locationStub(route);
    const { html } = await prerender(
      <LocationProvider>
        <App />
      </LocationProvider>,
    );
    const page = template.replace('<div id="app"></div>', `<div id="app">${html}</div>`);
    const file = route === "/" ? path.join(outDir, "index.html") : path.join(outDir, route, "index.html");
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, page);
    done.push(route);
  }
  return done;
}

const routes = await prerenderRoutes("dist");
console.log(`Prerendered ${routes.length} routes.`);
