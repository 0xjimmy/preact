import { useComputed, useSignal } from "@preact/signals";
import { TrendChart, ToggleGroup, ToggleGroupItem, type TrendChartProps, type TrendLayer, type TrendRow } from "@0xjimmy/preact-ui-components";
import type { ChartExample } from "./contract";

type Samples = Record<string, readonly (number | null)[]>;
const days = [1, 2, 4, 5, 8, 10, 11, 14, 15, 17, 18, 19, 20, 22, 24, 26, 27, 28, 30];

function monthly(samples: Samples): TrendRow[] {
  return days.map((time, i) => ({ time, label: `Jun ${time}`, values: Object.fromEntries(Object.entries(samples).map(([key, values]) => [key, values[i] ?? null])) }));
}

function WindowedLine(props: TrendChartProps) {
  const period = useSignal("30");
  const range = useComputed(() => [31 - Number(period.value), 30] as const);
  return (
    <>
      <ToggleGroup
        class="mb-3"
        size="sm"
        variant="outline"
        aria-label="June range"
        value={period.value}
        onValueChange={(value) => {
          if (typeof value === "string" && value) period.value = value;
        }}
      >
        {[7, 14, 30].map((days) => (
          <ToggleGroupItem key={days} value={String(days)}>
            {days}d
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <TrendChart {...props} range={range} />
    </>
  );
}

function example(
  id: string,
  title: string,
  description: string,
  label: string,
  samples: Samples,
  layers: readonly TrendLayer[],
  layout: TrendChartProps["layout"] = "overlay",
): ChartExample {
  const rows = monthly(samples);
  const props = { label, data: rows, layers, layout };
  const keys = Object.keys(samples);
  return {
    id,
    title,
    description,
    render: () => (id === "line" ? <WindowedLine {...props} /> : <TrendChart {...props} />),
    code: `${layers.length > 1 ? 'import { useSignal } from "@preact/signals";\n' : ""}import { ChartSurface, TrendChart } from "@0xjimmy/preact-ui-components";

const data = [
${rows.map((row) => "  " + JSON.stringify(row) + ",").join("\n")}
];

export function Example() {
${layers.length > 1 ? "  const hidden = useSignal<readonly string[]>([]);\n" : ""}  return <ChartSurface axisScale><TrendChart${layers.length > 1 ? " hidden={hidden}" : ""} label="${label}" data={data}${layout === "overlay" ? "" : ' layout="' + layout + '"'} layers={[
${layers.map((layer) => "    " + JSON.stringify(layer) + ",").join("\n")}
  ]} /></ChartSurface>;
}`,
    data: {
      columns: ["Date", ...keys.map((key) => layers.find((l) => l.id === key)?.label ?? key)],
      rows: rows.map((row) => [row.label, ...keys.map((key) => row.values[key] ?? null)]),
    },
  };
}

const examples: readonly ChartExample[] = [
  example(
    "line",
    "Line",
    "Drag either axis or focus it and use the arrow keys. Click and scroll or pinch to zoom. Press 0 to reset.",
    "Daily visits in June",
    { visits: [38, 46, 41, 54, 58, 49, 55, 70, 68, 77, null, 65, 72, 60, 68, 80, 76, 94, 89] },
    [{ mark: "line", id: "visits", label: "Visits", dots: true }],
  ),
  example(
    "step",
    "Step",
    "The room limit holds steady until the next change.",
    "Room capacity in June",
    { seats: [20, 20, 32, 32, 28, 28, 40, 40, 36, 36, 36, 50, 50, 50, 42, 42, 56, 56, 60] },
    [{ mark: "step", id: "seats", label: "Seats", color: "var(--chart-2)" }],
  ),
  example(
    "area",
    "Area",
    "Read the daily number of parcels from a zero baseline.",
    "Daily parcels in June",
    { parcels: [28, 34, 23, 32, 48, 43, 60, 80, 75, 58, 41, 45, 38, 54, 52, 88, 67, 70, 83] },
    [{ mark: "area", id: "parcels", label: "Parcels" }],
  ),
  example(
    "band",
    "Forecast band",
    "The dashed forecast starts on June 19. The shaded region shows its 90% prediction interval.",
    "June orders and prediction interval",
    {
      actual: [36, 41, 40, 52, 46, 57, 45, 55, 52, 60, 68, 64],
      forecast: [null, null, null, null, null, null, null, null, null, null, null, 64, 66, 72, 71, 76, 77, 82, 84],
      low: [null, null, null, null, null, null, null, null, null, null, null, 64, 60, 62, 58, 59, 57, 60, 58],
      high: [null, null, null, null, null, null, null, null, null, null, null, 64, 72, 82, 84, 93, 97, 104, 110],
    },
    [
      { mark: "band", id: "interval", low: "low", high: "high", label: "90%", color: "var(--chart-2)" },
      { mark: "line", id: "actual", label: "Orders", color: "var(--chart-1)" },
      { mark: "line", id: "forecast", label: "Forecast", color: "var(--chart-2)", dashed: true },
    ],
  ),
  example(
    "stream",
    "Streamgraph",
    "Select a travel mode in the legend to hide or restore it. Compare the thickness of the remaining bands.",
    "June trips by transport",
    {
      bike: [15, 14, 20, 26, 28, 20, 12, 10, 18, 24, 34, 32, 28, 19, 13, 18, 26, 25, 22],
      bus: [16, 24, 28, 34, 17, 20, 26, 34, 39, 38, 23, 18, 16, 24, 32, 28, 18, 14, 10],
      rail: [4, 6, 8, 14, 24, 28, 18, 14, 22, 26, 28, 31, 25, 19, 16, 21, 18, 12, 8],
    },
    [
      { mark: "area", id: "bike", label: "Bike" },
      { mark: "area", id: "bus", label: "Bus" },
      { mark: "area", id: "rail", label: "Rail" },
    ],
    "stream",
  ),
  example(
    "panels",
    "Small multiples",
    "Move the cursor or use the arrow keys to compare three sites on one scale.",
    "Daily June visitors by site",
    {
      north: [42, 55, 61, 52, 68, 56, 64, 70, 64, 62, 56, 62, 54, 47, 58, 79, 84, 75, 80],
      west: [18, 21, 38, 29, 35, 48, 37, 32, 41, 23, 27, 36, 44, 42, 32, 46, 38, 34, 45],
      south: [28, 37, 32, 52, 72, 60, 66, 44, 35, 32, 54, 35, 46, 29, 36, 59, 63, 58, 76],
    },
    [
      { mark: "line", id: "north", label: "North" },
      { mark: "line", id: "west", label: "West" },
      { mark: "line", id: "south", label: "South" },
    ],
    "panels",
  ),
];
export default examples;
