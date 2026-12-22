# Component review rules

Use these rules with [porting](porting.md), [visual review](visual-review.md) and the [harness](benchmarking.md). Keep public behavior, keyboard support, focus, labels, RTL, reduced motion, SSR, hydration and copied source working. Run the shared checks again after a helper changes. An improved count cannot excuse a lost feature.

## Choose the owner of each change

1. Let the browser handle interaction when it provides the required behavior. Start with native buttons, inputs, labels, details, summary, dialog, popovers, forms and tables.
2. Use Tailwind, semantic tokens and CSS selectors for visual state. Prefer checked, open, focus-visible, disabled and direction selectors. Use pseudo-elements for decoration. Keep accessible text in HTML. Test entry, exit, reversal and reduced motion.
3. Where a prop supports reactive reads, use a plain value or ReadonlySignal<T>. Bind signals directly to supported DOM properties or text. Read .value in the smallest necessary consumer. Use a writable Signal<T> only for an explicit binding contract. Never cast a read-only input to a writable type. A controlled input requests a change through its callback. Test accepted and rejected changes.
4. Use useSignal for internal reactive state. Derive values with computed or useComputed when a reactive computation is useful. Use ordinary expressions for simple local calculations. Avoid copying props into state, event handlers that duplicate native behavior, and subscriptions that mirror other signals.
5. Use refs for element access and nonreactive storage. Use context only after the [context review](#review-context). Keep the shared object stable where possible. Avoid sending a new value to every consumer on each selection.
6. Avoid useState and useReducer. The audit fails on these calls. If a platform constraint requires an exception, document it with a test and scope the audit exception to that use. Prefer native events over effects. Justify each effect with the external API, dependency and cleanup. Use a signal effect for signal-driven external synchronization. A dialog can require showModal() and focus restoration. Setting open alone changes its behavior.
7. Remove wrappers that only compensate for a layout mistake. Preserve native grouping, accessible names, styling boundaries and useful public composition. Avoid components that only rename markup. Keep reusable behavior in ui and fixtures in showcase. Keep product dependencies unchanged.

## Review context

1. Identify the owner and the exact consumer. Let the browser own native behavior. Use a direct prop when the parent constructs the child. Use a local signal for mutable state that needs reactive readers. A signal alone does not pass a value through the tree.
2. For styling, put state on the owning element. Scope selectors to the intended child. For behavior, check whether one parent handler can cancel the native action. Verify that links, nested controls and siblings still work.
3. For accessibility, put the ARIA attribute on the control that needs it. Check the server HTML and the result after enabling and disabling the control. CSS alone cannot describe or block an action.
4. Keep context when independently composed descendants need shared data across arbitrary nesting. Document the consumers and a case that would fail without context. Avoid a tree walk or a chain of prop adapters merely to remove context.

[Collapsible](../ui/src/components/ui/collapsible.tsx) uses the native first-child summary contract. The disabled parent adds `aria-disabled` to the first trigger for server rendering and styles only its own summary. A single capture handler cancels the summary click for pointer, Enter and Space. A custom trigger must forward its props to the summary. The nested disclosure test checks that an enabled child remains usable.

## Apply the same rules at every level

Start with the smallest useful call site. A normal example should work with native defaults and required content alone. Keep explicit control optional. Review the caller, component, subcomponents and copied imports together.

| Decision | Rule |
| --- | --- |
| Native control | Use a label and input for a checkbox. Use named radios styled as buttons for one form value. Let CSS follow checked, disabled and focus state. |
| Composite control | Use tabs when controls select associated panels and focus can move independently. Share IDs, selection and keyboard behavior. Keep each panel responsible for its own visibility. |
| Higher-level composition | Build Alert Dialog on Dialog. Add alert semantics, cancel focus and dismissal policy. Keep one owner for opening, closing and restoring focus. |
| Subcomponent | Extract it for a reusable interaction, a semantic part with its own props, or a smaller reactive consumer. Use a variant for a visual difference. Keep one-off layout and content inline. |
| Shared logic | Keep a specific rule beside its owner. Share it when multiple callers need the same behavior. Avoid a helper, provider or file that only forwards arguments. Preserve existing public exports. |
| Showcase | Use the public parts and their defaults. Keep fixture data and application decisions in the example. Fix shared defects where the behavior lives. |

## Audit one change from source to example

1. Find the public export and all callers. For Checkbox, run `rg -n 'Checkbox|data-slot=.checkbox' ui/src showcase/src`. Include code samples stored as strings. List shared imports and showcase callers separately in the work map.
2. Write the shortest valid example first. A standalone preference needs only the label and native control. The browser supplies keyboard input, label activation and form reset.

   ```tsx
   <Label><Checkbox name="terms" defaultChecked /> Accept terms</Label>
   ```

3. Add a binding only if another consumer needs the value. With `const accepted = useSignal(false)`, use `<Checkbox checked={accepted} />`. Remove `onCheckedChange={next => accepted.value = next}` because the control already writes the signal. Keep callbacks for separate actions or controlled decisions.
4. Inspect the implementation and every file copied with it. A component that calls a props adapter and returns another wrapper still requires the reader to trace three layers. Put the input and event in the component. Use CSS for its check mark. Keep the typed native props so labels, form attributes and event handlers work. Share only behavior with a separate purpose, such as distinguishing writable signals from computed inputs.
5. Trace one action. Clicking the label should update the input's checked property. A sibling or parent render needs an explanation. For a composite, identify the trigger, the affected panel and any required focus movement. Compare DOM records, render locations, source bytes, changed lines and shared CSS. Count removed and added helpers.
6. Update all affected previews and displayed code in the same change. Run `bun run lint` to identify stale output, then `bun run check` and `bun run bench checkbox --compare` for this example. Review the landing page, catalog and detail page. Record exceptions and untested cases. Keep the accepted baseline intact.

## Signal lifetime

| Lifetime | Implementation | Test |
| --- | --- | --- |
| Local writable state | Use `useSignal(initial)` only when the browser cannot own the interaction. | Mount two instances and verify independence. |
| Shared application state | Export a module-level `signal` or `computed` for intentionally shared state such as [theme](../ui/src/components/theme.tsx). Keep per-user SSR state request-scoped. | Check all consumers and isolation between requests. |
| Local derived state with stable reactive inputs | Prefer `useComputed`. Bind its result directly to a DOM prop or child where supported. | Update each source signal and verify the output. |
| Local derived state that depends on replaceable inputs | Use an ordinary expression for a plain render value. For a persistent DOM binding, use `useMemo` with every plain input and signal identity in its dependency list and create the `computed` inside it. | Rerender the same instance with a different plain prop and a different signal object. Then update the replacement signal. |

Moving a `computed()` call from JSX to a local variable still allocates it during every render. In the installed Signals version, `useComputed` keeps its identity and refreshes its callback. A changed plain prop alone can leave its cached result unchanged. Avoid adding a synchronization effect to compensate. Test the actual renderer before applying this pattern elsewhere.

## Direct signals

- Pass a signal through intermediate components unchanged. Bind it directly to text or a supported DOM property. Use a derived binding for an attribute that depends on selection. Read the value during a render only when the rendered structure depends on it.
- Write to an explicitly writable signal in the event that owns the change. Avoid introducing generic read, write, setter or controlled-state helpers for a single assignment. Keep both read-only and writable modes covered when an existing API supports both.
- Use one source of truth. Group related writes with `batch` when observers must see one consistent result. One selection that drives several computed attributes is still one write. Do not batch it just because several elements change.
- Test both directions of an external binding. A callback can reject a change. A computed value is read-only. Check changing the prop, disabled behavior and form reset where applicable.

For example, a form action that resets two independently owned settings can update both inline.

```tsx
<Button type="button" onClick={() => batch(() => {
  email.value = false;
  notifications.value = false;
})}>
  Clear preferences
</Button>
```

## Worked example — Tabs

Use [Tabs](../ui/src/components/ui/tabs.tsx) and its [fixture](../showcase/bench/fixtures.tsx) to check the boundary between CSS and behavior.

- Click Billing. Account and Billing update selection, focus order and panel visibility. Security stays unchanged. CSS handles the indicator, colors and transitions. The existing data-state attribute supports styles supplied by callers.
- With manual activation, an arrow key changes focus alone. Enter or Space selects the focused item. Check RTL, vertical navigation, disabled items and automatic activation separately.
- The shared context exposes the selection and a change request. Trigger and panel bindings are cached by selection source and item value. Each part binds derived attributes directly. The three-tab example needs no component render on selection. Measure mount cost too. Direct bindings allocate subscriptions.
- Compare the initial, selected and mobile dark RTL screenshots with the approved local version. Check the live reference separately. A match to the local version can preserve an existing defect.

## Review one change

- Record the source and showcase dependencies separately in the [work map](work-map.md). Capture a baseline before editing.
- State which action should update which elements. Include a sibling that must remain unchanged. Add keyboard, disabled, focus, controlled and cleanup cases as applicable.
- Make one change. Compare the trace, source audit and clean timing runs. Inspect the actual component at desktop and mobile sizes in both themes. Check installation and prerendering with the repository checks.
- Explain every new render or mutation. A provider update can be necessary. A focus change can happen without a mutation. A lower count can indicate a broken control. Check the final state first.
- Keep the change if behavior and accessibility pass and it improves a measured cost or removes unnecessary complexity. Reject line compression, hidden wrappers and changes that only improve the benchmark. Record unresolved tradeoffs and any untested cases.
