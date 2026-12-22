# Component review rules

Use these rules with [porting](porting.md), [visual review](visual-review.md) and the [harness](benchmarking.md). Keep public behavior, keyboard support, focus, labels, RTL, reduced motion, SSR, hydration and copied source working. Run the shared checks again after a helper changes. An improved count cannot excuse a lost feature.

## Choose the owner of each change

1. Let the browser handle interaction when it provides the required behavior. Start with native buttons, inputs, labels, details, summary, dialog, popovers, forms and tables.
2. Use Tailwind, semantic tokens and CSS selectors for visual state. Prefer checked, open, focus-visible, disabled and direction selectors. Use pseudo-elements for decoration. Keep accessible text in HTML. Test entry, exit, reversal and reduced motion.
3. Where a prop supports reactive reads, use a plain value or ReadonlySignal<T>. Bind signals directly to supported DOM properties or text. Read .value in the smallest necessary consumer. Use a writable Signal<T> only for an explicit binding contract. Never cast a read-only input to a writable type. A controlled input requests a change through its callback. Test accepted and rejected changes.
4. Use useSignal for internal reactive state. Derive values with computed or useComputed when a reactive computation is useful. Use ordinary expressions for simple local calculations. Avoid copying props into state, event handlers that duplicate native behavior, and subscriptions that mirror other signals.
5. Use refs for element access and nonreactive storage. Use context when compound parts need coordination across nesting. Keep the shared object stable where possible. Avoid sending a new value to every consumer on each selection.
6. Avoid useState and useReducer. The audit fails on these calls. If a platform constraint requires an exception, document it with a test and scope the audit exception to that use. Prefer native events over effects. Justify each effect with the external API, dependency and cleanup. Use a signal effect for signal-driven external synchronization. A dialog can require showModal() and focus restoration. Setting open alone changes its behavior.
7. Remove wrappers that only compensate for a layout mistake. Preserve native grouping, accessible names, styling boundaries and useful public composition. Avoid components that only rename markup. Keep reusable behavior in ui and fixtures in showcase. Keep product dependencies unchanged.

## Review one change

- Record the source and showcase dependencies separately in the [work map](work-map.md). Capture a baseline before editing.
- State which action should update which elements. Include a sibling that must remain unchanged. Add keyboard, disabled, focus, controlled and cleanup cases as applicable.
- Make one change. Compare the trace, source audit and clean timing runs. Inspect the actual component at desktop and mobile sizes in both themes. Check installation and prerendering with the repository checks.
- Explain every new render or mutation. A provider update can be necessary. A focus change can happen without a mutation. A lower count can indicate a broken control. Check the final state first.
- Keep the change if behavior and accessibility pass and it improves a measured cost or removes unnecessary complexity. Reject line compression, hidden wrappers and changes that only improve the benchmark. Record unresolved tradeoffs and any untested cases.
