# Implement the native Preact application

Follow the [specification](framework.md), [API examples](api.md), and [component rules](design.md).
Keep the current layout. Update this record when the implementation or the checks change.

## Delivery record

- `50d148c` records the specification, initial API and plan before implementation.
- `f79fa94` sets Bun formatting to 180 columns. `b3b025e` switches the workspace to Preact 11.
- `2a91d5c` adds document rendering, streams, islands, caching, static generation and Cloudflare output.
- `b147e21` adds the build, local server, starter, distribution and commands.
- The remaining checks concern the framework and its examples. A full review of the existing UI catalog is outside this change.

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
- [ ] Test an independently protected fragment in a static shell and ordered output with scripts disabled.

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

- [x] Add typed island definitions, JSON checks, stable instance identity, a closed module registry, and deterministic server markup.
- [ ] Test immediate, idle, visible, media, manual, hover, focus, and interaction triggers. Test duplicate activation and cancelled navigation.
- [ ] Compare DOM identity before and after hydration. Preserve focus, edited values, and the first action. Check two instances for duplicate IDs.
- [ ] Test native forms and disclosures without JavaScript. Test full hydration and client-only mounting separately.
- [ ] Add opt-in prefetch, limited concurrency, reduced-data checks, and deduplication. Test pointer, keyboard, touch, and download links.
- [ ] Support explicit enhanced navigation with cancellation, persistent content, scroll, history, focus, reduced motion, and native fallback.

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

- [ ] Keep each existing URL and the UI, AI, blocks, Create, Typeset, and registry workflows.
- [x] Replace Vite-only raw imports, globs, environment reads, CSS, development routes, and inspector builds.
- [x] Remove the global URL stub. Pass request data to the page and use native Preact hydration.
- [x] Keep the existing sidebar, article layout, code blocks, installation tabs, and component inspector.
- [ ] Add guides for setup, routing, data, configuration, build, deployment, and rendering. Read example source from the implementing files.
- [ ] Provide independent previews for no-script HTML, SSR, cached output, streaming, a client application, islands, typed search, and prefetch.
- [ ] Show original HTML, request activity, loaded assets, timing, and cache evidence where the browser exposes them.
- [ ] Cover missing data, delayed data, failed fragments, JavaScript disabled, reload, and history. Keep guides usable on a static host.
- [ ] Offer responsive images, local fonts, and resource hints through native HTML. Keep optional image conversion outside the base install.

## 7. Verify distribution and behavior

- [x] Exercise the `create` and `add` commands in a new directory and in a nonempty project. Preserve existing files.
- [ ] Pack the library. Install the actual artifact outside the workspace and check subpath resolution and type inference.
- [ ] Format edited files with `bun fmt`. Run `bun lint` before regeneration and `bun run check` after it.
- [ ] Run builds and measurements serially. Use the [test commands](testing.md). Keep the previous reports separate.
- [ ] Run framework scenarios and inspect representative framework views at 390 and 1024 pixels in light and dark themes.
- [ ] Check disabled controls, keyboard focus, RTL, reduced motion, narrow screens, and unaffected siblings.
- [ ] Record source size, script transfer, render counts, DOM changes, regressions, and missing evidence. Keep the working tree clean.

## Release boundaries

Use local commits for the specification and tested implementation. Do not publish a package or upload a Worker as part of local verification.
Apply the [exclusions](framework.md#exclusions) throughout. Keep runtime code independent of optional tools.
