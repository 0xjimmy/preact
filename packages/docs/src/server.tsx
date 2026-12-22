import { ThemeScript } from "@0xjimmy/preact-ui-components";
import { Hono, type Context } from "hono";
import { html, staticRoute } from "@0xjimmy/preact/server";
import type { AssetMap } from "@0xjimmy/preact/build";
import type { entries } from "../build";
import * as sections from "../.generated/sections";
import icon from "../.generated/icon.json";
import { view, type Page } from "./app";
import { examples } from "./examples/pages";
import { streams } from "./examples/streams";
import createStarter from "../../starter/src/app";

export default function createDocs(assets: AssetMap<typeof entries>) {
  const app = new Hono({ strict: false });
  function document(c: Context, page: Page, script: string) {
    const article = page.path.startsWith("/docs") && page.path !== "/docs/components" && page.path !== "/docs/ai-elements";
    return html(c, <div id="app">{view(page)}</div>, {
      title: page.title + " · preact-ui",
      styles: [assets.style],
      script,
      head: (
        <>
          <ThemeScript />
          <meta name="description" content="Preact components, Signals and native HTML with Bun and Hono." />
          <link rel="icon" href={icon} type="image/svg+xml" />
          <link rel="preload" href="/fonts/geist.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
          {article && <link rel="preload" href="/fonts/geist-mono.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />}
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
          return document(c, page, assets[name]);
        });
      } else app.get(page.path, staticRoute(), (c) => document(c, page, assets[name]));
    }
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
