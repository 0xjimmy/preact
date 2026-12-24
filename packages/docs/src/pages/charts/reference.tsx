import type { FamilySlug } from "./contract";

type Row = [prop: string, requirement: string, use: string];
type Reference = { name: string; example: string; note: string; rows: Row[] };
const label: Row = ["label", "Required", "Give the chart an accessible name."];
const aria: Row = ["aria-label", "Required", "Give each control or plot an accessible name."];
const hidden: Row = ["hidden", "Optional", "Share a writable list of hidden series IDs with the legend."];
const selection: Row = ["selection", "Optional", "Pass a writable string signal to share the selected ID."];

const viewport: Row = ["viewport", "Optional", "Pass a shared x range signal. Use snap for sample boundaries. Set axes to x, y, true or false."];
const references: Record<FamilySlug, Reference> = {
  trends: {
    name: "TrendChart",
    example: "line",
    note: "Share one cursor across plots with different sample times. Each plot finds the nearest reading.",
    rows: [
      label,
      ["data", "Required", "Pass TrendRow[] or a signal. Use unique numeric times and null for gaps."],
      ["layers", "Required", "Match each TrendLayer ID to a value key. For a band, give the low and high keys."],
      viewport,
      hidden,
      ["layout", "Optional", "Choose overlay (default), stream or panels."],
      ["cursor", "Optional", "The chart writes a time or null to your signal."],
    ],
  },
  comparison: {
    name: "ComparisonChart",
    example: "columns",
    note: "Use one series for columns or ranked bars. Use two for slope and dumbbell charts.",
    rows: [
      label,
      ["data", "Required", "Pass ComparisonRow[] or a signal. Give each row a stable ID."],
      ["spec", "Required", "Set mark and series. Match series IDs to keys in each row’s values."],
      ["cursor", "Optional", "Share a writable signal for the row ID or null."],
      hidden,
    ],
  },
  targets: {
    name: "TargetChart",
    example: "waterfall",
    note: "Pass a writable signal for target or warning to let users move the marker with the keyboard or pointer.",
    rows: [
      label,
      ["type", "Required", "Choose waterfall, diverging, rings, gauge, bullet or meter."],
      ["data", "Waterfall, diverging or rings", "Pass readings or a signal. Rings need a goal and unit per row."],
      ["hidden", "Rings", hidden[2]],
      ["initial", "Waterfall", "Set the balance before the first change."],
      ["value, max, unit", "Gauge, bullet or meter", "Set the reading, scale limit and unit. The reading can be a signal."],
      ["target, thresholds", "Bullet", "Set a goal and two band limits."],
      ["warning", "Meter", "Set the warning level."],
      ["step", "Optional", "Set the edit increment for a bullet or meter."],
    ],
  },
  composition: {
    name: "CompositionChart",
    example: "donut",
    note: "Give each part a unique ID. Supply a value on each leaf. The chart sums the leaves for each branch.",
    rows: [
      label,
      ["data", "Required", "Pass CompositionPart[] or a signal. The chart keeps its own selection."],
      ["type", "Required", "Choose pie, donut, split, waffle, treemap or sunburst."],
      ["innerRadius", "Optional", "Set the donut hole radius from 0 to 92. The default is 64."],
    ],
  },
  distributions: {
    name: "DistributionChart",
    example: "histogram",
    note: "Calculate the statistics in your app. For a box plot, include the quartiles, bounds and outliers.",
    rows: [
      label,
      ["kind, unit", "Required", "Choose the plot and name the measurement unit."],
      ["bins", "Histogram", "Give each bin a low bound, high bound and count."],
      ["rows", "Other kinds", "Supply groups with the values or statistics for the selected kind."],
      ["interval", "Interval plot", "Name the interval shown around each estimate."],
      selection,
    ],
  },
  relationships: {
    name: "RelationshipChart",
    example: "scatter",
    note: "For radar and parallel plots, give each row one score from 0 to 100 per axis, in display order.",
    rows: [
      label,
      ["kind, rows", "Required", "Give each point or profile a unique ID."],
      ["x, y", "Point plots", "For each axis, pass [unit, minimum, maximum]."],
      ["sizeUnit", "Bubble", "Name the unit for each point’s size."],
      ["hidden", "Radar or parallel", hidden[2]],
      ["axes", "Radar or parallel", "List the axis names in order."],
      selection,
    ],
  },
  "time-grids": {
    name: "TimeGridChart",
    example: "heatmap",
    note: "Use null for a missing reading. Leave future periods out of the row so they stay distinct from missing data.",
    rows: [
      label,
      ["spec", "Required", "Pass a TimeGridSpec or a signal. Set kind and unit."],
      ["spec.start", "Calendar", "Use a UTC date in YYYY-MM-DD format. Weeks start on Monday."],
      ["cursor", "Optional", "Share a writable signal for a cell or interval ID, or null."],
    ],
  },
  flows: {
    name: "FlowChart",
    example: "funnel",
    note: "Use unique node names and one link per pair. Put stages and trace spans in reading order.",
    rows: [
      label,
      ["spec", "Required", "Pass a FlowSpec or a signal. Set kind to select the layout."],
      ["spec.links", "Linked layouts", "Use source and target IDs. Add weight for Sankey and chord diagrams."],
      ["focus", "Optional", "Share a writable signal for a node, stage or span ID. Set it to null to show the full graph."],
    ],
  },
  geography: {
    name: "GeographyChart",
    example: "choropleth",
    note: "Enter longitude first, then latitude, in degrees. Measure bearings clockwise from north.",
    rows: [
      label,
      ["spec", "Required", "Set kind and unit. Use unique reading IDs and nonnegative values."],
      ["spec.land", "Map plots", "Provide an ID and an outline for each region."],
      selection,
    ],
  },
  markets: {
    name: "LayerPlot",
    example: "candles",
    note: "Share a cursor across panes to compare readings at the same time. Set it to null to follow the latest sample.",
    rows: [
      aria,
      ["panes", "Required", "Pass PlotPane[] with an ID and layers for each pane."],
      ["cursor", "Optional", "Pass a writable signal for the x coordinate or null."],
      ["domain", "Optional", "Fix the horizontal range to disable local pan and zoom."],
      viewport,
      hidden,
      ["live", "Optional", "Use true for one step or { interval: 800 } for an 800 ms feed."],
      ["revealTo", "Fixed range", "Pass the last visible sample time or a signal for smooth replay."],
      ["onSeek", "Optional", "Receive the x coordinate on press or drag in a fixed range."],
    ],
  },
  interaction: {
    name: "ChartBrush · ChartPlayback",
    example: "brush",
    note: "Your app owns the range and frame signals. Read them in the plot that shows the selected samples.",
    rows: [
      aria,
      ["data", "Brush", "Pass [x, y] pairs in ascending x order or a signal of pairs."],
      ["reset", "Brush", "Set to false if the linked plot already has a reset button."],
      ["range", "Brush", "Pass a writable signal with two x values. Handles snap to samples."],
      ["index, length", "Playback", "Pass a writable frame index signal and the frame count."],
      ["running", "Optional", "Share a writable boolean signal with a play button."],
      ["interval", "Optional", "Set the time between frames in milliseconds. The default is 800."],
    ],
  },
  spatial: {
    name: "SpatialChart",
    example: "surface",
    note: "Use a grid of heights for surfaces and contours. Use [x, y, z] points for scatter plots and trajectories.",
    rows: [
      label,
      ["type, data", "Required", "Choose the plot and pass its samples or a signal."],
      ["levels", "Contour", "List the heights where the chart draws lines."],
      ["sampleRate", "Waveform", "Give the number of samples per second."],
      ["period, unit", "Polar", "Set the cycle length and unit."],
      ["angle, flat", "Optional", "Share writable rotation and flat view signals for 3D plots."],
    ],
  },
  sparklines: {
    name: "Sparkline · InspectableSparkline",
    example: "area",
    note: "Use Sparkline for a static cell. Use InspectableSparkline to let readers inspect individual samples.",
    rows: [
      aria,
      ["values", "Required", "Pass numbers or nulls in sample order, directly or as a signal."],
      ["variant", "Optional", "Choose line, area, bar, signed or status. Only Sparkline supports range."],
      ["index", "Optional", "Use a writable signal to share the inspected sample index."],
      ["onIndexChange", "Optional", "Receive the new index when the reader moves to another sample."],
    ],
  },
};

export function ChartReference({ slug }: { slug: FamilySlug }) {
  const { name, example, note, rows } = references[slug];
  return (
    <details class="min-w-0 rounded-xl border bg-card text-card-foreground">
      <summary class="cursor-pointer rounded-xl px-4 py-3 text-sm font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
        API reference <bdi class="ms-2 font-mono text-xs text-muted-foreground [overflow-wrap:anywhere]">{name}</bdi>
      </summary>
      <div id="chart-props" class="scroll-mt-32 border-t px-4 py-4 text-sm">
        <p class="max-w-prose">{note}</p>
        <table class="my-4 w-full table-fixed text-start text-xs leading-relaxed [overflow-wrap:anywhere] sm:text-sm">
          <caption class="sr-only">{name} key props</caption>
          <thead class="bg-muted text-muted-foreground">
            <tr>
              <th scope="col" class="w-1/4 p-2 text-start">
                Prop
              </th>
              <th scope="col" class="w-1/4 p-2 text-start">
                Requirement
              </th>
              <th scope="col" class="p-2 text-start">
                Usage
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([prop, requirement, use]) => (
              <tr key={prop} class="border-b align-top">
                <th scope="row" class="p-2 text-start font-medium">
                  <code dir="ltr">{prop}</code>
                </th>
                <td class="p-2 text-muted-foreground">{requirement}</td>
                <td class="p-2">{use}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <a class="rounded-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring" href={"#" + example}>
          View example
        </a>{" "}
        <span class="text-muted-foreground">Open Code or Data on the card.</span>
      </div>
    </details>
  );
}
