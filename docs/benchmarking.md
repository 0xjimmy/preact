# Component inspector and benchmarks

See the [first five component results](component-pilot.md) and [review rules](component-rules.md).

Use Bun, Node 22.19+ or 24, and a local Chromium executable. Set CHROME_PATH if it is outside /usr/bin/chromium. Install the workspace dependencies with bun install --frozen-lockfile. The browser runner uses Playwright Core. No browser download is required on this host.

Run from the repository root.

```sh
bun run dev
# Open http://localhost:5173/bench.html?name=tabs
bun run audit
bun run audit dialog
bun run audit --json
bun run bench --save
bun run bench tabs --compare
bun run quality
bun run lighthouse /docs/components/accordion
bun run check
```

The inspector runs in its own Vite entry. It is excluded from the docs and copied source. Select a fixture, interact and click a trace row to outline a visible element. Purple identifies component renders. Green identifies DOM updates. Expand Previous interactions to compare events. Remount resets local state. The dialog traps focus until closed, so read the opening trace in history after closing.

The supported names are accordion, alert, checkbox, collapsible, toggle, switch, tabs, alert-dialog, slider, radio-group, toggle-group, avatar, progress and copy-button. Omit names to run all fixtures. Add a factory and hint to showcase/bench/fixtures.tsx and an interaction pair and assertions to bench/run.ts for each new case. Keep the fixture small. Use data-case for sibling identity. Test state before interpreting counts.

## Read the reports

- The source audit scans all ui/src TypeScript modules. It reports source lines, bytes, imports, JSX native tags, divs, handlers and call locations. Use --json for the full inventory. Counts are syntax heuristics. A div can be valid. Aliased helpers and indirect calls need review.
- Each run writes bench/results/NAME.json. The --save option also replaces the local baseline for selected names. The --compare option checks the baseline on the same recorded browser, CPU model and OS. It fails on increased counts, new render or update locations, changed scenarios, failed assertions or axe violations. Review intentional path changes before resetting a baseline. Results stay local. The revision is the checkout HEAD, so record uncommitted changes separately.
- counts describes the first activation. nodes counts mounted fixture descendants including hidden elements, icons and test controls, excluding the article wrapper. files and sourceBytes describe the CLI source closure, including type imports. They do not measure delivered JS.
- mount and traces list render calls and DOM records per action. The inspector chains Preact 10's internal __r and diffed hooks. It excludes Fragment and context providers. Recheck these private hooks on upgrade. A render points to its first DOM node. Its elapsed time includes descendant work and instrumentation. Do not sum it. DOM records include attribute, text and child list mutations plus sampled input.checked and range input.value changes. Repeated writes may show the same final value. Focus, paints, other properties and detached or external portals need separate checks.
- The runner tests with reduced motion, scans the initial and active states in desktop light mode, then scans the active state at 390px in dark RTL. axe runs inside the stage. A deliberately unnamed test button verifies detection before the first scan. Full-page Lighthouse writes bench/results/lighthouse.report.html and .json. Inspect page failures separately. Neither scan replaces keyboard, screen reader or visual review.
- A separate page disables render hooks and DOM observation. It blocks external fonts and uses the local benchmark build. It warms up with 10 synthetic clicks and records 40 alternating actions. sync measures click dispatch through one microtask. frame measures time to the next animation frame. Neither measures input-to-paint. CDP task, script, style and layout times are page averages per action in milliseconds. These overlap. Mount samples cover 1, 10 and 100 instances. Heap delta measures page JS heap after forced collection before and after 50 remounts. It is noisy and cannot prove a leak. Motion samples cover two 500 ms windows at normal motion. Gaps over 25 ms are diagnostic.
- Run comparisons serially on an idle machine. Repeat timing runs and compare medians against baseline variation. Only deterministic checks block the comparison. The runner does not score visual parity, assistive technology, hydration, cross-browser behavior or memory leaks.

## File checks and visual comparisons

Run `bun run audit tabs` for a focused listing. The audit checks all modules even when the listing is filtered. The [pilot file limits](../scripts/component-limits.json) apply to Accordion, Alert, Alert Dialog, Checkbox, Collapsible, Switch, Toggle and Tabs. Checkbox and Switch must each contain a single native input. The audit restricts their local imports to class merging and the writable signal check. Each entry sets upper limits for native JSX tags, explicit event handlers and tracked calls. Missing call limits default to zero except for context reads and batching. The audit also rejects useState and useReducer throughout ui/src. The repository check includes this audit. Counts cannot establish whether an element has a purpose.

For a new Tabs experiment, run `bun run bench tabs --save` on the accepted version. After editing, run `bun run bench tabs --compare`. Keep the same browser, machine and fonts. Compare the PNG files under bench/results/baseline and bench/results. Three stage images per fixture cover desktop light before and after selection, then mobile dark RTL. The comparison checks exact PNG hashes. It also runs the behavior assertions and requires zero component renders for the first selection. The Tabs controlled cases run separately from the timing sample. They test plain props, read-only signals, writable signals and replacement inputs on the same mounted tree. Check motion, clipping outside the stage and full-page composition separately.

Run `bun run check` and `bun run quality` for the full source and fixture checks. Before accepting a shared change, identify affected consumers and run their scenarios. For components without fixtures, record manual evidence and add a scenario before claiming a measured improvement.

The input, toggle and disclosure cases also test plain controlled rejection, writable updates and external read-only changes. Checkbox and Switch exercise native form reset. The dialog test checks actual modal state after each synthetic action and allows two frames for native synchronization. Compare modal timings only when both reports use this protocol. The other timing cases use one frame.


Run `bun run bench collapsible --compare` to test disabled activation, nested disclosures and re-enabling. A disabled action must produce no DOM changes. The source audit rejects context creation and reads in Collapsible.

Run `bun run bench slider radio-group toggle-group --compare` for the [second group](component-review.md#second-group). Slider uses a keyboard action for the trace and alternating range steps with input events for the timing sample. RangeSlider has a separate behavior check in the Slider case. The group fixtures select Billing from Account. The disabled Security control must stay unchanged.

Run `bun run bench avatar progress copy-button --compare` for the [third group](component-review.md#third-group). Avatar alternates valid and invalid image data. Progress checks a replacement signal, a new maximum and a null value. Copy Button alternates successful and denied writes to a mock clipboard. It checks cancellation, icon-only naming and status reset. The manual inspector uses the real clipboard when you click Copy.

## Source agreement

Run `bun run lint` before a build. It checks the workspace import and compares every existing registry directory with `ui/src`. It reports missing or extra entries, the wrong first file, missing dependencies and changed source text. It also rejects private source imports in showcase code except raw source examples, and simple callbacks that repeat a bound signal write on known controls.

Run `bun run check` to regenerate and require `showcase/public/r`, `showcase/dist/r` and `dist/cli/r`. Run `bun scripts/registry.ts --verify` to require all three without rebuilding. These checks cover the files offered for copying. Review example strings, runtime behavior and user projects with existing copies separately.
