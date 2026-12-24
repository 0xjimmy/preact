import { ThemeScript } from "@0xjimmy/preact-ui-components";
import { Hono, type Context } from "hono";
import { html, staticRoute } from "@0xjimmy/preact/framework";
import type { AssetMap } from "@0xjimmy/preact/build";
import type { entries } from "../build";
import * as sections from "../.generated/sections";
import icon from "../.generated/icon.json";
import { bookmarks } from "./redirects";
import { hasSidebar, mainLinks, sectionFor } from "./site/navigation";
import { view, type Page } from "./app";
import HomeExamples from "./pages/home-gallery";
import { SiteFooter } from "./site/footer";
import { examples } from "./examples/pages";
import { streams } from "./examples/streams";
import createStarter from "../../starter/src/app";

// Public section links include deep links. Only the theme editor accepts item links.
const destinations = mainLinks.flatMap(([, root]) => [`[href="${root}"]`, `[href^="${root}/"]`, `[href^="${root}#"]`]);
// The remaining example routes render live data or accept input.
const staticExamples = ["", "/about", "/article", "/articles/one", "/articles/two", "/client", "/deferred", "/islands", "/search"];
const publicLinks = ['[href="/"]', '[href^="/view/new-york-v4/"]', ...destinations, ...staticExamples.map((path) => `[href="/examples${path}"]`)];
const where = {
  selector_matches: `a:is(:is(${publicLinks.join(",")}):not([href*="?"]),[href^="/create?item="]:not([href*="&"])):not([data-private],[download],[ping],[referrerpolicy],[rel~=external],[rel~=noreferrer],[aria-disabled=true],[target]:not([target="_self"]))`,
};
const speculation = JSON.stringify({ prefetch: [{ where, eagerness: "moderate" }], prerender: [{ where, eagerness: "conservative" }] });

export default function createDocs(assets: AssetMap<typeof entries> & Partial<Record<"geist.woff2" | "geist-mono.woff2", string>>) {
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
            <HomeExamples />
            <SiteFooter />
          </>
        )}
      </>
    );
    return html(c, body, {
      title: page.title + " · @0xjimmy/preact",
      description:
        page.path === "/"
          ? "Build and deploy Preact 11 apps with Hono and Bun. Explore rendering, Signals and UI components."
          : page.title + " · Examples and usage for Preact 11 with Hono and Bun.",
      styles: [assets[`style_${name}`]],
      script: assets[name],
      head: (
        <>
          <ThemeScript />
          {(page.path === "/" || sectionFor(page.path)) && <script type="speculationrules" data-hover dangerouslySetInnerHTML={{ __html: speculation }} />}
          <link rel="icon" href={icon} type="image/svg+xml" />
          <link rel="preload" href={assets["geist.woff2"] ?? "/fonts/geist.woff2"} as="font" type="font/woff2" crossOrigin="anonymous" />
          {preloadCode && <link rel="preload" href={assets["geist-mono.woff2"] ?? "/fonts/geist-mono.woff2"} as="font" type="font/woff2" crossOrigin="anonymous" />}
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
  for (const [from, target] of moved) {
    app.get(from, (c) => c.redirect(target + new URL(c.req.url).search, 301));
  }
  app.get("/favicon.ico", (c) => c.body(null, 204));
  return app
    .route(
      "/examples",
      examples(assets, (request) => app.fetch(request)),
    )
    .route("/examples", streams(assets))
    .route("/examples", createStarter({ client: assets.starter, style: assets.exampleStyle }, "/examples"));
}
