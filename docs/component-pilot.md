# Pilot review at 705b4e7

The library source was unchanged. Chromium 159 on Linux ran each fixture twice. The traces matched. An intentionally stricter Switch baseline failed on the extra render. An unnamed button inserted for calibration triggered the expected axe rule. Follow the [benchmark guide](benchmarking.md) to repeat these checks.

| First activation | Element count | Renders | DOM updates | Mean task ms per action |
|---|---:|---:|---:|---:|
| Accordion | 16 | 0 | 1 | 1.98 |
| Alert | 4 | 0 | 1 | 1.19 |
| Switch | 1 | 1 | 2 | 2.22 |
| Tabs | 8 | 8 | 10 | 2.95 |
| Alert Dialog | 6 | 8 | 2 | 3.08 |

Timing values come from the first 40-action sample only. Chromium task time includes browser work. Compare the same scenario before and after a change. Do not rank unrelated components by task time. The Alert fixture includes a test button.

## Patterns to retain

**[Accordion](../ui/src/components/ui/accordion.tsx)** uses details and summary. The first click adds open to Account. Keyboard activation of Billing removes open on Account and adds it to Billing. Disabled Security changes nothing. Neither selection needs a component render. Preserve the native group behavior. Context passes initial options and disabled state. There is no evidence from these interactions that removing context would improve them.

**[Alert](../showcase/bench/fixtures.tsx)** receives signal text as a child. Updating the message changes one text node inside AlertDescription. Keep that binding. Reading the signal in an enclosing component can subscribe the enclosing component to every text change.

**[Switch](../ui/src/components/ui/switch.tsx)** uses one native input with a CSS thumb. The checked property and aria-checked attribute change together. One Switch render is local. Test controlled changes and form reset before trying to remove this render. The shared [write helper](../ui/src/lib/reactive.ts) casts a read-only signal to writable. Separate value reads from explicit writes and test a computed prop with a callback before changing the public contract.

## Candidates for a narrower update

**[Tabs](../ui/src/components/ui/tabs.tsx)** renders the root, list, three triggers and three panels. Account and Billing each update three trigger attributes and two panel attributes. Security receives no DOM change. The selected value is read in useControllable and placed in a new context object. Try a stable context with per-item derived active flags. A shared raw signal read by every item can still rerender every item. Keep focus navigation, hidden panels, tabindex and ARIA relationships. Check the diff on Security and TabsList first.

**[Alert Dialog](../ui/src/components/ui/dialog.tsx)** uses Dialog internally. Opening updates aria-expanded on the trigger and open on the dialog. Focus moves to Cancel. Escape reverses the attributes and restores focus. The title and description also render because they consume the changing context for stable IDs. Keep IDs, refs and actions stable and limit open subscriptions to consumers that need them. Preserve native modal synchronization and test focus before simplifying effects.

## Full-page failures

The five isolated fixtures passed the scoped axe scans. The mobile Accordion docs page scored 88 performance, 91 accessibility, 100 best practices and 100 SEO in one Lighthouse run. Largest contentful paint was 3.1 seconds and total blocking time was 250 ms. Lighthouse estimated 155 KiB of unused JavaScript. Profile the route bundle before attributing this cost to Accordion.

- [Package manager](../ui/src/components/ui/docs-controls.tsx) places a copy button and live status inside a tablist. Keep the copy control beside the tablist in the same visual row.
- [Code Block](../ui/src/components/ui/code-block.tsx) uses light syntax colors on a light background. Three sampled contrast ratios were 1.62, 1.80 and 2.78 against a target of 4.5. Use theme-aware text colors and retest both modes.
- [Mobile navigation](../showcase/src/site/header.tsx) shows Menu and overrides its accessible name with Open navigation. Keep Menu in the accessible name.
