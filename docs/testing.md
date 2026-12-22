# Test the framework and components

## Framework

For Lighthouse, run `bun run build` and `bun run preview`. Use a clean browser profile with extensions disabled.
Select mobile navigation, clear storage and repeat three times. Record the median score, paint time, total blocking time and layout shift.
Check the long tasks and network URLs. Separate extension work from page code before changing the app.

Run `bun run check` for types, both applications, package staging, lint and tests against production output.
Run `bun run test:framework` for the isolated Chromium checks. Set `CHROME_PATH` to the Chromium executable if necessary.
The [framework runner](../bench/framework.ts) checks native forms with scripts disabled, streaming and deferred HTML,
activation modes, DOM identity, text changes, resource prefetch, history, typed search and client mounting.
The counter test clicks twice after parsing and before the module runs. A third click after activation must produce 3 and keep focus.
It checks hover duration, touch prefetch, download links, mobile navigation, search, the request log, live signals, source files, route options and panel controls.
The cold load checks count HTTP requests in all frames with the browser cache disabled. They cover ten pages at 1024 × 720.
The runner records paths, types, script counts and hydration time in `bench/results/framework/requests.json` after fonts load and one more second passes.
Each docs page must hydrate its root once. Test the first tab click, an early Ctrl+K and focus return after closing a dialog.
Tabs and Installation each have a budget of five requests for HTML, CSS, one section script and two fonts.
Gallery, Create and Typeset also have a five-request limit. At 390 pixels, use one initial script for Home, Gallery and Create.
Check that a click activates the home island once, preserves the typed value and shows the notification.
Filter the gallery to Checkbox, restart the example, then try Tabs. These actions must reuse one deferred module.
Blocks can use ten requests for the page and its first frame. Scroll to a later block. Check its height, the first frame and focus after closing Install.
In Create, check keyboard focus, scroll to the last column, close Get Code, then choose a component with Ctrl+P.
Each guide adds one initial preview. Count its documents, scripts and styles too. See the [request limits](implementation.md#transfer-and-caching).
Check that opening a request row sends no traffic. The log must omit query values and unrelated assets.
Check that scrolling to a later preview mounts its controls and frame once without changing the reserved height. Verify the public and protected fragment requests and the embedded search form.
Check a new cache key and a second read. The local page must keep its timestamp on a hit. With a cookie or disabled browser cache, check the bypass message.
The data example must keep its public clock while the HTML clock advances. The [cache tests](../tests/cache.test.ts) use a controlled clock to check the 10 and 25 second boundaries.
It saves the counter results and light and dark captures under `bench/results/framework`. Check the guides and a component page at 390, 1024, 1280 and 2000 pixels.
Verify that dragging or hiding the panel keeps the current document, counter and form input. Check the divider and file controls with the keyboard.
Check both axes of the panel transition. With reduced motion enabled the change must take effect immediately.

The [section checks](../bench/sections.ts) visit the landing page, section roots, guides and detail pages in both themes at 390 and 1024 pixels. They check the selected section, mobile menu, chart keyboard input and RTL layout.
The [catalog checks](../tests/catalog.test.ts) verify that each Docs, Framework and Components page has the same sidebar links as its section root. They also check links and guide anchors. The [production tests](../tests/framework.test.ts) check bookmark redirects and query strings.

The [theme test](../bench/theme.ts) blocks CSS and browser modules during the first load. It checks the root color scheme as the body appears and the computed background before CSS loads.
It then tests a click before scheduled hydration, the saved choice, system changes, blocked storage, cross-tab updates, navigation and reload. The production tests also check the order of tags in every docs document.

For static hosting, run `bun run build:static` and then `bun bench/framework.ts`. The runner uses the output manifest to choose the static checks. It verifies that unavailable controls are absent, Source and Config are available, and the starter counter works. Run `bun run build` to restore the hybrid output.
Run the commands serially. The [release checks](implementation.md) distinguish local cache behavior from edge behavior.

## Component inspector

Use Bun 1.5 and Chromium. Set `CHROME_PATH` if required. Bun builds the Preact inspector in a temporary directory. The bundle keeps component names for render traces. The runner uses Bun.WebView with the Chrome backend.

## Source and build checks

- Run `bun test` for installer behavior, source lists, composition, hook limits and the component index. Static route checks run when a site build exists.
- Run `bun lint` for native Bun lint and the same tests. Existing generated copies must match the UI source. Inspect stale copies before rebuilding.
- Run `bun run check` for TypeScript, both builds, lint and all tests. This regenerates the source lists for the site and both packages. Run `bun run clean` to delete the builds and generated lists.
- Use `bun fmt path/to/file.tsx` for edited files. Use `bun fmt --check path/to/file.tsx` to verify formatting. Keep unrelated formatting changes out of a component review.

## Browser checks

Run these at the repository root. With no names, `bun bench` checks every registry entry. Pass registry names to limit the run. Use the `ai-` prefix for AI elements.

- **Interaction** tests exercise controls and assert outcomes such as keyboard activation, validation, selection, filtering, disclosure state or focus. Each test covers a specific path.
- **Presentation** tests exercise static examples by selecting expected text, changing the color scheme or narrowing the parent. They have no activation requirement.
- The runner records the first action and its DOM changes. A second pass disables tracing. Timing for a docs example covers the entire script, including assertions. Dedicated fixtures measure repeated actions. Compare only matching scenarios and browser modes.
- Previous mount-only baselines are incompatible. Save new baselines only after approval. Check the failure list and completion flag before using results.

```sh
bun dev
bun run audit tabs
bun bench tabs
bun bench button ai-terminal sidebar-01
bun bench tabs --compare
bun bench --visual tabs
bun bench --visual
```

Open the [inspector](http://localhost:5173/bench?name=tabs). Reload after a fixture edit to get the latest module and stylesheet. Choose a fixture, interact, then click a trace row to outline its target. Purple shows renders and green shows DOM changes. Use Remount to reset. Expand Latest benchmark report to see the last run, individual reports and PNGs.

The development server supplies the inspector and local reports under `/bench`. The interaction runner uses its own isolated copy. The page and catalog checks use `packages/docs/dist/public`, which excludes the inspector and reports.

## Browser selection

By default the runner starts an isolated Chromium instance. Use this mode for repeatable timing. To attach to a trusted debugging browser, supply its HTTP endpoint or browser WebSocket. The browser must reach the runner’s loopback server.

```sh
bun bench tabs --cdp http://127.0.0.1:9222
CDP_URL=ws://127.0.0.1:9222/devtools/browser/ID bun bench --visual tabs
```

The CLI option takes priority over CDP_URL. The runner closes its own tab. A failed connection stops the run. Keep debugging endpoints private. Use a dedicated test profile.

## Reports and baselines

- `bench/results/report.json` includes the revision, browser mode, audit mode, completion status and fixture reports. Check completion before interpreting counts. Each completed scenario has JSON and six screenshots, including the initial and post-action states.
- Compare the first action, each affected element and the unchanged siblings. A missing update can mean broken behavior. The separate timing pass disables tracing. Heap delta and CPU, layout and frame times are diagnostic. Repeat on an idle machine.
- Run `bun bench tabs --save` only on an accepted version. Then use `--compare` on the candidate with the same browser, machine, fonts and audit mode. Keep the approved files in `bench/results/baseline`.
- The visual run writes `bench/results/catalog/report.json`, contact sheets and individual PNGs. Named runs use its `selected` folder. Columns show 390 px light and dark, then 1024 px light and dark. Inspect the images. Test overlays, motion, touch and other examples separately.

## Page metrics

```sh
bun bench --page /components/tabs
bun bench --page /components/tabs --cdp http://127.0.0.1:9222
```

The default route is `/components/accordion`. The runner builds the showcase, serves it with the Bun production preview and measures one uncached navigation at 1024 × 720 with light mode and normal motion. It waits for fonts and one additional second. The inspector links to [the latest page report](http://localhost:5173/bench/results/page.json). The report is separate from fixture results.

- Paint times, CLS and long tasks cover the observation window. Missing paint entries return null. Resource timings include the document. Transfer bytes include compression when the browser accepts gzip. Compare only runs with the same encoding. The script totals cover requests for `.js` and `.mjs` files in the top document. They exclude inline code and resources inside frames.
- CDP reports task, script, layout and style time, JS heap bytes, DOM nodes and event listeners. Unnamed controls fail the run. Use the interaction bench for keyboard and input latency checks.
- `hydrationMs` measures elapsed time from the call to build the docs view until Preact returns from `hydrate`. It excludes module loading, later effects and child frames. Pages without this measurement report `null`.
  Read it with `performance.getEntriesByName("docs:hydrate", "measure")` in the page. Compare it with total task time when the way the page starts changes. The metrics overlap.
- Use `--save` on an accepted page and `--compare` on the same route and browser mode. Deltas are current minus saved values. Times and memory vary, so review them over several runs.

## Accessibility

Core checks cover keyboard behavior, focus and unnamed controls in the Chromium accessibility tree. For broader fixture checks, install axe locally.

```sh
bun add --no-save axe-core@4.14.1
bun bench tabs --axe
```

Axe checks the fixture before and after activation and in mobile dark RTL. Check screen readers and contrast manually too.

## Extend coverage

Give each registry entry a [live preview](../packages/docs/bench/previews.tsx) and exactly one test path. `bun test` checks the assignment.

1. For a docs example, assign the registry name to an [action](../packages/docs/bench/actions.ts). Implement new actions in [scenarios](../bench/scenarios.ts). Assert the expected outcome. Keep the test local and repeatable.
2. For a dedicated repeated-action benchmark, add a [fixture and hint](../packages/docs/bench/fixtures.tsx), then add selectors and assertions in [the runner](../bench/interactions.ts). Include controlled rejection, writable signals, replacements, reset and cleanup when applicable.

Run the [review checklist](design.md#review-checklist).
