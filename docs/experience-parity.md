# Landing, Typeset, Create, and Blocks parity

Reference checked in Browse on 2026-12-08. Use the live pages for layout and behavior. Use upstream source to trace fixtures and registry entries. Keep the Preact installation commands and code examples. Do not add React runtimes, external SDK integrations, or another component library.

## Independent work

- [ ] [Landing](/) ([live](https://ui.shadcn.com/))
  - [x] Match the announcement, hero, installation link, components link, and first desktop card positions.
  - [x] Show the attribution footer and the Directory link in the shared desktop navigation.
  - [ ] Compare each gallery column at its first visible width.
    - [ ] Column 1. UI Elements, Sidebar Nav, Savings Targets.
    - [ ] Column 2. Contribution History, Claimable Balance, Q2 Dividend Income.
    - [ ] Column 3. New Milestone, Payout Threshold, Account Access.
    - [ ] Column 4. Scan to Connect, New Chat, Payments.
    - [ ] Column 5. Distribute Track, Analytics, Notifications, Power Usage.
    - [x] Add Power Usage with the hourly bars and current and solar readings.
    - [x] Remove the two extra bottom-right skeletons and clip the decorative rails. Browse shows no page overflow or extra space after the footer at 390 and 2260 px.
  - [ ] Match the small-screen hero and the crop of the gallery. Keep the local cards interactive and scroll the gallery without overflowing the page.
  - [ ] Check Payments breadcrumbs and actions, Account Access recovery and danger states, Dividend Income, and compact Savings Targets.
  - [ ] Reverify Home and Create preview 01 after a change to a shared portfolio card.

- [ ] [Typeset](/typeset) ([live](https://ui.shadcn.com/typeset))
  - [x] Inventory `/typeset`, `/docs/typeset`, `/typeset.css`, and the five standalone fixture routes.
    - [x] `/preview/typeset/docs`, `/preview/typeset/chat`, `/preview/typeset/article`, `/preview/typeset/changelog`, `/preview/typeset/notes`.
  - [x] Use a shared Preset Picker for Measure, Heading, Body, Mono, Size, Leading, and Flow. Use signals for committed and temporary choices.
  - [x] Restore heading hierarchy, lists, and spacing in Typeset samples. Verify hover preview, commit, lock, shuffle, undo, and Prompt in Browse.
  - [x] Verify all five standalone samples and the mobile Get Code drawer. Verify the Drawer showcase after correcting the shared bottom Drawer.
  - [ ] Verify every option and font fallback. Compare the Docs and Prompt output in a clean Preact app. Match sample prose and MathML without adding an SDK.
  - [ ] Reverify both editors when Preset Picker, Dropdown Menu, theme, or URL serialization changes.

- [ ] [Create](/create) ([live](https://ui.shadcn.com/create))
  - [x] Inventory the default preview 01 and preview 02. The reference uses `item=preview-02` for 01 and `item=preview` for 02.
  - [x] Serve both standalone routes from the same preview components as the editor.
  - [x] Use Navigate to open installed component demos with an `item` query and a standalone preview route.
  - [ ] Compare upstream example slugs and named variants such as Sidebar Inset, Icon, and Floating.
  - [ ] Match preview 01 portfolio composition and all card responses. The reference has six groups across seven columns.
    - [ ] Contribution History, Distribute Track, QR Connect, Dividend Income, Index Investing, Syncing State.
    - [ ] Payout Threshold, Claimable Balance, Preferences, Savings Progress, Kitchen Island.
    - [ ] Savings Targets, Recent Transactions, Sidebar Nav, FAQ, Payments, Front Door, Release Catalog.
    - [ ] Account Access, Card Overview, Transfer Funds, Cover Art, Loading Card.
    - [ ] Receiving Method, Power Usage, Connect Bank, Upcoming Payments, Roller Shades.
    - [ ] Stock Performance, Explore Catalog, New Milestone, Social Links, Notification Settings.
    - [x] Share QR Connect, Power Usage, and Sidebar Nav with Home. Move the shared portfolio cards into their reference columns.
    - [ ] Add missing compositions. The list below comes from the reference board order. Reuse existing primitives.
      - [ ] Syncing State.
      - [ ] Savings Progress and Kitchen Island.
      - [ ] FAQ, Front Door, and Release Catalog.
      - [ ] Card Overview, Transfer Funds, Cover Art, and Loading Card. Reuse the existing loading specimen where possible.
      - [ ] Receiving Method, Connect Bank, Upcoming Payments, and Roller Shades.
      - [ ] Stock Performance, Explore Catalog, and Social Links. Visitor Analytics is not a stock performance chart.
  - [ ] Match preview 02 across all columns at `/preview/base/preview`. Reuse the library for each specimen.
    - [x] Add Theme Swatches, Icon Preview Grid, and Environment Variables with component showcases.
    - [x] Add all seven columns and match the 32 rendered card slots. Keep the compact duplicate controls on small screens.
    - [ ] Compare Typography, Codespaces, Invoice, Icon Grid, Controls, Observability, and Shipping.
    - [ ] Compare Environment Variables, Traffic, Invite Team, Vercel Agent, Loading, Browser Share, No Team, Report Bug, and Contributors.
    - [ ] Compare Feedback, Appointment, Sleep, Profile, Fitness, File Upload, Analytics, Usage, and Shortcuts.
    - [ ] Compare Anomalies, Audio Waveform, Visitors, Contributions, and Not Found. Use local state for UI that does not require a service.
  - [ ] Compare Style, Base Color, Theme, Chart Color, Heading, Font, Icon Library, Radius, Menu, and Menu Accent. Keep Lucide and Preact fixed.
  - [x] Use the same Preset Picker, settings layout, and theme surfaces in Create and Typeset. Verify that locked values survive Shuffle and remain editable.
  - [x] Open the picker above both editors' scrolling settings at 390 px without page overflow.
  - [ ] Compare option search and the remaining temporary preview behavior with the reference.
  - [x] Verify the change history, Shuffle, Get Code Theme tab, and local preview navigation.
  - [ ] Match the desktop Get Code header placement and theme instructions. Check import, share URL, and copied commands in a clean app.
  - [ ] Reverify both specimens when shared theme tokens, Portfolio Preview, or editor controls change.

- [ ] [Blocks](/blocks) ([live](https://ui.shadcn.com/blocks))
  - [x] Match the four category URLs and block order.
    - [x] `/blocks` shows `dashboard-01`, `sidebar-07`, `sidebar-03`, `login-03`, and `login-04`.
    - [x] `/blocks/sidebar` shows `sidebar-01` through `sidebar-16` in numerical order.
    - [x] `/blocks/login` shows `login-01` through `login-05`.
    - [x] `/blocks/signup` shows `signup-01` through `signup-05`.
    - [x] Each block has a standalone route at `/view/new-york-v4/<id>`.
  - [x] Add Block Preview. Use an iframe for actual responsive breakpoints. Supply Preview, Code, file selection, Desktop, Tablet, Mobile, resize, refresh, open, and install command controls.
  - [x] Rebuild Dashboard 01 with a sidebar, four metrics, visitor chart, and work table. Use the existing Chart component without expanding the Charts gallery.
  - [ ] Check dashboard table, chart data, and navigation states for closer parity. Check every Sidebar variant and auth layout against its standalone reference.
  - [ ] On mobile, compare the reference’s static thumbnail with the live local preview. The local preview remains interactive and retains the code and install actions.
  - [ ] Reverify all categories after Block Preview, Tabs, File Tree, Code Block, or a block fixture changes.

## Reusable components and showcases

- [x] [Block Preview](/docs/components/base/block-preview)
  - Source dependencies: Button, Tabs, Separator, Resizable, File Tree, Code Block, Signals, and Lucide.
  - Showcase dependency: the standalone Login 01 preview and a source fixture.
- [x] [Preset Picker](/docs/components/base/preset-picker)
  - Source dependencies: Button, Dropdown Menu, shared utilities, Signals, and Lucide.
  - Showcase dependency: local settings.
- [x] [Power Usage](/docs/components/base/power-usage)
  - Source dependencies: Card, Chart, Separator, Signals, and reactive utilities.
  - Showcase dependency: sample readings.
- [x] [Theme Swatches](/docs/components/base/theme-swatches), [Icon Preview Grid](/docs/components/base/icon-preview-grid), and [Environment Variables](/docs/components/base/environment-variables)
  - Source dependencies: shared class helpers, Card for Environment Variables, and caller-supplied icon nodes.
  - Showcase dependencies: semantic CSS tokens, Lucide icons, and public and masked example entries.

## Verification

- [x] Compare both sites in Browse at 390, 1440, and about 2200 CSS pixels in dark mode.
- [ ] Repeat the full visual pass in light mode. Record a viewport and control state with each mismatch.
- [ ] Match section order, copy, layout, overflow, and focus. Use the same item and theme on both sites.
- [ ] For a changed dependency, clear the affected route check and the showcase check. Test the installer in a fresh fixture when dependencies or source targets change.
- [x] Keep the shared dev server available. Pass type, build, route, and copied-source checks for the current pass.
