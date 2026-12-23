# Framework implementation and verification

Read the [project guide](README.md) for current commands and examples. The [specification](framework.md) defines the API boundaries. The measurements below identify the revisions used for each comparison.

The remaining release check is [CDN verification](#5-implement-caching-and-regeneration) on a deployed preview. The compact [portfolio chart](../packages/ui/src/components/blocks/portfolio-preview.tsx) is separate UI work.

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
- `f565e6b` checks cold request counts across frames. `bf5b951` explains cache bypasses and adds the public data clock.
- `9d34661` reduces work during hydration and measures it separately from browser script time.
- `eaaa013` records the hydration and Bun preview cache checks.
- The private package exposes `/framework` and `/ui`. The site separates `/docs`, `/framework` and `/components`. The [test guide](testing.md) covers section navigation, links and redirects.
- The [site audit](testing.md#site-audit) checks every document in the production build on mobile and desktop. Separate interaction tests cover the application shell and individual controls.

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
- [x] Run builds and timing comparisons serially. Use the [test commands](testing.md). Keep the previous reports separate.
- [x] Run framework scenarios and inspect representative framework views at 390 and 1024 pixels in light and dark themes.
- [x] Check disabled controls, keyboard focus, RTL, reduced motion, narrow screens, and unaffected siblings.
- [x] Record source size, script transfer, render counts, DOM changes, regressions, and missing evidence. Keep the working tree clean.

## Site audit and fixes

Use the [site audit](testing.md#site-audit) from `7e09060` to find repeated failures. Group the results by rule and entry. Check the individual page when a finding affects one URL.
The changes include the following fixes and regression checks.

| Area             | Change                                                                                                              | Check                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Landing feed     | Render the cards as inert HTML outside the hydrated root. Fade the grid into the page at both edges and the bottom. | Keep the center card aligned and the header visible. Scrolling must not load a script.                 |
| Gallery          | Let each card mount its own restart button with its preview.                                                        | Keep every link in the HTML. Restart one example without replacing the filter.                         |
| Direct previews  | Build a script for each example group. Share the preset frame and include a notification host.                      | Load one script per URL. Apply the theme and dismiss a toast without replacing the trigger.            |
| Component guides | Measure the first example immediately. Let the browser defer layout for later examples.                             | Check the position of the installation section during first paint.                                     |
| Dates            | Reuse locale formats in the browser. Mount the calendar when its popover first opens.                               | Keep the selected month across Escape and reopen. Return focus to the trigger.                         |
| Installation     | Put the copy button next to the package manager tab list.                                                           | Use the arrow keys and Enter. Keep the copy control and the selected command in sync.                  |
| Shared controls  | Fix contrast, accessible names, target sizes and heading levels. Allow long dashboard names to wrap.                | Check light, dark and RTL layouts. Test with a keyboard and run axe before and after activation.       |
| Documents        | Use one description per page and one main landmark around progressive slots.                                        | Check prerendered, live and streamed documents. Keep the theme script next to the charset declaration. |
| Empty state      | Name the component installation guide in the link.                                                                  | Check the guide and standalone preview for descriptive links.                                          |
| Progress         | Show each upload name and percentage next to its bar.                                                               | Check that both bars have visible text and matching accessible values.                                 |
| Responsive image | Supply a 2× source for both office photos.                                                                          | Select the image by screen width and pixel density. Keep the disclosure usable without JavaScript.     |
| Deferred content | Let a closed disclosure wait for the reader before requesting a private fragment.                                   | Open it and verify that the protected request still fails without access. Keep its fallback.           |

The [production manifest](build.md) records the following sizes in bytes. HTML sizes are before compression.
The last row gives the gzip size per script across 80 standalone component previews. The two Create previews have a separate entry.

| Output                | `a589f90` |     `990c890` |
| --------------------- | --------: | ------------: |
| Home HTML             |   168,551 |        78,132 |
| Gallery HTML          |   225,123 |       148,040 |
| AI gallery HTML       |    89,435 |        72,309 |
| Date picker HTML      |   602,972 |       114,008 |
| Calendar HTML         |   825,899 |       772,655 |
| Direct preview script |   153,769 | 26,684–62,906 |

### Local results

The first [parallel audit](testing.md#site-audit) covered 263 URLs in 7 minutes 47 seconds on an eight-core Ryzen 9 6900HS.
It used Lighthouse 13.6 with Chromium 159, extensions disabled, one mobile run and one desktop run for each page.
On the same 24 mobile pages, median blocking time was 12 ms with one browser, 24 ms with eight and 231 ms with twenty.
This comparison uses the first run for each page. Use one browser for timing comparisons.

The initial run found eight failed or incomplete checks. The fixes covered the Empty links, the article image and the Progress labels.
The mobile Create preview also fell below the performance target. The incremental check repeated 202 checks, including every previous failure and all live routes.
It reused 324 checks after comparing 209 distinct static resources and their gzip copies. The repeat took 2 minutes 55 seconds.

All 526 checks passed the budgets. Desktop performance was 100 on all 263 pages. Mobile performance was 100 on 239 pages and 95 to 99 on 24 pages.
The calendar guide scored 95. Accessibility, Best Practices and SEO scored 100 on every page. All rows passed both Agentic Browsing checks.
In three separate mobile runs with one browser, Home and Gallery each scored 100 every time. The Create preview scored 99, 100 and 99.
These are local preview results. They do not measure Cloudflare network latency or edge cache hits.

The mobile timing check used a 390 px viewport and a fourfold CPU slowdown in Chromium 159.
Each value is the median of three separate loads. The test waited for fonts and another 410 ms before reading the browser counters.
The first build was `a589f90`. The second was `990c890`. These times include the initial interaction setup.

| Page              | Elements before and after | Script time (ms) | Total task time (ms) |
| ----------------- | ------------------------: | ---------------: | -------------------: |
| Home              |                 949 → 511 |        140 → 147 |            812 → 567 |
| Gallery           |             1,443 → 1,138 |        347 → 289 |            770 → 673 |
| Date picker       |               1,664 → 739 |        585 → 389 |          1,185 → 830 |
| Calendar          |             2,218 → 2,117 |        754 → 582 |        1,842 → 1,259 |
| Accordion preview |                   32 → 33 |         186 → 76 |            340 → 224 |

Home used less total time. Its script time rose by 7 ms. The ranges for the three runs overlap, so the test does not establish a change in script speed.

The production check passed 76 tests with 3,404 assertions. Both hybrid and static browser tests passed. The Cloudflare build passed a dry run.
The component suite passed 115 interaction tests and 18 presentation tests with no axe violations. The layout checks passed for all 133 examples in both themes at 390 and 1024 pixels.

The inspector counts local source files, including their dependencies. The render and DOM counts cover the first action.

| Example     | First action      | Source bytes | Initial nodes | Renders | DOM changes |
| ----------- | ----------------- | -----------: | ------------: | ------: | ----------: |
| Catalog     | Enter text        |       24,889 |            27 |       6 |           4 |
| Slider      | Change the value  |       14,766 |             1 |       0 |           1 |
| Date picker | Open the calendar |       63,438 |             6 |     164 |          11 |

The date picker moves calendar setup to the first open. Closing and reopening it preserved the month and selection.
Restarting a gallery example left the filter in place. The component and AI galleries kept all 101 links.

## Mobile gallery verification

Run [the site audit](testing.md#site-audit) on `/components/gallery` with the production Bun preview.
The baseline used the section build at `2580170` with gzip enabled. This isolates the effects of the new code and CSS split and the changes to offscreen cards.
The table shows medians from three alternating runs per build through `a589f90` in Chromium 159 with extensions off. Lighthouse 13.6 simulated a 150 ms round trip and a fourfold CPU slowdown.

| Measurement              | Baseline | Updated |
| ------------------------ | -------: | ------: |
| Requests                 |        5 |       5 |
| Total transfer           |  243 KiB | 115 KiB |
| JavaScript transfer      |  166 KiB |  44 KiB |
| CSS transfer             |   32 KiB |  26 KiB |
| Main thread work         |   669 ms |  497 ms |
| Total blocking time      |  10.5 ms |  8.5 ms |
| Largest contentful paint |   0.90 s |  0.90 s |
| Layout shift             |        0 |       0 |
| Performance score        |      100 |     100 |

The first four examples render on the server. Later cards keep their links and share a module that loads on demand.
Lighthouse estimated 21 KiB of unused JavaScript on the first view. It reported no CSS savings above its threshold.
The score depends on the browser profile. Compare transfer sizes and task times with the same settings.

Each block and portfolio column owns its activation signal. A fast scroll can deliver both a hidden and a visible entry in one observer callback.
Check all entries, mount the visible content once and keep its state. Scrolling to the next block must preserve the first frame and the reserved height.
The preset picker started with 15 nodes instead of 25. Opening the menu still recorded 18 renders and nine DOM changes.
The 355-byte counter example changed one text node with no component renders. Focus and the adjacent example stayed in place.

## Earlier verification results

The full check passed 59 tests with 1,696 Bun expectations. It built 248 public HTML documents, including all 232 previous paths.
The 239 site pages and nine static examples come from the same Hono application. The manifest lists 12 live routes, including the empty favicon response for standalone examples.
Both the static and hybrid browser tests passed. The check also passed with an empty generated source directory.
A local package install checked the exported types and Hono client inference. The installed `add theme` command copied the exact UI source.

### First paint and interaction

All 239 site documents put the 321-byte theme script after the charset declaration. The nine independent example documents control their own scripts.
With stylesheets and client modules blocked, Chromium selected the stored or system mode before the body appeared. It used a white or near-black background as appropriate.
The toggle changed the root class and style. The header kept its identity and the button kept focus.

| Fixture          | Source bytes | Renders on action | Observed DOM changes                                                      |
| ---------------- | -----------: | ----------------: | ------------------------------------------------------------------------- |
| Accordion        |       12,784 |                 0 | One disclosure update                                                     |
| Tabs             |       15,903 |                 0 | Ten updates to selection, focus and panel state                           |
| Theme            |        2,118 |                 0 | No change inside the fixture. Two attribute changes on the document root. |
| Hydrated counter |          355 |                 0 | One text node. The article and second counter kept their identity.        |

The Accordion and Tabs lists each include the same class helper. The helper grew by 453 bytes to reuse repeated class lists in the browser.
It reads reactive values before lookup, stores at most 256 lists of up to 4,096 characters each and retains no server input.
A separate Chromium check compared 23,562 results with the previous helper. They matched, including repeated calls, long inputs and cache resets.
The Accordion source list also includes the shared icon file. Its new export adds 14 bytes. The theme module grew from 1,335 bytes to 2,118 bytes.
The three UI fixtures reported no Axe violations. The counter measurement covers the increment after activation. The first click also ran once.
With the entry delayed by 850 ms, two clicks before it loaded produced 2. Focus and an unrelated draft stayed in place.
Together the header and sidebar fell from 9,714 to 8,827 source bytes. The example panel, request and signal views, file mapping and shared source viewer grew from 22,116 to 23,292 bytes.

At viewport widths of 390, 1024, 1280 and 2000 pixels, the guide measured 358, 739, 691 and 1048 pixels respectively. The page outline appears at 1280 pixels.
The guide and Tabs page had no horizontal overflow in either theme. The divider moved 22 pixels in the horizontal test and in the vertical test. Hiding the panel preserved the counter and unsent form text.
At both divider limits, all 12 examples fit the available width. The keyboard checks included right-to-left tabs, the file tree and disabled controls.
The tools animate on both axes and respect reduced motion. Static hosts omit controls for unavailable routes and retain Source and Config.

### Transfer and caching

The first Bun build loaded the full component catalog on detail pages. Bun split its imports into many small files.
On Tabs, Chromium requested 40 scripts, a document, a stylesheet, two fonts and an icon.
The server at `f719c09` selects one script for related pages and includes the small icon in the HTML.
The header creates each dialog on first use and releases its list on close. The guide loads the first preview and waits until later cards approach the viewport.

The [framework test](../bench/framework.ts) counts HTTP requests from the top document and all frames.
It runs the hybrid production build in Chromium at 1024 × 720 with an empty cache. It waits for fonts and one more second.
The two builds are `bdbd5a2` and `f719c09`. The totals and script counts at `f719c09` are also the upper limits for the test. The same counts passed on `9d34661`.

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

Both pages used less total browser time. Chromium reported more script time on both pages and more long task time on Tabs.
The load event can finish before hydration. The interaction checks also cover clicks before scheduled hydration.
Separate section scripts repeat some shared code. Across the entire build, JavaScript grew from 1,046,923 to 3,922,733 bytes.
HTML fell from 49,981,666 to 19,400,459 bytes. A reader downloads only the sections they visit.
The standalone starter has two JavaScript files. Together they contain 30,407 bytes or 12,383 bytes with gzip. A script-free page requests neither file.

### Why the script counter increased

The earlier entry resumed after a dynamic import. The section entry schedules hydration with a timer after a frame.
In one Tabs trace, the old `import.then` callback took 98.8 ms and the direct measurement of hydration took 97 ms.
Chromium reported only 43 ms of `ScriptDuration` for that entire navigation. In a section build, the timer callback took 62.3 ms and Chromium reported 69 ms of script time.
The metric omitted much of the earlier callback work in this test. Comparing only that counter across the change gave a misleading result.

The [docs entry](../packages/docs/src/main.tsx) now measures the view and synchronous Preact hydration with `docs:hydrate`.
The test added equivalent timing calls to local copies of the earlier bundles. In the dynamic import build the timer started after `await view(...)`, immediately before `hydrate`.
Both section builds include the synchronous call to `view`. No measurement includes the time to download modules.
The following values are medians in milliseconds for six cold loads per page and build in isolated Chromium 159 sessions at 1024 × 720.
The test alternated the build order, waited for fonts and observed one further second. The first click came after the observation window.
The three time columns overlap. Hydration excludes later effects and work inside the preview.

| Page and build                        | Hydration | Browser script time | Browser task time |
| ------------------------------------- | --------: | ------------------: | ----------------: |
| Tabs, dynamic imports `bdbd5a2`       |      99.4 |                42.4 |             290.4 |
| Tabs, section script `f565e6b`        |      61.0 |                69.2 |             177.4 |
| Tabs, reduced startup work `9d34661`  |      48.9 |                56.2 |             155.9 |
| Getting started, dynamic imports      |      88.3 |                31.9 |             257.4 |
| Getting started, section script       |      45.1 |                60.5 |             158.7 |
| Getting started, reduced startup work |      37.8 |                51.5 |             145.9 |
| Rendering, dynamic imports            |     100.7 |                43.2 |             342.2 |
| Rendering, section script             |      63.2 |                74.8 |             180.2 |
| Rendering, reduced startup work       |      44.5 |                52.5 |             144.1 |

The sidebar now reads the route once and renders native links. The header creates each dialog on first use. Only the active inspector observes the frame.
Later previews reserve space for their tabs, divider and document. The initial tab list count in the Rendering guide fell from five to one. Its HTML fell from 119,748 to 71,549 bytes.
The deferred client example kept its height of 743 pixels at 390 pixels wide and 467 pixels at 1024 pixels wide. A focused fallback link kept focus until blur.

The guide script grew by 2,790 bytes to 170,508 bytes, including the new example source. The Tabs script fell by 223 bytes to 203,740 bytes.
The hybrid build now contains 3,922,472 bytes of JavaScript and 18,184,581 bytes of HTML. A separate [page test](../bench/page.ts) recorded zero CLS on all three pages.
First contentful paint for Getting started varied from 96 to 100 ms between the two section builds. Tabs and Rendering improved by 10 and 6 ms.

The first Tabs click took 1.1 ms in both section builds, measured through the next two microtasks. Selection changed and the tab list, focus and sidebar stayed in place.
In a separate five-run experiment, waiting for the first click to hydrate the full page cut the startup counter to 6 ms but increased that click to 49.7 ms.
Keep the initial page ready after paint. A click, key, focus or pointer press before that task starts runs hydration once.

### Navigation and cache checks

Docs links prefetch after 80 ms of hover or immediately on focus or touch. Public files stay fresh for 30 seconds.
A local server trace counted one transfer per destination across prefetch and navigation for a docs link, an article and the starter's About link.
The development server opened one socket and sent no polling requests during the idle check. Editing a watched file caused one reload.

In [Bun preview](cache.md), the original timestamp survived normal reads. At age 13 seconds, the response was stale. A request 300 ms later received the new timestamp with age zero.
The controlled clock test checks that refresh starts at 10 seconds and a read at 25 seconds waits for a new result.
Hard reload, disabled browser caching, cookies and authorization bypassed the page store. These requests left the public entry intact.
With browser caching disabled, the public data clock stayed fixed while the request clock advanced. All three clocks worked without a script in the example.
The local Worker returned the CDN policy without a local hit label, 401 for the protected fragment and 404 for an unknown path.
The local Cloudflare dry runs checked both applications. Shared edge hits, refresh and purge require a deployed preview.

## Release boundaries

Use local commits for the specification and tested implementation. Do not publish a package or upload a Worker as part of local verification.
Apply the [exclusions](framework.md#exclusions) throughout. Keep runtime code independent of optional tools.
