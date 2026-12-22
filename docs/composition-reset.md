# Component composition audit

Apply the [component rules](component-rules.md) to each part and its callers. Use the [benchmark guide](benchmarking.md) for before and after checks.

Compose routes from the public library. Keep page layout, copy, and fixture data in the app. A card title is not a component name. Add a library entry only for a reusable UI part that has its own interface or behavior.

## Page and showcase dependency map

Check a group when the dependency map is recorded and the known duplicate controls have been replaced. Keep visual parity checks separate.

- [x] Site shell, navigation, and docs
  - Use Navigation Bar, Sidebar, Sheet, Command Dialog, Docs Article, Table of Contents, Page Actions, Pagination buttons, and Footer landmarks.
  - Use Card and Card Link for linked summaries. Use Table for API fields. Use Preview, Code Block, and Installation Tabs for examples and installation.
  - Use Copy Button for page text, source, and commands. Keep Code Block Copy Button as a compatible entry point.
- [x] Landing
  - Form control samples use Button, Input Group, Checkbox, Radio Group, Switch, Alert Dialog, and Dropdown Menu.
  - Sidebar menu samples use Sidebar. The pairing code sample uses Device Pairing Card and Pairing Code.
  - Portfolio cards compose Card, Field, Item, Progress, Table, and Chart. Keep portfolio labels and data in those compositions.
  - The chat sample uses AI Chat and Prompt Input. AI Chat uses Message Scroller, AI Message, Message, and Bubble. Prompt Input uses Input Group and Button.
- [x] Create and Typeset
  - Use Preset Picker for settings. Use Button and Dialog or Drawer for actions. Keep the layout shared.
  - Use Typography, Theme Swatches, and Icon Preview Grid for style samples. Compose form and status samples from Card, Field, Input, Native Select, Badge, Empty, and Table.
  - Use Environment Variables for the configuration list. Keep the variable names and values in the fixture.
  - Use article HTML in the Typeset fixture so it can test the typography stylesheet on unstyled content.
- [x] Blocks
  - Block Preview uses Tabs, Resizable, File Tree, Code Block, and Copy Button.
  - Dashboard uses Sidebar, Card, Table, and Chart. Sidebar, login, and signup blocks use the matching navigation and form parts.
- [x] Component and AI Elements showcases
  - Reuse Preview for the code and example shell. Use the component under test with the library parts it needs.
  - Name catalog entries for the reusable part. Keep scenario names such as Invoice, Shipping, and Browser Share as headings in the demo.
- [ ] Continue the visual and interaction checks in the [route checklist](./experience-parity.md). The source audit does not prove visual parity.

Run `bun scripts/audit-composition.ts` to list native widgets and direct source imports. Add `--inventory` to see the public JSX dependencies for each app module. Keep plain HTML for page layout and document content. The native controls and displays that remain belong to the Typeset article fixture. The fixture does not use the interactive UI styles it tests around.

## Chart follow-up

- [x] Use the existing Bar Chart for Contribution History and Power Usage. Preserve Area and Line Charts already in use.
- [ ] Replace the Browser Share placeholder with a **Donut Chart** and interactive **Chart Legend**.
- [ ] Replace the Dividend Income placeholder with a **Bar Sparkline**. Keep the quarterly values available.
- [ ] Replace the Audio Waveform placeholder with a **Waveform** fed by sample data. Do not request microphone access in the demo.
- [ ] Add **Chart Axis**, **Chart Tooltip**, and **Chart Legend** options as shared parts where the chart families need them. See the [chart inventory](./work-map.md#site-pages).

## Chat follow-up

- [ ] **Chat Transcript**. Improve AI Chat and Message Scroller for append, stream, pause, follow, jump to latest, empty state, and older messages.
- [ ] **Message Parts**. Compose text, formatted code, attachments, citations, and tool results from Bubble, Code Block, Attachment, Inline Citation, Sources, and Tool. Add a formatted text part only if the current components cannot express it.
- [ ] **Message Actions**. Use Copy Button, Button Group, and Dropdown Menu for copy, edit, retry, regenerate, feedback, and branch navigation. Keep actions separate from transport.
- [ ] **Prompt Composer**. Reuse the controlled draft, multiline input, and send in Prompt Input. Add busy and stop states. Reuse Model Selector and Suggestion.
- [ ] **Attachments**. Add an attachment list with preview, progress, removal, and failure states using Attachment and Progress.
- [ ] **Run Status**. Compose pending, streaming, stopped, and failed states from Spinner, Alert, Queue, Reasoning, Tool, and Confirmation. Use sample events in the showcases. Do not require an AI SDK.
