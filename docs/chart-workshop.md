# Local chart workshop

Open the [gallery](http://localhost:5173/charts). Each card has a link in its title. Use that link to share a specific example for review. The examples use local data.

Use [design](design.md) and [testing](testing.md). This first version is for visual and interaction review. The overview uses live family plots. Each title links to a family. Keep the public Chart and Sparkline APIs compatible. Use the measurements below to check changes before release.

## Shared contract

- Each family owns packages/ui/src/components/ui/charts/SLUG.tsx and packages/docs/src/pages/charts/SLUG.tsx. Use additional files with the same prefix if needed. Add isolated tests in tests/charts-SLUG.test.tsx. Root owns public exports, installer, routes, shared styles and final tests. Do not edit another owner's files.
- Implement real reusable typed data-driven drawing in UI. Use one typed, discriminated spec per related set of marks where practical. Prefer simple, composable layers over business-specific components. Use immutable rows or read-only signals for data. Accept external controls where useful. The application owns statistics, market symbols and event data. Share source data and projections where appropriate. No remote assets or dependencies. Use stable IDs, native Preact and Signals, deterministic SSR.
- Each docs SLUG.tsx exports a default readonly ChartExample[] from ./contract, **six** distinct entries for the family. The [family list](../packages/docs/src/pages/charts/contract.ts) controls the order. The gallery renders each example with a component boundary. Use public named imports from @0xjimmy/preact-ui-components. Supply meaningful local samples, exact readings in data, a concise useful description, and working copyable code with its public import and sample data. Provide code for the core plot, including any required types and props. No wrapper card or page header in render. The gallery supplies title, description, exact data table and code controls. Use short ids e.g. "stacked", unique within a page. Keep plots legible at 260–520 px width and roughly 180–240 px high. Include accessible labels and a text or keyboard path to details. Avoid plot overflow. Use buttons with type=button. Honour RTL and reduced motion. Give each family meaningful interaction.
- Colours use var(--chart-1) through var(--chart-5), var(--muted-foreground), var(--border), var(--background) and var(--foreground). Do not hardcode palettes. Use SVG class="w-full" and viewBox with legible labels. The gallery sets --plot-stroke (default 2), --plot-radius (4), --plot-grid (1 or 0), --plot-fill (0.18) and --plot-duration (180ms or 0ms). Use var(--plot-stroke, 2) for applicable line stroke widths, opacity="var(--plot-grid, 1)" for grids and fill-opacity="var(--plot-fill, .18)" on translucent area fills. Use local CSS transitions for small changes. Native controls and local signal bindings come first.
- Each owner formats only their files. No workspace builds, git operations, server restarts or timing runs from delegates. The integrator performs all serial builds, interaction and visual checks. This working guide is provisional. Wait for design feedback before generalising it across the library.

## Review the interactions

- The editor owns the settings for the current browser tab. Select Custom to change the five series colors. Reset plot restores the chart defaults. The site theme has its own setting. Select Theme in the palette list to use the site colors. The other presets use different colors for light and dark backgrounds. Open Interactions to change inspection and navigation. The Copy settings link opens a TSX example that follows the editor.
- Each card has a [ChartSurface](../packages/ui/src/components/ui/charts/options.tsx). This wrapper positions the tooltip and supplies hover and zoom preferences to child plots. A plot can use a signal from its caller for selection. Its label and guide can change while the other cards stay still. Static sparklines have no pointer target.
- Set `<ChartSurface guide="auto">` to show the line and point on hover, touch or keyboard inspection. Use `guide="always"` to keep them visible or `guide="off"` to hide them. The setting accepts a signal. It applies to trends, layer plots and inspectable sparklines. The cell border in a time grid has a separate purpose.
- Test a click, an arrow key, a second click and Tab on the same plot. Only keyboard navigation shows the outer focus indicator. [Plot focus](../packages/ui/src/components/ui/charts/focus.ts) preserves native focus and pointer capture. A drag on a plot must leave adjacent text unselected.
- Use standard SVG attribute names such as `text-anchor` and `stroke-width` for consistent server and client output. Use [label contrast](../packages/ui/src/components/ui/charts/labels.ts) for text on filled marks. Keep strokes off glyphs.
- Focus a trend or market plot and use the wheel, or pinch with two fingers. Drag the enlarged plot. Use the arrow keys to inspect, plus and minus to zoom, Page Up and Page Down to pan, and 0 to reset. Charts with a fixed horizontal domain keep their direct controls for replay and editing. A brush selects an interval on the plot.
- The [viewport](../packages/ui/src/components/ui/charts/viewport.ts) uses elapsed time. Keep a missing reading as null. Preserve each timestamp when a new sample arrives.
- Try **Next candle** in Markets and **Resume** in Interaction patterns. For a regular feed, set `live={{ interval: 800 }}` on LayerPlot and `interval={800}` on ChartPlayback. Both values are in milliseconds. Each tick moves the marks and guide at a constant speed until the next sample. The current tick finishes on pause. Use `live` alone for short eased steps. A horizontal rule stays fixed. Line and area feeds extend to both edges. Candles and bars retain room for their width. Supply a fixed vertical domain and a window of constant duration. The outgoing edge stays visible until it leaves the plot. A change in window duration, a backward seek, reduced motion or a zero duration skips the translation. The [motion hook](../packages/ui/src/components/ui/charts/motion.ts) runs after layout so it can start the next update from the current position.
- The globe uses simplified outlines. Spatial examples project points into SVG. Market and stream data come from finite recordings.

## Axes, series and motion

- Pass `axisScale` to `ChartSurface` to enable scale handles. Set `viewport.axes` to `"x"`, `"y"` or `false` to limit them. Drag an axis or use its arrow keys. Double-click or press 0 to reset the view. Each vertical scale belongs to one pane.
- Pass the same range signal to `ChartBrush.range` and `LayerPlot.viewport.x`. Set `snap: true` to keep the ends on actual samples. The brush and the plot update together. A second plot with a different signal must keep its range.
- A hover reading is temporary. Click to pin a mark. Press Escape to clear the pin. Set `selection={false}` for preview only or `outline={false}` to omit the border. A writable `hidden` signal contains the series IDs hidden by legend buttons.
- For replay, give `LayerPlot` a fixed domain, the full series and a `revealTo` signal. A clip edge moves over a stable path. The slider maximum and legend follow the playhead. For a regular live feed, pass a moving window and use `live={{ interval: 800 }}` with the actual update period in milliseconds. The plot translates the outgoing segment with the new samples.
- Set `motion={false}` on the surface to turn transitions off. Respect the user’s reduced motion setting. Update a direct manipulation immediately. Do not interpolate path commands across window changes or missing samples.
- Each family page has an API reference, shared settings and a Data and Code panel for each example. Copy examples use the installed paths. Select the matching family in the installer.

## Shared rendering rules

- The editor changes the CSS variables on a single ancestor. A palette change must leave each card DOM tree unchanged. The API example and syntax highlighter mount only when the reader opens Shared settings.
- Use [SeriesKey](../packages/ui/src/components/ui/charts/legend.tsx) for a series key and the [style helpers](../packages/ui/src/components/ui/charts/style.ts) for the palette and motion. Keep a hidden series in the legend with its original color. Pass a signal of hidden IDs to share its state. A mark preview and a saved selection use different signals.
- Use [mark selection](../packages/ui/src/components/ui/charts/mark-selection.ts) once per plot. Put `data-chart-mark` on a mark or its group. Spread `inspect.marks` on the SVG. For custom activation such as drill-down or globe rotation, use `inspect.previewEvents` and keep the activation handler. A click pins the mark. Escape clears the pin. Keyboard controls and the native select remain available.
- The map binds the region highlight, value and accessible reading to the current ID. A region change must keep paths, labels and options in place. The brush caches the overview by samples and variant. Pass a new sample array when the data changes.
- The trend cursor owns the current time. A keyboard step changes only the range input, guide and legend values. The plotted paths and adjacent cards must stay unchanged. The benchmark records this separately from the Data panel.
- Keep live time and the displayed range separate. A feed with a constant span moves the local range by the elapsed time. A shared range keeps the times set by its owner. A layer toggle preserves the scale and path data in LayerPlot.
- Give gradients an ID from `useId` and share the ramp across disconnected runs of one series. Each series and each pane needs a unique ID among its siblings. A change of scale must not animate a path between unrelated observations.

## Capture the review

Run these checks in order. The first run provides measurements for review. It does not set acceptance thresholds.

```sh
bun run check
bun bench/charts.ts
bun bench/chart-gestures.ts
bun bench/chart-focus.ts
bun bench/chart-embeds.ts
bun bench chart-trends chart-comparison chart-targets chart-composition chart-distributions chart-relationships chart-time-grids chart-flows chart-geography chart-markets chart-interaction chart-spatial chart-sparklines
```

The [embed checks](../bench/chart-embeds.ts) test period changes, table stability and keyboard selection. The [page checks](../bench/charts.ts) save a contact sheet and page measurements in `bench/results/charts`. The [gesture checks](../bench/chart-gestures.ts) use Chromium with emulated touch. The [focus checks](../bench/chart-focus.ts) click each example, use the keyboard, click again and tap at a narrow width. They also test a chart footer and a control outside the charts. Open `focus.json` for the targets and results. The component inspector opens and closes Data on the first example in each family. Its render and mutation counts apply to that action. They do not measure a continuous feed.

## Use the plots outside the gallery

- For new cards, put an interactive plot in `ChartSurface`. Use `NativeSelect` for a standard list of options. A static `Sparkline` only needs values and an accessible label.
- The [Chart component](../packages/ui/src/components/ui/chart.tsx) accepts the existing `data`, `xKey` and `series` props. It maps categories to equal intervals for line and area plots and groups bars by category. For proportional time intervals, use `TrendChart` with numeric times.
- Pass an array of `{ time, desktop, mobile }` to `DashboardBlock` through `visitors`. Use ascending UTC timestamps in milliseconds. The visitor card owns the period signal. A change resets the plot window and leaves the metric cards and table in place. Without samples, the plot shows an empty state.
- Pass monthly counts to `VisitorAnalytics` or `PortfolioPreview` through `visitors`. The [docs examples](../packages/docs/src/pages/home-data.ts) supply the sample values.
