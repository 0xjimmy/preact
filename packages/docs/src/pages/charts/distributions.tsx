import { useComputed, useSignal } from "@preact/signals";
import { DistributionChart, type DistributionChartProps } from "@0xjimmy/preact-ui-components";
import type { ChartExample } from "./contract";

function example(title: string, description: string, props: DistributionChartProps, data: ChartExample["data"]): ChartExample {
  return {
    id: props.kind,
    title,
    description,
    data,
    render: () => <DistributionChart {...props} />,
    code: `import { DistributionChart } from "@0xjimmy/preact-ui-components";

const plot = ${JSON.stringify(props, null, 2)} as const;

export default function Example() {
  return <DistributionChart {...plot} />;
}`,
  };
}

const journeys = [
  [3, 8, 17, 23, 21, 15, 9, 4],
  [1, 5, 10, 17, 24, 22, 13, 8],
  [5, 12, 23, 26, 16, 10, 6, 2],
];

function JourneyTimes() {
  const day = useSignal(0);
  const bins = useComputed(() => journeys[day.value]!.map((count, i) => ({ low: i * 5, high: (i + 1) * 5, count })));
  const label = useComputed(() => "Day " + (day.value + 1));
  return (
    <>
      <div class="flex items-center justify-between text-xs">
        <output>{label}</output>
        <button type="button" class="rounded-md border px-2 py-1" onClick={() => (day.value = (day.value + 1) % journeys.length)}>
          Next day
        </button>
      </div>
      <DistributionChart kind="histogram" label="Journey times in minutes" unit="min" bins={bins} />
    </>
  );
}

const histogram: ChartExample = {
  id: "histogram",
  title: "Histogram",
  description: "Step through three days of 100 journeys each. Select a five-minute bin to track its count.",
  render: JourneyTimes,
  data: {
    columns: ["From (min)", "To (min)", ...journeys.map((_, i) => "Day " + (i + 1))],
    rows: journeys[0]!.map((_, i) => [i * 5, (i + 1) * 5, ...journeys.map((day) => day[i]!)]),
  },
  code: `import { DistributionChart } from "@0xjimmy/preact-ui-components";
import { useComputed, useSignal } from "@preact/signals";

const journeys = ${JSON.stringify(journeys)};

export function Example() {
  const day = useSignal(0);
  const bins = useComputed(() => journeys[day.value]!.map((count, i) => ({
    low: i * 5, high: (i + 1) * 5, count
  })));
  return <>
    <output>Day {day.value + 1}</output>
    <button type="button" onClick={() => day.value = (day.value + 1) % journeys.length}>Next day</button>
    <DistributionChart kind="histogram" label="Journey times in minutes" unit="min" bins={bins} />
  </>;
}`,
};

const deliveries = [
  { id: "bike", label: "Bike", low: 9, q1: 14, median: 17, q3: 21, high: 26, outliers: [33] },
  { id: "van", label: "Van", low: 12, q1: 17, median: 21, q3: 26, high: 37, outliers: [40] },
  { id: "cargo", label: "Cargo", low: 15, q1: 21, median: 25, q3: 30, high: 39, outliers: [] },
];

const queues = [
  { id: "am", label: "08:00", values: [2, 3, 4, 4, 4, 5, 5, 6, 6, 6, 7, 7, 8, 9, 9, 10, 12] },
  { id: "noon", label: "12:00", values: [4, 6, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 12, 13, 14, 15, 16, 18, 18, 18] },
  { id: "pm", label: "16:00", values: [2, 3, 4, 4, 4, 5, 6, 6, 7, 8, 11, 12, 13, 13, 14, 14, 14, 15, 16, 17, 18] },
];
// The sorted samples have 4k+1 readings. Their quartiles fall on observed values.
const densities = queues.map(({ id, label, values }) => {
  const k = (values.length - 1) / 4;
  const density = Array.from({ length: 21 }, (_, minute) => {
    const weight = values.reduce((sum, v) => sum + Math.max(0, 2 - Math.abs(minute - v)), 0);
    return [minute, Number((weight / (4 * values.length)).toFixed(4))] as const;
  });
  return { id, label, n: values.length, q1: values[k]!, median: values[2 * k]!, q3: values[3 * k]!, density };
});
const densityData = {
  columns: ["Shift", "Count", "Q1 (min)", "Median (min)", "Q3 (min)", "Density at 0 to 20 min (1 min steps)"],
  rows: densities.map((d) => [d.label, d.n, d.q1, d.median, d.q3, d.density.map(([, v]) => v).join(", ")]),
};
const estimates = [
  { id: "north", label: "North", estimate: 68, low: 64, high: 72 },
  { id: "east", label: "East", estimate: 74, low: 69, high: 79 },
  { id: "south", label: "South", estimate: 65, low: 60, high: 70 },
  { id: "west", label: "West", estimate: 76, low: 72, high: 80 },
];
const examples: readonly ChartExample[] = [
  histogram,
  example(
    "Box and whiskers",
    "Compare delivery times. Whiskers end at the last readings within 1.5 interquartile ranges of the box. Circles mark outliers.",
    { kind: "box", label: "Delivery times in minutes", unit: "min", rows: deliveries },
    {
      columns: ["Mode", "Low (min)", "Q1", "Median", "Q3", "High", "Outliers"],
      rows: deliveries.map((d) => [d.label, d.low, d.q1, d.median, d.q3, d.high, d.outliers.join(", ") || null]),
    },
  ),
  example(
    "Violin",
    "Thicker sections show more frequent waits. Select a shift for its sample count and quartiles. The dot marks the median.",
    { kind: "violin", label: "Wait times in minutes by shift", unit: "min", rows: densities },
    densityData,
  ),
  example(
    "Beeswarm",
    "Each dot is one customer. Dots line up vertically when customers waited the same number of minutes.",
    { kind: "beeswarm", label: "Individual waits in minutes", unit: "min", rows: queues },
    { columns: ["Shift", "Customer", "Wait (min)"], rows: queues.flatMap((q) => q.values.map((v, i) => [q.label, i + 1, v])) },
  ),
  example(
    "Ridgeline",
    "Compare the morning peak with the two afternoon peaks. Each line shows the middle half of the waits on the same minute scale.",
    { kind: "ridgeline", label: "Wait density by shift", unit: "min", rows: densities },
    densityData,
  ),
  example(
    "Estimate and interval",
    "Dots show the share of residents who cycle. The capped lines show 95% confidence intervals.",
    { kind: "interval", label: "Cycling participation by district", interval: "95% CI", unit: "%", rows: estimates },
    { columns: ["District", "Estimate (%)", "Lower 95% (%)", "Upper 95% (%)"], rows: estimates.map((r) => [r.label, r.estimate, r.low, r.high]) },
  ),
];
export default examples;
