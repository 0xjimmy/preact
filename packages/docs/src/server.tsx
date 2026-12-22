import { ThemeScript } from "@0xjimmy/preact-ui-components";
import { Hono, type Context } from "hono";
import { html, island, IslandClicks, staticRoute } from "@0xjimmy/preact/framework";
import type { AssetMap } from "@0xjimmy/preact/build";
import type { entries } from "../build";
import * as sections from "../.generated/sections";
import icon from "../.generated/icon.json";
import { bookmarks } from "./redirects";
import { hasSidebar } from "./site/navigation";
import { view, type Page } from "./app";
import HomeExamples from "./pages/home-gallery";
import { SiteFooter } from "./site/footer";
import { examples } from "./examples/pages";
import { streams } from "./examples/streams";
import createStarter from "../../starter/src/app";

const Gallery = island("gallery", HomeExamples);

export default function createDocs(assets: AssetMap<typeof entries>) {
  const app = new Hono({ strict: false });
  function document(c: Context, page: Page, name: keyof typeof sections) {
    const preloadCode =
      page.path === "/" ||
      page.path === "/charts" ||
      page.path === "/typeset" ||
      (hasSidebar(page.path) && !["/docs", "/components", "/components/gallery", "/components/ai-elements"].includes(page.path));
    const body = (
      <>
        <div id="app">{view(page)}</div>
        {page.path === "/" && (
          <>
            <Gallery props={{}} when="visible" />
            <SiteFooter />
          </>
        )}
      </>
    );
    return html(c, body, {
      title: page.title + " · @0xjimmy/preact",
      styles: [assets[`style_${name}`]],
      script: assets[name],
      head: (
        <>
          <ThemeScript />
          {page.path === "/" && <IslandClicks />}
          <meta name="description" content="Build and deploy Preact 11 apps with Hono and Bun. Explore rendering, Signals and UI components." />
          <link rel="icon" href={icon} type="image/svg+xml" />
          <link rel="preload" href="/fonts/geist.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
          {preloadCode && <link rel="preload" href="/fonts/geist-mono.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />}
        </>
      ),
    });
  }
  const paths = new Set<string>();
  for (const name of Object.keys(sections) as (keyof typeof sections)[]) {
    for (const page of sections[name]) {
      if (paths.has(page.path)) throw new Error("Duplicate page " + page.path);
      paths.add(page.path);
      if (page.path === "/404") {
        app.notFound((c) => {
          c.status(404);
          return document(c, page, name);
        });
      } else app.get(page.path, staticRoute(), (c) => document(c, page, name));
    }
  }
  const moved = bookmarks(paths);
  app.get("/docs/*", (c) => {
    const target = moved.get(c.req.path.replace(/\/$/, ""));
    return target ? c.redirect(target + new URL(c.req.url).search, 301) : c.notFound();
  });
  app.get("/favicon.ico", (c) => c.body(null, 204));
  return app
    .route(
      "/examples",
      examples(assets, (request) => app.fetch(request)),
    )
    .route("/examples", streams(assets))
    .route("/examples", createStarter({ client: assets.starter, style: assets.exampleStyle }, "/examples"));
}
