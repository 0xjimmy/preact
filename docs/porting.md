# Porting rules

Apply the [component rules](component-rules.md) to each part and its callers. Use the [benchmark guide](benchmarking.md) for before and after checks.

Use the live [shadcn/ui site](https://ui.shadcn.com/) as the source for page layout, component behavior, colors, spacing, type, motion, responsive rules and examples. The live site changes. Check it before each component group and update this document when its catalog changes.

The goal is to port the complete current component and AI Elements catalogs. Keep the same default examples, sections, controls, navigation and installation guidance. Remove tabs that only select another framework or primitive library, such as Base UI, React Aria and Radix. Do not add React-only hooks, API clients, form libraries or other provider integrations. Rebuild the visible UI and behavior for Preact.

## Implementation rules

1. Use semantic HTML and browser APIs first. Prefer `button`, `form`, `label`, `input`, `select`, `dialog`, `details`, `summary`, `output`, `progress`, `table` and the Popover API where they match the required behavior.
2. Keep the DOM small. Remove wrappers that only add spacing or alignment. Use Tailwind CSS for styling. Use semantic CSS custom properties and native CSS where they reduce markup or state. Keep wrappers that provide a semantic group, a useful styling boundary, or required accessibility behavior.
3. Use Preact and Preact Signals for component code and state. Do not add Radix, React, a React compatibility layer, or another component library. Use Lucide Preact for icons. Use preact-iso for site routing. Tailwind CSS is required for the site and copied components. Do not add other external product libraries. Compiler and build tools are separate from this rule.
4. Use Signals only for state that must update the UI. Bind signals directly where possible and read each signal in the smallest consumer that needs it. Type props from their actual value type, including literal unions and generic row or item types. Accept a plain value or a read-only signal where a component reads a prop. Expose a writable signal only when the component must write to caller-owned state.
5. Use `computed` for derived values. Use `signal.subscribe` for external synchronization, such as local storage. Unsubscribe when the subscription is scoped to a component. Do not use effects to copy one piece of state into another.
6. Use Preact hooks only for stable identity, refs and component lifecycle. Use useSignalEffect for component-scoped synchronization that depends on signals. Use ordinary Preact lifecycle hooks for setup and cleanup that do not depend on signals. Prefer a native event or API when it removes custom state and event handling.
7. Preserve keyboard behavior, focus, disabled states, labels, roles and reduced-motion preferences. Native controls should retain their browser behavior unless the reference requires a specific interaction.
8. Match the reference at desktop and mobile sizes. Keep CSS transitions and animations from the reference. Disable or reduce them when `prefers-reduced-motion: reduce` is set.
9. Keep the CLI, Manual source files, docs examples and demo API in sync. Show the Preact version of each example. Show no framework or provider selector.

## Code examples and installation controls

Use the shared `CodeBlock` for every displayed source snippet, terminal command, preview example, installer source file and generated config. Do not add a page-local `<pre>` layout, line counter, copy button or expand control. Use `InstallationTabs` for the page-level CLI / Manual selector. Use package-manager tabs when a dependency command differs by package manager. These selectors must not be part of `CodeBlock`.

Set each code display option from the reference example:

- Keep `lineNumbers` off for short Usage snippets and terminal commands. Turn it on for longer source files and code examples that show numbered lines.
- Keep `copyable` on when the reference has a copy control. Turn it off when the reference has no copy control.
- Keep `syntaxHighlighting` on for code. Turn it off for plain text output. `mode="terminal"` is for commands and does not show line numbers.
- Use `label` for a filename or code type. Use `startLine` when the snippet starts inside a larger file. Keep code on one line with horizontal scrolling by default; add `wrap` or `showWrapToggle` when the reference wraps code.
- Use `collapsible` for long source views and set `collapsedHeight` to match the visible preview. When the example uses a bottom View Code control, animate the control and fade out as the card expands. Remove both from pointer and keyboard interaction when expanded. Do not add an expanded footer. Use `downloadable` only when the reference has a download action.
- Use the compound `CodeBlockHeader`, `CodeBlockTitle`, `CodeBlockActions`, `CodeBlockContent`, `CodeBlockLine`, and `CodeBlockFooter` parts only when an example needs a custom header or line treatment. Keep their spacing and line structure inside this shared component.
- Keep floating copy controls at the top inline end of a code block. Keep file copy controls in the file header after a vertical divider. Package-manager copy controls belong at the end of the package tab row. Short Usage snippets use the muted compact variant with no line numbers; long source uses the bordered default variant and line numbers when shown in the reference.
- Keep these display variants on the shared `CodeBlock`. Do not center the floating copy control for ordinary Usage examples. Use `variant="plain"` only inside a visible border or background supplied by its parent.

Check line height, wrapping, horizontal overflow, copy placement, border, background, and the gap before and after each code block in both theme modes. A page is not ready when its example text is correct but its code display differs from the reference.

## Direction and motion

- Use logical CSS properties for layouts that follow text direction: `text-start`/`text-end`, `start-*`/`end-*`, `ms-*`/`me-*`, `ps-*`/`pe-*`, and `border-s`/`border-e`. Keep physical left/right only when the component API names a physical screen side, such as `side="left"`.
- Test every `dir="rtl"` example in the browser. Check text alignment, icon and action order, inset content, submenu alignment, and floating actions. Code itself stays `dir="ltr"` for readable source and terminal output.
- Use short shared transitions for control state changes. Keep open/close motion on the shared component and respect `prefers-reduced-motion`.
- Use the native popover top layer for menus and listboxes. Keep the panel in the trigger's DOM subtree so it inherits the theme and stays usable inside a modal. Test with a clipped card, a submenu, and a trigger near the viewport edge.

## Theme mode

Export one writable `theme` signal. Use `"system"`, `"light"` or `"dark"`. Do not add a provider or setter. Subscribe once to apply the effective mode and save explicit choices. Remove the stored preference for system mode. Listen for storage changes from other tabs and updates to the system color scheme.

## Forms

Use native `<form>` submission, controls, validation and `FormData`. Keep values in Signals when the UI needs immediate reactive updates. Add a typed validation helper only when native validation does not meet a documented example requirement. Do not require Zod, React Hook Form or another validation package. Support browser validation unless a reference example needs custom errors.

## AI Elements

Port the current AI Elements pages and examples as UI components. Include the visible conversation, message, prompt input, suggestion, tool, source, reasoning, task, queue, file tree, terminal and test result patterns. Keep API calls and AI SDK integrations out. Use regular Preact children and typed props for messages, parts, tools and sources.

## Theme and site composition

Use one typed theme contract for base style, colors, heading and body fonts, radius and menu options. Keep the editor state, saved preset and browser color mode distinct. The live preview and the installed output must consume the same theme values. Use Lucide Preact without an icon-library selector.

Build the docs, demos and editors with the library. Add reusable site controls to the library, installer and showcase. Keep route data and page composition in the site.

## Work map and completion

Use the [nested work checklist](./work-map.md) to track routes, source and showcase dependencies, installation and verification. Add newly discovered reusable dependencies as work items. Start a dependent item when the parts it uses are ready. Use the [review guide](./visual-review.md) to record evidence.

Include the landing, docs, commands, Theming, Types, Typeset, Create, Blocks, components, utilities and AI Elements. Do not add external form, table or AI integrations. Keep the Charts gallery deferred. Use the existing Chart for supported plots. For unsupported plots, use a shared Skeleton, retain the available values, and record a TODO in the [composition audit](./composition-reset.md).

## Native behavior notes

| Component | Current Preact approach | Check before porting |
| --- | --- | --- |
| Accordion, Collapsible | `<details>` and `<summary>` | Native grouping and keyboard behavior |
| Calendar | A semantic table grid with native date buttons | `<input type="date">` has a browser-owned popup, one-date selection, and browser-specific styling. Use it when those limits are acceptable. Use the small custom grid for range, multiple, keyboard grid, and alternate-calendar behavior. |
| Alert Dialog, Dialog, Sheet | `<dialog>` and `showModal()` | Cancel, close, backdrop, focus return and scroll behavior |
| Avatar | `<img>` with a fallback | Broken image and loading states |
| Checkbox, Switch, Slider, Native Select | Native inputs | Labels, form submission and disabled state |
| Select, Combobox, Command | Native `<select>` when it matches; otherwise a typed listbox | Keyboard navigation, focus and accessible names |
| Popover, Dropdown Menu, Tooltip | Popover API or CSS when behavior matches | Dismissal, focus, collisions and reduced motion |
| Forms | Native form controls plus a typed schema | Browser validation and typed errors |
| Charts | SVG | Keep the data and series types generic |

Some reference behavior needs custom JavaScript even when native markup exists. Record each gap and its reason in the component page. Do not claim feature parity from a matching screenshot alone.
