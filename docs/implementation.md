# Framework implementation and verification

The [project guide](README.md) lists the commands and examples.
The [specification](framework.md) defines the supported behavior.
This record identifies the source of each part, the limits that tests enforce and the checks that still need a deployed Worker.

## Architecture and ownership

| Part         | Source of truth                                     | Responsibility                                                                                       |
| ------------ | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Framework    | [packages/framework/src](../packages/framework/src) | Connect Hono handlers to Preact rendering, browser entries, caching and the build.                   |
| Starter      | [packages/starter](../packages/starter)             | Provide a standalone app with public dependencies, local framework code and a UI copy script.        |
| UI           | [packages/ui/src](../packages/ui/src)               | Provide components, styles and layouts that an app can copy and edit.                                |
| Docs         | [packages/docs/src](../packages/docs/src)           | Own the site, example data, previews and inspector. Import components through the workspace exports. |
| UI installer | [scripts/ui.ts](../scripts/ui.ts)                   | Copy selected UI files and their local dependencies into the app.                                    |

The starter keeps the framework in `lib/preact/` and the copy script in `scripts/ui.ts`.
A generated app needs no workspace link or private npm package.
After a change to the framework or copy script, run `bun run sync:starter` at the repository root.
Edit the source files first. The sync step replaces the starter copies.

Use the [UI setup guide](package.md) to install styles and components.
The app owns the copied files. The [component index](components.md) links each entry to its source and example.
Keep the inspector, demo data and site navigation out of the files that users copy.

## Request and browser behavior

1. Hono selects the route and handles parameters, middleware, status and headers.
2. Preact renders the TSX tree. A handler can return complete HTML, an ordered stream or independent sections.
3. The route selects prerendering or request-time rendering. It also selects the browser entry, if any.
4. A static page without a browser entry sends no application JavaScript. A form can submit to Hono before activation.
5. Interactive pages can hydrate the page or individual islands. An island can replay an early click when the page includes the click handler.

See the [API](api.md), [prerender](prerender.md), [stream](streaming.md) and [island](islands.md) guides for the contracts.
The docs mount the [starter app](../packages/starter/src/app.tsx) at `/examples`. The standalone app uses the site root.

## Build and deployment

Bun compiles the server and browser entries. The [docs build](../packages/docs/build.ts) groups browser code by site section.
The first guide preview loads with its page. Later previews load as they approach the viewport.

- A hybrid build writes public files to `dist/public` and a Fetch handler to `dist/server/index.js`.
  Serve public files first. Send other requests to the handler.
- A static build includes only the public output. Check the manifest for routes that require a server.
- Bun preview can serve smaller gzip copies from `dist/gzip`. Keep this directory outside the public root.
- The Cloudflare adapter packages the Fetch handler and static assets as one Worker per app.
  The docs and starter use separate configuration files.

The [build guide](build.md) describes the manifest. The [Cloudflare guide](cloudflare.md) covers packaging and deployment.
A dry run validates the package without uploading it.

## Transfer and caching

The [Chromium test](../bench/framework.ts) counts HTTP requests across the top document and all frames.
It uses a cold cache at 1024 × 720 and waits for fonts and one more second.
Both columns are upper limits. The script count is part of the request count.

| Route                      | Requests | Scripts |
| -------------------------- | -------: | ------: |
| `/`                        |        5 |       1 |
| `/components/gallery`      |        5 |       1 |
| `/blocks`                  |       10 |       2 |
| `/create`                  |        5 |       1 |
| `/typeset`                 |        5 |       1 |
| `/components/installation` |        5 |       1 |
| `/components/tabs`         |        5 |       1 |
| `/framework`               |        9 |       3 |
| `/framework/routing`       |        7 |       1 |
| `/framework/rendering`     |        7 |       1 |
| `/framework/islands`       |       11 |       5 |

The [page benchmark](../bench/page.ts) reads the parent resource timeline.
It includes a frame URL but omits requests inside that frame. Use the Chromium test for the limits above.
Use `docs:hydrate` for synchronous view and hydration time. Browser script time can overlap this interval.

The docs set a 30-second lifetime for public files.
Generated Cloudflare rules allow one year of immutable caching under `/assets/*` when the build owns the entire path.
Keep old hashed files available until cached HTML expires. Live routes use their own Hono policy.

The [cache example](cache.md) uses these limits for a public page.

| Age                    | Expected response                                     |
| ---------------------- | ----------------------------------------------------- |
| Under 10 seconds       | Reuse the stored page.                                |
| 10 to under 25 seconds | Return the stale page and start a background refresh. |
| 25 seconds or more     | Wait for regeneration if the entry is still stale.    |

Cookies, authorization and requests that force revalidation bypass the example page store.
The data example can reuse a public value for 10 seconds while the request time changes.

## Verification status

- **Local checks.** Run `bun run check` for the builds, types, starter sync check, lint and tests.
  Run `bun run test:framework` separately for Chromium. Follow the [test guide](testing.md) for visual and interaction coverage.
- **Local cache evidence.** Bun preview served a stale page at age 13 seconds and a refreshed timestamp on the next read.
  Controlled clock tests cover the 10- and 25-second boundaries.
  The local Worker returned the CDN policy, 401 for the protected fragment and 404 for an unknown path.
- **CI.** The [CI workflow](../.github/workflows/ci.yml) runs the workspace checks and Cloudflare dry runs for both apps.
  On 23 December 2026 UTC, [6090afa](https://github.com/0xjimmy/preact/actions/runs/51214703100) passed in 70 seconds and
  [205b19b](https://github.com/0xjimmy/preact/actions/runs/51215170601) passed in 66 seconds.
  These are elapsed workflow times, including setup.
- **Deployment.** The separate [docs workflow](../.github/workflows/deploy-docs.yml) builds and uploads the docs Worker.
  The [205b19b deployment](https://github.com/0xjimmy/preact/actions/runs/51215170727) succeeded in 61 seconds.
- **Edge checks still open.** On a deployed preview, confirm shared hits across clients, stale refresh and purge.
  Record response headers and generation times. A successful upload alone cannot verify cache reuse.

## Open product work

- [#3](https://github.com/0xjimmy/preact/issues/3) Research chart patterns and prototype low-cost Preact updates.
- [#4](https://github.com/0xjimmy/preact/issues/4) Build original blocks and layouts with the existing UI components.
- [#5](https://github.com/0xjimmy/preact/issues/5) Explore twelve switchable design systems for Create and the UI.
