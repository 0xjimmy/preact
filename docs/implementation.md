# Implement the native Preact application

Follow the [specification](framework.md), [API examples](api.md), and [component rules](design.md).
Use the existing controls for the wider article and example panels. Update this record when the implementation or the checks change.

## Delivery record

- `50d148c` records the specification, initial API and plan before implementation.
- `f79fa94` sets Bun formatting to 180 columns. `b3b025e` switches the workspace to Preact 11.
- `2a91d5c` adds document rendering, streams, islands, caching, static generation and Cloudflare output.
- `b147e21` adds the build, local server, starter, distribution and commands.
- `17d114a` serves the showcase through Hono and adds the framework guides. `5f57a65` fixes rebuilds and protects unrelated output.
- `6109a3a` adds early theme selection. `86f849d` keeps the static build independent of a running development server.
- `4226f63` widens the article and adds the preview panels and shared file viewer.
- `b19c921` keeps forms and tools inside the narrowest panels and adds separate script transfer measurements.
- `9dd54c4` adds per-entry bundling, public file lifetimes, link prefetch, early island clicks and development reloads over a WebSocket.
- `f719c09` groups the docs by section, defers later examples and reads the original requests in each preview.
- Local verification covers the framework, the application shell and representative controls. A full review of the existing UI catalog is outside this change.

The standalone test installed a local archive in a clean directory and used the generated application.
The Bun build, TypeScript check and Cloudflare dry run succeeded. Both local workerd and the Bun container returned 200 for the home page, the script-free page, the live page and JSON. A missing URL returned 404.
The starter tests used local services. No package or Worker was published.

## Starting point

The checkout at `a81732a` passes `bun run check` with 8 tests. It generates 232 HTML documents.
The single production script contains 945,861 bytes. The original measurement used `wc -c packages/docs/dist/assets/*.js`. The new build reports each file in `packages/docs/dist/manifest.json`.
The old site uses Vite and a global location stub in a sequential build. Do not move that stub into the server.

The following measurements come from `bun bench tabs accordion` on that revision.
They are observations for comparison. The test runner's accepted baselines stay separate.

| Fixture   | Source bytes | Renders on first action | DOM changes | Violations |
| --------- | -----------: | ----------------------: | ----------: | ---------: |
| Accordion |       12,317 |                       0 |           1 |          0 |
| Tabs      |       15,450 |                       0 |          10 |          0 |

## 1. Establish the workspace

- [x] Record the build, navigation, and first-action behavior before the change.
- [x] Use a single Preact 11 runtime and compatible Signals and HTML renderer versions. Resolve type and runtime changes at their callers.
- [x] Keep the public component import and installer working. Add the framework and starter workspaces.
- [x] Typecheck server, client, build, and application code. Add compile failures for incorrect params, response types, and island props.
- [x] Inspect dependency graphs. Reject React, `preact/compat`, duplicate Preact, and server imports in browser code.

## 2. Build the HTTP and rendering API

- [x] Implement `html` and `page` with native Preact. Preserve Hono's inferred context, headers, status, and response escape path.
- [x] Handle dynamic metadata, reusable nested layouts, head elements, CSP, and a script-free default.
- [x] Associate static parameters with the registered handler. Collect them without executing a user request or adding a second router.
- [x] Exercise groups, middleware, dynamic parameters, redirects, form validation, JSON, files, 404, and errors.
- [x] Run concurrent requests with different URLs, users, and delays. Check that no data or state crosses requests.
- [x] Implement ordered streams and progressive slots. Test first-byte delivery, failed sections, abort, and timeout.
- [x] Test an independently protected fragment in a static shell and ordered output with scripts disabled.

## 3. Build browser entries, a starter, and Cloudflare output

- [x] Bundle explicit entries with Bun. Resolve hashes, imported styles, split modules, and the production asset map.
- [x] Bundle the Fetch handler with the same asset map. Keep the Bun listener and filesystem outside the Worker.
- [x] Serve static assets and runtime routes in development and preview. Keep the inspector and source maps out of public output.
- [x] Generate routes through Hono. Test dynamic params, fallback, reserved names, traversal, duplicate paths, collisions, and failure cleanup.
- [x] Add build controls for concurrency, retries, timeouts, include and exclude filters, discovery, and reuse of unchanged output.
- [x] Report files, sizes, dependencies, and failed paths. Test non-HTML endpoints, localized pages, pagination, feeds, sitemap, and error output.
- [x] Run a standalone starter with one static page, a live route, a typed JSON API, an interactive component, and a native form.
- [x] Use `cloudflare.config.ts`, Cloudflare's output utilities, and a supported Node.js process for the optional packaging step.
- [x] Validate with `cf deploy --prebuilt --dry-run`. Serve the built Worker locally and check static files, a dynamic URL, and a missing URL.
- [x] Verify a static-only export, a Bun process, a container recipe, and the standard Fetch interface. Keep optional deployment dependencies out of the runtime.

## 4. Implement hydration and navigation

- [x] Add typed island definitions, JSON checks, stable instance identity, a fixed list of island loaders, and deterministic server markup.
- [x] Test immediate, idle, visible, media, manual, hover, focus, and interaction triggers. Test duplicate activation and cancelled navigation.
- [x] Compare DOM identity before and after hydration. Preserve focus, edited values, and the first action. Check two instances for duplicate IDs.
- [x] Test native forms and disclosures without JavaScript. Test full hydration and client-only mounting separately.
- [x] Add opt-in prefetch, limited concurrency, reduced-data checks, and deduplication. Test pointer, keyboard, touch, and download links.
- [x] Support explicit enhanced navigation with cancellation, persistent content, scroll, history, focus, reduced motion, and native fallback.

## 5. Implement caching and regeneration

- [x] Define public HTTP cache directives and private defaults. Verify separate browser and edge lifetimes.
- [x] Test request-local deduplication and explicit cached data, HTML fragments, and responses.
- [x] Implement a bounded memory store, a persistent file store, and a shared store interface. Test deployment isolation and atomic writes.
- [x] Test miss, hit, stale refresh, blocking refresh, error expiry, and concurrent requests with a controlled clock.
- [x] Exercise path and tag invalidation, purge during a pending write, selected cache warming, and a protected webhook example.
- [x] Reject unsafe cache keys and variants. Bypass cookies, authorization, drafts, private responses, errors, and partial streams.
- [x] Map public policy and invalidation to Workers Cache. Keep on-demand generation separate from versioned static files.
- [ ] Check edge hits, background refresh, and purge on a deployed preview when authorized. Local simulation cannot establish CDN behavior.

## 6. Use the framework in the showcase

- [x] Keep each existing URL and the UI, AI, blocks, Create, Typeset, and registry workflows.
- [x] Replace Vite-only raw imports, globs, environment reads, CSS, development routes, and inspector builds.
- [x] Remove the global URL stub. Pass request data to the page and use native Preact hydration.
- [x] Keep the existing sidebar, code blocks, installation tabs and component inspector. Give the article and preview more room.
- [x] Set the root color scheme before styles and modules load. Test the saved choice, system preference, unavailable storage, navigation, reload and cross-window changes.
- [x] Keep the preview mounted when the reader resizes or hides the panel. Change the divider axis on narrow screens and check pointer and keyboard input.
- [x] Show Network, Signals, Source and Config. Select the initial tab for the route. Share the file viewer with Manual installation.
- [x] Add guides for setup, routing, data, configuration, build, deployment, and rendering. Read example source from the implementing files.
- [x] Provide independent previews for no-script HTML, SSR, cached output, streaming, a client application, islands, typed search, and prefetch.
- [x] Expand the original document and data requests inline. Show timing, size and available cache information. Omit assets, query values and empty tabs.
- [x] Give each docs route one section script. Defer later frames and prefetch eligible public links on intent.
- [x] Cover missing data, delayed data, failed fragments, JavaScript disabled, reload, and history. Keep guides usable on a static host.
- [x] Offer responsive images, local fonts, and resource hints through native HTML. Keep optional image conversion outside the base install.

## 7. Verify distribution and behavior

- [x] Exercise the `create` and `add` commands in a new directory and in a nonempty project. Preserve existing files.
- [x] Pack the library. Install the actual artifact outside the workspace and check subpath resolution and type inference.
- [x] Format edited files with `bun fmt`. Run `bun lint` before regeneration and `bun run check` after it.
- [x] Run builds and measurements serially. Use the [test commands](testing.md). Keep the previous reports separate.
- [x] Run framework scenarios and inspect representative framework views at 390 and 1024 pixels in light and dark themes.
- [x] Check disabled controls, keyboard focus, RTL, reduced motion, narrow screens, and unaffected siblings.
- [x] Record source size, script transfer, render counts, DOM changes, regressions, and missing evidence. Keep the working tree clean.

## Verification results

The full check passed 56 tests and 1,646 assertions. It built 248 public HTML documents, including all 232 previous paths.
The 239 site pages and nine static examples come from the same Hono application. The manifest lists 11 live routes, including the empty favicon response for standalone examples.
Both the static and hybrid browser tests passed. The check also passed with an empty generated source directory.
A local package install checked the exported types and Hono client inference. The installed `add theme` command copied the exact UI source.

### First paint and interaction

All 239 site documents put the 321-byte theme script after the charset declaration. The nine independent example documents control their own scripts.
With stylesheets and client modules blocked, Chromium selected the stored or system mode before the body appeared. It used a white or near-black background as appropriate.
The toggle changed the root class and style. The header kept its identity and the button kept focus.

| Fixture          | Source bytes | Renders on action | Observed DOM changes                                                      |
| ---------------- | -----------: | ----------------: | ------------------------------------------------------------------------- |
| Accordion        |       12,331 |                 0 | One disclosure update                                                     |
| Tabs             |       15,450 |                 0 | Ten updates to selection, focus and panel state                           |
| Theme            |        2,118 |                 0 | No change inside the fixture. Two attribute changes on the document root. |
| Hydrated counter |          355 |                 0 | One text node. The article and second counter kept their identity.        |

The Accordion source list includes the shared icon file. Its new export adds 14 bytes. The theme module grew from 1,335 bytes to 2,118 bytes.
The three UI fixtures reported no Axe violations. The counter measurement covers the increment after activation. The first click also ran once.
With the entry delayed by 850 ms, two clicks before it loaded produced 2. Focus and an unrelated draft stayed in place.
The example panel, request and signal views, file mapping and shared source viewer use 22,116 bytes of TSX source, down from 22,241.

At viewport widths of 390, 1024, 1280 and 2000 pixels, the guide measured 358, 739, 691 and 1048 pixels respectively. The page outline appears at 1280 pixels.
The guide and Tabs page had no horizontal overflow in either theme. The divider moved 22 pixels in the horizontal test and in the vertical test. Hiding the panel preserved the counter and unsent form text.
At both divider limits, all 12 examples fit the available width. The keyboard checks included right-to-left tabs, the file tree and disabled controls.
The tools animate on both axes and respect reduced motion. Static hosts omit controls for unavailable routes and retain Source and Config.

### Transfer and caching

The first Bun build loaded the full component catalog on detail pages. Bun split its imports into many small files.
On Tabs, Chromium requested 40 scripts, a document, a stylesheet, two fonts and an icon.
The current server selects one script for related pages and includes the small icon in the HTML.
The search results and mobile menu mount only when open. The guide loads the first preview and waits until later cards approach the viewport.

The [framework test](../bench/framework.ts) counts HTTP requests from the top document and all frames.
It runs the hybrid production build in Chromium at 1024 × 720 with an empty cache. It waits for fonts and one more second.
The two builds are `bdbd5a2` and `f719c09`. The current totals and script counts are also the upper limits for the test.

| Page                   | Earlier requests | Current requests | Earlier scripts | Current scripts |
| ---------------------- | ---------------: | ---------------: | --------------: | --------------: |
| Tabs                   |               45 |                5 |              40 |               1 |
| Installation           |               28 |                5 |              24 |               1 |
| Getting started        |               36 |                9 |              30 |               3 |
| Routing and data       |               37 |                7 |              29 |               1 |
| Rendering              |               47 |                7 |              31 |               1 |
| Islands and navigation |               46 |               11 |              38 |               5 |

The [page test](../bench/page.ts) uses the top document's resource timeline. It includes the frame URL but excludes requests made inside the frame.
For example, Getting started records six requests in the parent. The embedded starter adds a stylesheet and two scripts.
These measurements use uncompressed loopback responses in Chromium 159. Script transfer includes HTTP overhead and excludes inline scripts.

| Page and revision              | Requests | Script requests | Script transfer in bytes | Total transfer in bytes | CLS |
| ------------------------------ | -------: | --------------: | -----------------------: | ----------------------: | --: |
| Tabs, original Vite `a81732a`  |        5 |               1 |                  946,161 |               1,528,050 |   0 |
| Tabs, Bun `bdbd5a2`            |       45 |              40 |                  849,979 |               1,510,208 |   0 |
| Tabs, Bun `f719c09`            |        5 |               1 |                  204,263 |                 615,799 |   0 |
| Getting started, Bun `bdbd5a2` |       32 |              26 |                  179,859 |                 757,923 |   0 |
| Getting started, Bun `f719c09` |        6 |               1 |                  168,018 |                 497,469 |   0 |

Five alternating pairs of cold loads gave these median times in milliseconds. Timings vary with the machine and do not predict CDN latency.

| Page and revision          | First contentful paint | Load event end | Browser task time | Script time | Long task time |
| -------------------------- | ---------------------: | -------------: | ----------------: | ----------: | -------------: |
| Tabs, `bdbd5a2`            |                    156 |          188.0 |             311.7 |        39.1 |            114 |
| Tabs, `f719c09`            |                    152 |          120.8 |             186.2 |        65.0 |            136 |
| Getting started, `bdbd5a2` |                    112 |          208.1 |             221.7 |        24.3 |             67 |
| Getting started, `f719c09` |                     96 |           72.9 |             172.5 |        56.6 |              0 |

Both pages used less total browser time. Script time increased on both pages and long task time increased on Tabs.
The load event can finish before hydration. The interaction checks also cover clicks before scheduled hydration.
Separate section scripts repeat some shared code. Across the entire build, JavaScript grew from 1,046,923 to 3,922,733 bytes.
HTML fell from 49,981,666 to 19,400,459 bytes. A reader downloads only the sections they visit.
The standalone starter has two JavaScript files. Together they contain 30,407 bytes or 12,383 bytes with gzip. A script-free page requests neither file.

Docs links prefetch after 80 ms of hover or immediately on focus or touch. Public files stay fresh for 30 seconds.
A local server trace counted one transfer per destination across prefetch and navigation for a docs link, an article and the starter's About link.
The development server opened one socket and sent no polling requests during the idle check. Editing a watched file caused one reload.

In a local HTTP test, the cache served the original timestamp with an age of 10 seconds and refreshed it in the background. The next request returned the new timestamp with an age of zero.
Cookie and authorization requests returned `private, no-store`. The local Worker returned 401 for the protected fragment and 404 for an unknown path.
The local Cloudflare dry runs checked both applications. Shared edge hits, refresh and purge require a deployed preview.

## Release boundaries

Use local commits for the specification and tested implementation. Do not publish a package or upload a Worker as part of local verification.
Apply the [exclusions](framework.md#exclusions) throughout. Keep runtime code independent of optional tools.
