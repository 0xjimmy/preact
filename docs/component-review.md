# Component approval queue

Compare each candidate to the setup commit `d99d4fd`. Run `bun run dev` to use the links. Only the user marks a component approved. The source and benchmark checks are separate from approval.

## First group

- [x] [Checkbox](http://localhost:5173/bench.html?name=checkbox) · [Examples](http://localhost:5173/docs/components/checkbox) · [Source](../ui/src/components/ui/checkbox.tsx). Click the label and press Space. Check disabled and invalid examples. Native input state replaces the internal signal. The input draws the check mark with CSS. The wrapper and icon elements are gone.
- [x] [Switch](http://localhost:5173/bench.html?name=switch) · [Examples](http://localhost:5173/docs/components/switch) · [Source](../ui/src/components/ui/switch.tsx). Check the thumb, keyboard focus, form reset and RTL. The signal binds to the input. The browser owns the unbound state.
- [ ] [Toggle](http://localhost:5173/bench.html?name=toggle) · [Examples](http://localhost:5173/docs/components/toggle) · [Source](../ui/src/components/ui/toggle.tsx). Press Space twice. Check the pressed style and focus. CSS follows aria-pressed. The cached binding keeps data-state current when callers replace the signal.
- [ ] [Collapsible](http://localhost:5173/bench.html?name=collapsible) · [Examples](http://localhost:5173/docs/components/collapsible) · [Source](../ui/src/components/ui/collapsible.tsx). Check entry, exit, keyboard and rapid reversal. Native details owns disclosure. The parent handles disabled activation without context. Check that custom triggers forward aria-disabled.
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

## Collapsible follow-up

Against `1c8b798`, the component drops four lines and adds 38 source bytes. Its three copied files total 11,100 bytes. First activation still causes zero renders and one open attribute change. The disabled trigger receives its accessible state from the parent. The trigger must be the first child and must forward props. The Trace wrapper passes this check in server HTML.

## Second group

Compare with `1c8b798`. Use `bun run bench slider radio-group toggle-group --compare` with the local baseline. The three implementation files add 97 lines and remove 69. All three copy fewer dependencies. Each control retains the same node count and first-action DOM updates.

| Fixture | First action renders | DOM records | Copied files | Source bytes | Main file lines added / removed |
| --- | ---: | ---: | ---: | ---: | ---: |
| Slider | 1 → 0 | 1 → 1 | 5 → 3 | 15,407 → 13,964 | +33 / −20 |
| Radio Group | 4 → 0 | 2 → 2 | 5 → 3 | 12,427 → 10,949 | +36 / −32 |
| Toggle Group | 7 → 0 | 4 → 4 | 6 → 5 | 19,214 → 18,244 | +28 / −17 |

- [ ] [Slider](http://localhost:5173/bench.html?name=slider) · [Examples](http://localhost:5173/docs/components/slider) · [Source](../ui/src/components/ui/slider.tsx). ArrowRight changes only the native value from 25 to 26. Check the volume, progress and portfolio examples. The first two bind text directly. The portfolio callback clears the saved status.
  - [ ] RangeSlider shares the Slider source file. The behavior check covers clamping, ARIA bounds and fill. Check dragging, track clicks and RTL manually. The table measures the single thumb only.
- [ ] [Radio Group](http://localhost:5173/bench.html?name=radio-group) · [Examples](http://localhost:5173/docs/components/radio-group) · [Source](../ui/src/components/ui/radio-group.tsx). Only the Account and Billing inputs change their checked properties. The catalog and layout examples use native defaults. Check keyboard navigation and label activation.
- [ ] [Toggle Group](http://localhost:5173/bench.html?name=toggle-group) · [Examples](http://localhost:5173/docs/components/toggle-group) · [Source](../ui/src/components/ui/toggle-group.tsx). The two affected buttons update aria-pressed and data-state. The catalog uses a default selection. Check multiple selections, deselection and RTL focus movement. A writable signal now receives changes directly. Use a computed value or plain value when the parent must approve a change.

The three comparisons passed the original screenshot, DOM location and axe checks. Additional behavior tests cover native defaults, controlled rejection, writable values and replacement signals. The extra source lines handle controlled inputs and persistent DOM bindings. These measurements do not establish a CPU or memory improvement.

## Third group

Compare with `5ab4387`. The three component files add 39 lines and remove 35. All nine screenshots match. The behavior checks passed and axe found no violations. The strict comparison still flags the two changes in update locations below. The original baseline remains in place.

| Fixture | First action renders | DOM records | Copied files | Source bytes | Main file lines added / removed |
| --- | ---: | ---: | ---: | ---: | ---: |
| Avatar | 2 → 0 | 3 → 2 | 2 → 2 | 9,871 → 9,475 | +17 / −25 |
| Progress | 1 → 0 | 2 → 2 | 4 → 2 | 10,928 → 9,576 | +13 / −5 |
| Copy Button | 4 → 3 | 5 → 5 | 6 → 6 | 15,366 → 15,602 | +9 / −5 |

- [ ] [Avatar](http://localhost:5173/bench.html?name=avatar) · [Examples](http://localhost:5173/docs/components/avatar) · [Source](../ui/src/components/ui/avatar.tsx). Change the image twice. The fixture changes src. The image now sets or clears data-loaded instead of changing classes on both parts. CSS handles the fallback. Keep the image and fallback as direct children. The examples use local images. Check lazy loading and groups separately.
- [ ] [Progress](http://localhost:5173/bench.html?name=progress) · [Examples](http://localhost:5173/docs/components/progress) · [Source](../ui/src/components/ui/progress.tsx). Only aria-valuenow and the fill transform change. The drawer passes the goal signal through and derives the two button limits. Test the drawer at each limit.
- [ ] [Copy Button](http://localhost:5173/bench.html?name=copy-button) · [Examples](http://localhost:5173/docs/components/copy-button) · [Source](../ui/src/components/ui/copy-button.tsx). A Signals child named ReactiveTextNode now renders the icon with Check and Icon. CopyButton and Button do not render again. The visible text supplies the accessible name. This fixes two axe findings. The timer effect clears the status and cancels the timer on unmount. Review the Typeset label and copy the selected install command after changing package managers.

The automated clipboard test uses a mock. It cannot verify operating system permissions or the clipboard contents of an actual user session. Render counts alone cannot establish a CPU or memory improvement.
