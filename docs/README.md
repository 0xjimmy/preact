# Project guide

Start at the [repository root](../README.md). Run `bun install --frozen-lockfile` and `bun dev` to use the links below. Set `PORT` if port 5173 is busy.

## Site sections

| Section                                        | What to open                                                                                                                                                                                                                                                                             |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Docs](http://localhost:5173/docs)             | [Project setup](http://localhost:5173/docs/setup) and [project structure](http://localhost:5173/docs/structure)                                                                                                                                                                          |
| [Framework](http://localhost:5173/framework)   | [Getting started](http://localhost:5173/framework), [API](http://localhost:5173/framework/api), [build](http://localhost:5173/framework/build), [deployment](http://localhost:5173/framework/deployment) and [examples](http://localhost:5173/framework/examples)                        |
| [Components](http://localhost:5173/components) | [Installation](http://localhost:5173/components/installation), [theming](http://localhost:5173/components/theming), [types](http://localhost:5173/components/types), [gallery](http://localhost:5173/components/gallery) and [AI elements](http://localhost:5173/components/ai-elements) |
| [Blocks](http://localhost:5173/blocks)         | [Usage](http://localhost:5173/blocks/docs) and [all layouts](http://localhost:5173/blocks/all)                                                                                                                                                                                           |
| [Charts](http://localhost:5173/charts)         | Line, area and bar examples with the [Chart component](http://localhost:5173/components/chart)                                                                                                                                                                                           |
| [Typeset](http://localhost:5173/typeset)       | [Typography guide](http://localhost:5173/typeset/docs) and [stylesheet](http://localhost:5173/typeset.css)                                                                                                                                                                               |
| [Create](http://localhost:5173/create)         | [Edit, export and reuse a theme](http://localhost:5173/create/docs)                                                                                                                                                                                                                      |

The [component index](components.md) links every installer entry to its source and preview. The [package guide](package.md) covers the private archive, CSS, CLI and manual installation.

## Framework examples

Open a guide for the Hono handler, TSX, route options and network log. Open a direct example to test it outside the guide. The docs mount the [starter](../packages/starter/src/app.tsx) at `/examples`. The separate app serves those routes at the site root.

| Example                                                           | What to test                                                         | Guide                                                                |
| ----------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [Counter and form](http://localhost:5173/examples)                | Click before activation. Submit the form with scripts off.           | [Start](http://localhost:5173/framework#start)                       |
| [Static page](http://localhost:5173/examples/about)               | Inspect the HTML for a page without scripts.                         | [Prerender](http://localhost:5173/framework/rendering#static)        |
| [Responsive image](http://localhost:5173/examples/article)        | Resize the page and open the disclosure.                             | [Assets](http://localhost:5173/framework/build#assets)               |
| [Live HTML](http://localhost:5173/examples/live)                  | Reload for a new server timestamp.                                   | [Requests](http://localhost:5173/framework/routing#request)          |
| [Ordered stream](http://localhost:5173/examples/stream)           | Read the sections in order with scripts off.                         | [Stream](http://localhost:5173/framework/rendering#ordered)          |
| [Progressive stream](http://localhost:5173/examples/progressive)  | Watch each placeholder change as its data arrives.                   | [Progressive](http://localhost:5173/framework/rendering#progressive) |
| [Deferred HTML](http://localhost:5173/examples/deferred)          | Compare a public fragment with a protected response.                 | [Fragments](http://localhost:5173/framework/rendering#partial)       |
| [Hydrated search](http://localhost:5173/examples/search)          | Submit with and without the browser module.                          | [Search](http://localhost:5173/framework/routing#search)             |
| [Browser search](http://localhost:5173/examples/client)           | Check the empty root before the script runs.                         | [Client](http://localhost:5173/framework/rendering#client)           |
| [Island triggers](http://localhost:5173/examples/islands)         | Edit a draft before activation and check its value after activation. | [Islands](http://localhost:5173/framework/islands#activation)        |
| [Article navigation](http://localhost:5173/examples/articles/one) | Hover the link, change articles and use Back.                        | [Prefetch](http://localhost:5173/framework/islands#links)            |
| [Page cache](http://localhost:5173/examples/cached/one)           | Use Read again within 10 seconds. Compare the other page.            | [ISR](http://localhost:5173/framework/cache#fresh)                   |
| [Data cache](http://localhost:5173/examples/data)                 | Compare cached data with the new request time.                       | [Data](http://localhost:5173/framework/cache#data)                   |

The [route source](../packages/docs/src/examples) also includes [typed search](http://localhost:5173/examples/api/search?q=server), [form results](http://localhost:5173/examples/results?q=server) and the [greeting API](http://localhost:5173/examples/api/greet/Casey). The protected fragment returns 401 without authorization.

Read [API examples](api.md), [prerendering](prerender.md), [streams](streaming.md), [islands](islands.md) and [caching](cache.md) for options and limits.

## Deployment

Run these commands at the repository root for the docs, or in a generated app for that app. A root build writes to `packages/docs/dist`.

| Target      | Command and output                                                                                                        |
| ----------- | ------------------------------------------------------------------------------------------------------------------------- |
| Bun         | `bun run build` then `bun run preview`. Set `HOST` and `PORT` for the listener.                                           |
| Fetch host  | Serve `dist/public` first. Send other requests to the default export in `dist/server/index.js` with `app.fetch(request)`. |
| Static host | `bun run build:static`. Upload only `dist/public`. The manifest lists omitted live routes.                                |
| Cloudflare  | `bun run build:cf` with Node.js 24. Follow the [cf guide](cloudflare.md) for local checks and deployment.                 |
| Container   | Follow the [starter instructions](../packages/starter/README.md) in a generated app.                                      |

See the [build guide](build.md) for browser entries, public files, asset caching and the build manifest.

## Development

Use the [specification](framework.md) for module boundaries and the [implementation record](implementation.md) for completed work, open checks and measurements.

1. Start with the [design rules](design.md). Keep reusable controls in [UI](../packages/ui/src), runtime code in [Framework](../packages/framework/src) and demo data in [Docs](../packages/docs/src).
2. Use semantic HTML and CSS first. Name the state owner, the DOM nodes that should change and one sibling that should stay unchanged. Record the accepted behavior before an optimization.
3. Keep the route, section links, examples, API, installer and index in sync. Edit source files. The build generates the copies.
4. Format edited files with `bun fmt <file>`. Run `bun lint` to find stale copies, then `bun run check` to rebuild and verify them.
5. Follow the [test guide](testing.md) for keyboard, focus, RTL, motion, disabled controls, responsive layouts and both themes. Report source bytes, renders, DOM changes and any missing checks.

| Command at the root                                     | Purpose                                                                                                          |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `bun dev` or `bun run dev:starter`                      | Start the docs or the reference app. Both default to port 5173.                                                  |
| `bun run hooks`                                         | Configure `.githooks` for fast local pre-commit and pre-push checks.                                             |
| `bun run sync:starter`                                  | Sync `packages/framework/src` and `scripts/ui.ts` into `packages/starter`.                                       |
| `bun scripts/create.ts --from packages/starter ../app`  | Scaffold a standalone starter app locally without workspace deps.                                                |
| `bun run create:app ../my-app`                          | Legacy helper: create an app using a local `preact.tgz` archive.                                                 |
| `bun run pack:local`                                    | Legacy helper: build both CLIs and write `dist/preact.tgz`.                                                      |
| `bun run build:starter` or `bun run build:cli`          | Build the reference app or stage the packages.                                                                   |
| `bun run typecheck`                                     | Generate docs inputs and check workspace types.                                                                  |
| `bun run test:framework`                                | Build the docs and run the Chromium interaction, layout and theme tests.                                         |
| `bun run audit:site --concurrency 8`                    | Check all page scores with Lighthouse. See [Site audit](testing.md#site-audit).                                  |
| `bun bench tabs` or `bun bench --page /components/tabs` | Measure a control or a page. Open the [dev inspector](http://localhost:5173/bench?name=tabs) to inspect updates. |
| `bun run clean`                                         | Remove builds and generated files. Keep browser reports and baselines.                                           |

Set optional public values in `packages/docs/.env.local`. Restart the dev server or rebuild. `SITE_ORIGIN` enables the sitemap. `SITE_REPOSITORY_URL` and `SITE_REPOSITORY_REF` select the repository and branch. `SITE_SOURCE_URL` defaults to `/r`. `SITE_UI_PACKAGE` defaults to `@0xjimmy/preact/ui`. Leave `SITE_INSTALLER_PACKAGE` empty to show commands for the locally installed CLI.
