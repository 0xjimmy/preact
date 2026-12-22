# Visual review

Apply the [component rules](component-rules.md) to each part and its callers. Use the [benchmark guide](benchmarking.md) for before and after checks.

Use this file as the review method and mismatch queue for the demo site.

## Review method

1. Open the same route in the local demo and `https://ui.shadcn.com`.
2. Use the same viewport size, browser zoom, color mode, and scroll position.
3. Compare the page header, navigation, section order, preview, code, installation, API reference, and responsive behavior.
4. Record deliberate differences from the reference as exceptions. Do not file defects for omitted provider selectors or excluded integrations.
5. Check key controls with keyboard and pointer input. Record missing behavior separately from visual differences.
6. Record the route, viewport, severity, evidence and expected result. Track visual, behavior, documentation and installer checks separately in the [work checklist](./work-map.md). If a dependency changes, reopen each affected check and record the reason.

Use `P0` for a broken route or unusable control, `P1` for a major layout or content mismatch, and `P2` for a smaller visual or behavior mismatch.

## Mismatch queue

### Shared shell

- **Fixed — Sidebar width:** At 1425×1000, local sidebar now matches the reference at 288px.
- **Fixed — Article and table-of-contents grid:** At 1425×1000, local Alert article begins at x=392 and is 640px wide; its right rail begins at x=1176.
- **Fixed — Right rail content and position:** The 240px promotion and right rail use the reference's viewport anchored position.
- **Fixed — Search width:** The local search field is 256px wide at desktop size.

### Shared component showcase

- **Reverify — Code footer and package-manager row:** Open Alert code in both modes. The View Code control and fade must animate away. The expanded card must have no visible footer. The package tabs must not have a divider after Bun.

- **Fixed — Shared code block:** `CodeBlock` is exported from `@preact-shad/ui` and renders Preview, Usage, Manual, and install snippets. It supports syntax-highlighted code, terminal text, copy controls, line controls, diff lines, and expandable previews with a configurable collapsed height.
- **Fixed — Installation flow:** Shared `InstallationTabs` show CLI commands and a Manual file list. Installation includes package-manager selectors and setup steps.
- **Fixed — Header width:** Page actions no longer reduce the description width.
- **P1 — Missing component examples:** Most local routes have only Installation, Usage, and API Reference. Add the live sections and examples to each page before claiming parity.
- **P1 — Class forwarding:** Card and Breadcrumb previews lose styles because their components overwrite the Preact `class` prop. Audit styled components that accept `class` and merge it with `className`.

### Alert `/docs/components/base/alert`

- **P1 — Alert content:** Compare every section's text, examples, and source code against the reference. The page template now has all nine sections and the 640px preview.
- **Fixed — Alert card styling:** The local alert cards match the live 448×80px base card, with 8px vertical and 10px horizontal padding. The Action example reserves space for its 24px button.
- **Fixed — Alert side rail and controls:** At 2000×1000, the rail and Vercel card align with the reference. Copy Page, its options menu, previous/next controls, and View Code now use the same structure.
- **Fixed — Alert type scale:** Geist, the page title, section headings, API descriptions, and API tables match the measured live font sizes at 2000×1000.
- **Fixed — Alert manual installation:** Manual installation now shows the component source with copy controls and the import-path step.
- **Fixed — Alert command installation:** Package-manager selectors and command output share one bordered panel.
- **P2 — Provider selector:** Intentionally omitted by the Preact version. The preview starts 57px above the reference preview at this viewport; the preview card height now follows the reference structure.

### Badge `/docs/components/base/badge`

- **Fixed — Page action icon sizing:** Button merges `class` and `className`, so its icons and button variants keep their intended styles.
- **P1 — Badge examples:** The live page also has Icon, Spinner, Link, Custom Colors, and RTL sections. The local page only has a six-variant preview.

### Other reviewed pages

- **P1 — Accordion:** Use the live shipping, return, and support examples and open the first item by default. Add Composition, Basic, Multiple, Disabled, Borders, Card, and RTL sections.
- **P1 — Alert Dialog:** Add Composition, Basic, Small, Media, Small with Media, Destructive, and RTL sections.
- **P1 — Dialog:** Add Composition, Custom Close Button, No Close Button, Sticky Footer, Scrollable Content, and RTL sections.
- **P1 — Popover:** Add Composition, Basic, Align, With Form, and RTL sections. Match the live “portal” description.
- **P1 — Avatar:** Replace the fallback-only preview with image avatars, badges, groups, and a count; add the live sections and examples.
- **P1 — Card:** Restore border and background styles and position the price without overlap; add the live sections.
- **P1 — Breadcrumb:** Restore the horizontal breadcrumb layout and add the live sections.
- **P1 — Skeleton:** Replace the spinner preview with avatar, text, and table skeletons; add the Avatar, Card, Text, Form, Table, and RTL sections.
- **P1 — Checkbox:** Add checked, invalid, basic, description, disabled, group, table, and RTL examples.
- **P1 — Input:** Match the API Key example and input width; add Basic, Field, Field Group, Disabled, Invalid, File, Inline, Grid, Required, Badge, Input Group, Button Group, Form, and RTL sections.
- **P1 — Select:** Match the closed “Select a fruit” trigger and add Composition, Align Item With Trigger, Groups, Scrollable, Disabled, Invalid, and RTL sections.
- **P1 — Switch:** Match the Airplane Mode example and add Description, Choice Card, Disabled, Invalid, Size, and RTL sections.
- **P1 — Button:** Give the description the full article width so it does not wrap because of page actions. Add the Button API subheading to the contents rail.

### Calendar and Carousel

- **Verified — Calendar geometry:** Side-by-side Browse checks at 390, 2560 and 4000 pixels found matching control positions. The local calendar is 214×264.39px, its grid is 196×202.39px, and its date and month controls are 28×28px. The reference includes framework tabs, so its preview starts lower on the page.
- **Verified — Calendar ranges:** Two Browse clicks selected a range. Synthetic pointer events tested dragging either endpoint across the other. Browse's drag helper sends HTML drag-and-drop events, so it did not test native pointer capture.
- **Verified — Carousel controls:** At 390 and 4000 pixels, the local carousel matches the reference's 192px and 320px track widths. Its 28px arrows match the reference positions.
- **Verified — Carousel loop:** A synthetic pointer-event sequence moved through five slides in both directions, in LTR and RTL. Next and Previous selected the wrapped slide. The Next wrap used the 420ms ease-in-out scroll.
- **Reverify — Carousel variants:** Recheck Sizes, Spacing, Orientation and RTL after changes to slide recycling.
- **Open — Browser drag input:** Browse could not send a trusted pointer drag. Its drag helper sent HTML drag-and-drop events, and locator drag timed out before the pointer handler ran.

## Component review order

Use the live sidebar order. Start each batch with shared component families, then review individual pages. Keep AI Elements as a separate batch because their reference pages and allowed integrations differ from standard UI components.

### Dark mode

- **Verified — Writable theme:** Browse verified dark, light and system changes across two tabs. Both tabs update the selected state and document class. System removes the stored preference. The test restored the original preference.
- **Reverify after dependency changes:** Run the same check after changes to the theme signal, the Tailwind dark variant or the site entry point.

### Accordion and code expansion

- **Verified — Accordion motion:** Browse measured the native item at 52px closed, 73px during open, and 88px open. It measured 65px during close and 52px after close. The transition runs only when the browser supports native size interpolation and reduced motion is off.
- **Verified — Fit to code:** Browse measured the expanded four-line snippet at 124px. The copied utility source scrolls inside a 360px viewport. The View Code control fades out, removes pointer and keyboard interaction, and returns focus to the code.
- **Reverify after dependency changes:** Repeat the checks after changes to Code Block, Preview, Accordion, Tailwind motion classes or the native details rules.

### Navigation and Installation

- **Verified — Desktop shell:** Side-by-side Browse at 1440px and 2560px found the reference header is 64px with no bottom border. It uses a separate fading sidebar line. The local line matches its 1px width and position at x=287 and y=122 in the measured desktop view.
- **Verified — Right rail:** Select the last Accordion API entry. Its right-rail link stays current at the bottom even though the heading cannot reach the top. Mouse wheel, touch scroll or scroll keys return control to scroll tracking.
- **Verified — Installation:** The guide uses the shared article, Alert, Card Link, Steps, package tabs and Code Block. Browse verified npm command switching, the Existing Project section link and navigation to the Vite guide.
- **Reverify — Motion:** Check layout changes and modal focus after changes to the shared 360ms ease-in-out token. Use reduced motion for a separate check.
