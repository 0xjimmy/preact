import { ThemeScript } from "@0xjimmy/preact-ui-components";
import { Hono, type Context } from "hono";
import { html, staticRoute } from "@0xjimmy/preact/server";
import type { AssetMap } from "@0xjimmy/preact/build";
import type { entries } from "../build";
import { pages, view } from "./app";
import { examples } from "./examples/pages";
import { streams } from "./examples/streams";
import createStarter from "../../starter/src/app";

export default function createDocs(assets: AssetMap<typeof entries>) {
  const app = new Hono({ strict: false });
  async function document(c: Context) {
    const path = c.req.path.replace(/\/$/, "") || "/";
    const entry = pages.get(path);
    if (!entry) c.status(404);
    return html(c, <div id="app">{await view(path)}</div>, {
      title: (entry?.title ?? "Page not found") + " · preact-ui",
      styles: [assets.style],
      script: assets.main,
      head: (
        <>
          <ThemeScript />
          <meta name="description" content="Preact components, Signals and native HTML with Bun and Hono." />
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
          <link rel="preload" href="/fonts/geist.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        </>
      ),
    });
  }
  for (const path of pages.keys()) app.get(path, staticRoute(), document);
  return app
    .route(
      "/examples",
      examples(assets, (request) => app.fetch(request)),
    )
    .route("/examples", streams(assets))
    .route("/examples", createStarter({ client: assets.starter, style: assets.exampleStyle }, "/examples"))
    .notFound(document);
}
