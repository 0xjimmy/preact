# Test a component

Use Bun 1.5 and Chromium. Set `CHROME_PATH` if required. Vite builds the same Preact inspector used in development. The runner uses Bun.WebView with the Chrome backend.

## Source and build checks

- Run `bun test` for installer behavior, source lists, composition, hook limits and the component index. Static route checks run when a site build exists.
- Run `bun lint` for native Bun lint and the same tests. Existing generated copies must match the UI source. Inspect stale copies before rebuilding.
- Run `bun run check` for TypeScript, both builds, lint and all tests. This requires all three sets of generated source lists. Run `bun run clean` to delete the builds and generated lists.
- Use `bun fmt path/to/file.tsx` for edited files. Use `bun fmt --check path/to/file.tsx` to verify formatting. Keep unrelated formatting changes out of a component review.

## Browser checks

Run these at the repository root. With no names, `bun bench` checks every registry entry. Pass registry names to limit the run. Use the `ai-` prefix for AI elements.

- **Mount** checks use the live docs example. The runner records initial renders and DOM changes, inspects accessible names and overflow, then measures a remount with tracing off. Interact manually in the inspector to trace other actions.
- **Interaction** checks also exercise a specific behavior, such as keyboard selection and focus in Tabs. Counts describe the first action. Timing comes from repeated actions with tracing off.
- Compare the same check type across runs. A successful mount does not verify every interaction. Inspect the failure list and the report completion flag.

```sh
bun dev
bun run audit tabs
bun bench tabs
bun bench button ai-terminal sidebar-01
bun bench tabs --compare
bun bench --visual tabs
bun bench --visual
```

Open the [inspector](http://localhost:5173/bench?name=tabs). Choose a fixture, interact, then click a trace row to outline its target. Purple shows renders and green shows DOM changes. Use Remount to reset. Expand Latest benchmark report to see the last run, individual reports and PNGs.

## Browser selection

By default the runner starts an isolated Chromium instance. Use this mode for repeatable timing. To attach to a trusted debugging browser, supply its HTTP endpoint or browser WebSocket. The browser must reach the runner’s loopback server.

```sh
bun bench tabs --cdp http://127.0.0.1:9222
CDP_URL=ws://127.0.0.1:9222/devtools/browser/ID bun bench --visual tabs
```

The CLI option takes priority over CDP_URL. The runner closes its own tab. A failed connection stops the run. Keep debugging endpoints private. Use a dedicated test profile.

## Reports and baselines

- `bench/results/report.json` includes the revision, browser mode, audit mode, completion status and fixture reports. Check completion before interpreting counts. Each completed fixture has JSON and five screenshots. Interaction fixtures add a sixth screenshot for the active state.
- Compare the first action, each affected element and the unchanged siblings. A missing update can mean broken behavior. The separate timing pass disables tracing. Heap delta and CPU, layout and frame times are diagnostic. Repeat on an idle machine.
- Run `bun bench tabs --save` only on an accepted version. Then use `--compare` on the candidate with the same browser, machine, fonts and audit mode. Keep the approved files in `bench/results/baseline`.
- The visual run writes `bench/results/catalog/report.json`, contact sheets and individual PNGs. Named runs use its `selected` folder. Columns show 390 px light and dark, then 1024 px light and dark. Inspect the images. Test overlays, motion, touch and other examples separately.

## Page metrics

```sh
bun bench --page /docs/components/tabs
bun bench --page /docs/components/tabs --cdp http://127.0.0.1:9222
```

The default route is `/docs/components/accordion`. The runner builds the showcase, serves it on loopback and measures one uncached navigation at 1024 × 720 with light mode and normal motion. It waits for fonts and one additional second. The inspector links to [the latest page report](http://localhost:5173/bench/results/page.json). The report is separate from fixture results.

- Paint times, CLS and long tasks cover the observation window. Missing paint entries return null. Resource timings include the document. Transfer bytes reflect the local server.
- CDP reports task, script, layout and style time, JS heap bytes, DOM nodes and event listeners. Unnamed controls fail the run. Use the interaction bench for keyboard and input latency checks.
- Use `--save` on an accepted page and `--compare` on the same route and browser mode. Deltas are current minus saved values. Times and memory vary, so review them over several runs.

## Accessibility

Core checks cover keyboard behavior, focus and unnamed controls in the Chromium accessibility tree. For broader fixture checks, install axe locally.

```sh
bun add --no-save axe-core@4.14.1
bun bench tabs --axe
```

Axe checks the fixture before and after activation and in mobile dark RTL. Check screen readers and contrast manually too.

## Extend coverage

Each registry entry needs a [live preview](../packages/docs/bench/previews.tsx). Component docs, AI docs and blocks register automatically. For a scripted interaction, add the example and hint in [fixtures](../packages/docs/bench/fixtures.tsx). Add action selectors and behavior checks in [the runner](../bench/interactions.ts). Include controlled rejection, writable signals, replacements, reset and cleanup when applicable. Run the [review checklist](design.md#review-checklist).
