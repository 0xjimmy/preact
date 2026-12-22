# Component approval queue

Compare each candidate to the setup commit `d99d4fd`. Run `bun run dev` to use the links. Only the user marks a component approved. The source and benchmark checks are separate from approval.

## First group

- [ ] [Checkbox](http://localhost:5173/bench.html?name=checkbox) · [Examples](http://localhost:5173/docs/components/checkbox) · [Source](../ui/src/components/ui/checkbox.tsx). Click the label and press Space. Check disabled and invalid examples. Native input state replaces the internal signal. The input draws the check mark with CSS. The wrapper and icon elements are gone.
- [ ] [Switch](http://localhost:5173/bench.html?name=switch) · [Examples](http://localhost:5173/docs/components/switch) · [Source](../ui/src/components/ui/switch.tsx). Check the thumb, keyboard focus, form reset and RTL. The signal binds to the input. The browser owns the unbound state.
- [ ] [Toggle](http://localhost:5173/bench.html?name=toggle) · [Examples](http://localhost:5173/docs/components/toggle) · [Source](../ui/src/components/ui/toggle.tsx). Press Space twice. Check the pressed style and focus. CSS follows aria-pressed. The cached binding keeps data-state current when callers replace the signal.
- [ ] [Collapsible](http://localhost:5173/bench.html?name=collapsible) · [Examples](http://localhost:5173/docs/components/collapsible) · [Source](../ui/src/components/ui/collapsible.tsx). Check entry, exit, keyboard and rapid reversal. Native details owns disclosure. Context carries only the disabled flag.
- [ ] [Dialog](http://localhost:5173/docs/components/dialog) · [Source](../ui/src/components/ui/dialog.tsx). Check backdrop dismissal, Escape, focus return and rapid reopening. Native synchronization moved to the content. Signal updates are applied on the next animation frame. The benchmark below exercises this implementation through Alert Dialog.
- [ ] [Alert Dialog](http://localhost:5173/bench.html?name=alert-dialog) · [Examples](http://localhost:5173/docs/components/alert-dialog) · [Source](../ui/src/components/ui/alert-dialog.tsx). Check Cancel focus and backdrop protection. The wrapper is unchanged.

## Measurements

| Fixture | First action renders | DOM records | Nodes | Copied files | Source bytes | Main file lines added / removed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Checkbox | 4 → 0 | 1 → 1 | 5 → 2 | 6 → 3 | 12,971 → 9,317 | +14 / −12 |
| Switch | 1 → 0 | 2 → 2 | 1 → 1 | 4 → 3 | 11,931 → 10,289 | +14 / −13 |
| Toggle | 1 → 0 | 2 → 2 | 1 → 1 | 5 → 4 | 14,678 → 13,236 | +14 / −9 |
| Collapsible | 2 → 0 | 2 → 1 | 3 → 3 | 4 → 3 | 12,703 → 11,062 | +34 / −26 |
| Alert Dialog via Dialog | 8 → 0 | 2 → 2 | 6 → 6 | 7 → 7 | 21,270 → 21,402 | +32 / −29 |
| Tabs | 0 → 0 | 10 → 10 | 8 → 8 | 2 → 3 | 15,181 → 15,450 | +3 / −3 |

The main file for Alert Dialog is Dialog. Copied bytes include local imports and exclude shared theme setup. The UI changes add 144 lines and remove 123, including 16 lines of shared styles, the new six-line [writable signal check](../ui/src/lib/writable-signal.ts) and removal of the 21-line choice wrapper. Tabs now imports the shared check. These results measure render and source changes. They do not establish a CPU or memory improvement.

The direct Checkbox action updates only the input’s checked property under the label. The initial screenshot matches. The checked CSS mask differs from the old SVG by one RGB level at six desktop pixels and 14 mobile dark RTL pixels. The strict comparison fails. Keep the original baseline for review. Behavior and axe checks passed. The other seven fixtures passed comparison.

The landing page uses the native controls. The catalog and example pages use the public components and omit duplicate writes. Existing projects that copied the old theme need the new choice styles in [globals.css](../ui/src/styles/globals.css). Recheck Radio Group and Questionnaire with those styles.

Use the [component rules](component-rules.md) and [benchmark guide](benchmarking.md). The fixtures do not cover every composition, upstream layout or browser engine.
