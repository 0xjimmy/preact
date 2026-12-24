# Component design

## Decision order

1. Start with the native element. Identify what the browser already handles, including focus, form submission and reset.
2. Use CSS for visual state. For example, use `peer-checked` on a label decoration. Add a signal only when another consumer needs the value.
3. Keep the state with its owner. Pass a writable signal directly. Derive read-only values once per instance. Batch related writes in the event handler.
4. Remove helpers that only rename props or forward events. Count the code in helpers, examples and callers when comparing changes.
5. Verify one action before and after the change. Reject a smaller implementation if it loses behavior, breaks keyboard access or updates unrelated siblings.

## Ownership

- Put reusable controls in `packages/ui/src/components/ui`, AI elements in `packages/ui/src/components/ai` and reusable layouts in `packages/ui/src/components/blocks`. Keep demo data in `packages/docs`.
- Use Preact, Signals, Tailwind v4 and Lucide Preact. Use Hono routes and native Preact rendering for the showcase. Build browser modules with Bun. Keep provider SDKs and external primitive libraries out of copied components.
- Compose existing controls in the showcase. Add a reusable variant in UI when the same need recurs. Apply these rules to blocks and AI components too.
- Use typed native props. Keep a subcomponent when it owns distinct interaction, semantic markup, public composition or a smaller reactive consumer. Remove pass-through wrappers and single-use prop adapters.

## State

| Need                              | Use                                                                                                                            | Verify                                               |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Browser-owned behavior            | Native input, button, details, dialog, form or popover                                                                         | Keyboard, reset and submission                       |
| Local reactive state              | `useSignal(initial)`                                                                                                           | Two instances stay independent                       |
| Shared application state          | Export a module signal for intentional sharing, such as theme                                                                  | Isolate per-user state during SSR                    |
| Derived state from stable signals | `useComputed` and direct DOM bindings                                                                                          | Only the dependent DOM changes                       |
| Plain or replaceable props        | Render an expression. For a persistent binding, cache `computed` with `useMemo` keyed by every plain value and signal identity | Replace the prop, then update the replacement signal |
| Related writes                    | `batch` in the owning event                                                                                                    | Observers see one consistent result                  |
| DOM access or nonreactive storage | A ref                                                                                                                          | Cleanup on unmount                                   |

Prefer native state when no other consumer needs the value.

```tsx
<Label>
  <Checkbox name="terms" defaultChecked /> Accept terms
</Label>
```

When something else needs the value, pass the writable signal directly.

```tsx
const accepted = useSignal(false);
const blocked = useComputed(() => !accepted.value);
return (
  <>
    <Label>
      <Checkbox checked={accepted} /> Accept terms
    </Label>
    <Button disabled={blocked}>Continue</Button>
  </>
);
```

- Bind supported attributes and text directly. Read `.value` in the smallest component that needs to change structure. Avoid constructing computed signals on each render.
- Write once to a writable signal. Remove callbacks that echo the same write. Plain values and read-only signals request changes through callbacks. Test acceptance, rejection and external updates.
- Avoid `useState`, `useReducer` and effects that copy state. Use an effect only to synchronize an external API. Identify the API and cleanup. Examples include modal focus and a resize observer.
- Try native grouping, props, scoped CSS and parent events before context. Keep context for independently composed descendants that need a shared owner. Explain the consumers and test nested instances.

## Layout and behavior

- Use semantic HTML, labels and accessible names. Preserve focus indication, validation, form behavior, disabled states and native keyboard actions. Use real buttons for actions.
- Use `focus-visible` for the keyboard ring. Keep native focus and pointer capture. A click or tap on an already focused control must clear the ring. The next keyboard action must restore it. Keep text editing cues. A selected item can have its own marker.
- Put spacing on the field or group. Align single and grouped controls, icons and baselines. Use pseudo-elements for decoration. Remove layout-only wrappers when the parent can own the layout.
- Use theme tokens for surfaces, borders and text. Popups use the popover surface. Keep native controls readable in both themes. Closed popovers must stay hidden with reduced motion.
- Mark irreversible confirmations with `variant="destructive"`. Focus Cancel first. Keep routine confirmations neutral.
- Prefer CSS for hover, selection, entry, exit and reversal. Respect reduced motion and RTL. Handle repeated input without queuing complete animations for each click.

## Docs and distribution

Use the [index](components.md) to find the source and local docs. Compare behavior and spacing at the same size and theme. Record intentional differences. Omit framework selectors and provider integrations.

1. Add the public export and registry entry. Keep imports local in copied files. Import the workspace package in showcase.
2. Update primary and mini previews, affected blocks, Create, landing pages, usage code and API tables. Include signal ownership and defaults.
3. Use shared CodeBlock and InstallationTabs. Show CLI and Manual sources. Keep configurable names and URLs in the site config.
4. Add the source and docs links and verify the preview in the bench. Add a scripted scenario for each new behavior. Verify the installer includes type-only imports, re-exports and styles.

## Review checklist

- [ ] Trace one action. Name the affected controls and a sibling that should stay unchanged. Check renders and mutations.
- [ ] Test keyboard and pointer input, focus return, labels, disabled and open states, reset, replacement props and cleanup.
- [ ] Inspect standalone and grouped controls at 390 and 1024 pixels in light and dark. Check RTL, long text, clipping, spacing and hit targets.
- [ ] Check entry, exit, rapid reversal and reduced motion. Open actual overlays outside the screenshot crop.
- [ ] Compare the library, docs and installed source. Report extra renders and unresolved checks. Keep a simpler change only if behavior and accessibility hold.
