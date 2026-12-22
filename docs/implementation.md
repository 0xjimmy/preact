# Implement the native Preact application

Follow the [specification](framework.md), [API examples](api.md), and [component rules](design.md).
Keep the current layout. Update this record when the implementation or the checks change.

## Starting point

The checkout at `a81732a` passes `bun run check` with 8 tests. It generates 232 HTML documents.
The single production script contains 945,861 bytes. Run `wc -c packages/docs/dist/assets/*.js` after a build to measure it.
The old site uses Vite and a global location stub in a sequential build. Do not move that stub into the server.

The following measurements come from `bun bench tabs accordion` on that revision.
They are observations for comparison. The test runner's accepted baselines stay separate.

| Fixture   | Source bytes | Renders on first action | DOM changes | Violations |
| --------- | -----------: | ----------------------: | ----------: | ---------: |
| Accordion |       12,317 |                       0 |           1 |          0 |
| Tabs      |       15,450 |                       0 |          10 |          0 |

## 1. Establish the workspace

- [x] Record the build, navigation, and first-action behavior before the change.
- [ ] Use a single Preact 11 runtime and compatible Signals and HTML renderer versions. Resolve type and runtime changes at their callers.
- [ ] Keep the public component import and installer working. Add the framework and starter workspaces.
- [ ] Typecheck server, client, build, and application code. Add compile failures for incorrect params, response types, and island props.
- [ ] Inspect dependency graphs. Reject React, `preact/compat`, duplicate Preact, and server imports in browser code.

## 2. Build the HTTP and rendering API

- [ ] Implement `html` and `page` with native Preact. Preserve Hono's inferred context, headers, status, and response escape path.
- [ ] Handle dynamic metadata, reusable nested layouts, head elements, CSP, and a script-free default.
- [ ] Associate static parameters with the registered handler. Collect them without executing a user request or adding a second router.
- [ ] Exercise groups, middleware, dynamic parameters, redirects, form validation, JSON, files, 404, and errors.
- [ ] Run concurrent requests with different URLs, users, and delays. Check that no data or state crosses requests.
- [ ] Implement ordered streams and progressive slots. Test first-byte delivery, failed sections, abort, and timeout.
- [ ] Test an independently protected fragment in a static shell and ordered output with scripts disabled.

## 3. Build browser entries, a starter, and Cloudflare output

- [ ] Bundle explicit entries with Bun. Resolve hashes, imported styles, split modules, and the production asset map.
- [ ] Bundle the Fetch handler with the same asset map. Keep the Bun listener and filesystem outside the Worker.
- [ ] Serve static assets and runtime routes in development and preview. Keep the inspector and source maps out of public output.
- [ ] Generate routes through Hono. Test dynamic params, fallback, reserved names, traversal, duplicate paths, collisions, and failure cleanup.
- [ ] Add build controls for concurrency, retries, timeouts, include and exclude filters, discovery, and reuse of unchanged output.
- [ ] Report files, sizes, dependencies, and failed paths. Test non-HTML endpoints, localized pages, pagination, feeds, sitemap, and error output.
- [ ] Run a standalone starter with one static page, a live route, a typed JSON API, an interactive component, and a native form.
- [ ] Use `cloudflare.config.ts`, Cloudflare's output utilities, and a supported Node.js process for the optional packaging step.
- [ ] Validate with `cf deploy --prebuilt --dry-run`. Serve the built Worker locally and check static files, a dynamic URL, and a missing URL.
- [ ] Verify a static-only export, a Bun process, a container recipe, and the standard Fetch interface. Keep optional deployment dependencies out of the runtime.

## 4. Implement hydration and navigation

- [ ] Add typed island definitions, JSON checks, stable instance identity, a closed module registry, and deterministic server markup.
- [ ] Test immediate, idle, visible, media, manual, hover, focus, and interaction triggers. Test duplicate activation and cancelled navigation.
- [ ] Compare DOM identity before and after hydration. Preserve focus, edited values, and the first action. Check two instances for duplicate IDs.
- [ ] Test native forms and disclosures without JavaScript. Test full hydration and client-only mounting separately.
- [ ] Add opt-in prefetch, limited concurrency, reduced-data checks, and deduplication. Test pointer, keyboard, touch, and download links.
- [ ] Support explicit enhanced navigation with cancellation, persistent content, scroll, history, focus, reduced motion, and native fallback.

## 5. Implement caching and regeneration

- [ ] Define public HTTP cache directives and private defaults. Verify separate browser and edge lifetimes.
- [ ] Test request-local deduplication and explicit cached data, HTML fragments, and responses.
- [ ] Implement a bounded memory store, a persistent file store, and a shared store interface. Test deployment isolation and atomic writes.
- [ ] Test miss, hit, stale refresh, blocking refresh, error expiry, and concurrent requests with a controlled clock.
- [ ] Exercise path and tag invalidation, purge during a pending write, selected cache warming, and a protected webhook example.
- [ ] Reject unsafe cache keys and variants. Bypass cookies, authorization, drafts, private responses, errors, and partial streams.
- [ ] Map public policy and invalidation to Workers Cache. Keep on-demand generation separate from versioned static files.
- [ ] Check edge hits, background refresh, and purge on a deployed preview when authorized. Local simulation cannot establish CDN behavior.

## 6. Use the framework in the showcase

- [ ] Keep each existing URL and the UI, AI, blocks, Create, Typeset, and registry workflows.
- [ ] Replace Vite-only raw imports, globs, environment reads, CSS, development routes, and inspector builds.
- [ ] Remove the global URL stub. Pass request data to the page and use native Preact hydration.
- [ ] Keep the existing sidebar, article layout, code blocks, installation tabs, and component inspector.
- [ ] Add guides for setup, routing, data, configuration, build, deployment, and rendering. Read example source from the implementing files.
- [ ] Provide independent previews for no-script HTML, SSR, cached output, streaming, a client application, islands, typed search, and prefetch.
- [ ] Show original HTML, request activity, loaded assets, timing, and cache evidence where the browser exposes them.
- [ ] Cover missing data, delayed data, failed fragments, JavaScript disabled, reload, and history. Keep guides usable on a static host.
- [ ] Offer responsive images, local fonts, and resource hints through native HTML. Keep optional image conversion outside the base install.

## 7. Verify distribution and behavior

- [ ] Exercise the `create` and `add` commands in a new directory and in a nonempty project. Preserve existing files.
- [ ] Pack the library. Install the actual artifact outside the workspace and check subpath resolution and type inference.
- [ ] Format edited files with `bun fmt`. Run `bun lint` before regeneration and `bun run check` after it.
- [ ] Run builds and measurements serially. Use the [test commands](testing.md). Keep the previous reports separate.
- [ ] Run all component scenarios and inspect representative views at 390 and 1024 pixels in light and dark themes.
- [ ] Check disabled controls, keyboard focus, RTL, reduced motion, narrow screens, and unaffected siblings.
- [ ] Record source size, script transfer, render counts, DOM changes, regressions, and missing evidence. Keep the working tree clean.

## Release boundaries

Use local commits for the specification and tested implementation. Do not publish a package or upload a Worker as part of local verification.
Apply the [exclusions](framework.md#exclusions) throughout. Keep runtime code independent of optional tools.
