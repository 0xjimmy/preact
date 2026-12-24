import { useSignal } from "@preact/signals";
import { ComparisonChart, ToggleGroup, ToggleGroupItem, type ComparisonRow, type ComparisonSpec } from "@0xjimmy/preact-ui-components";
import type { ChartExample } from "./contract";

function example(id: string, title: string, description: string, label: string, spec: ComparisonSpec, samples: readonly (readonly [string, ...number[]])[]): ChartExample {
  const data: ComparisonRow[] = samples.map(([name, ...values]) => ({
    id: name.toLowerCase(),
    label: name,
    values: Object.fromEntries(spec.series.map((field, i) => [field.id, values[i]!])),
  }));
  const columns = ["Group", ...spec.series.map((s) => s.label)];
  return {
    id,
    title,
    description,
    render: () => (spec.mark === "stacked" ? <Stacked data={data} spec={spec} label={label} /> : <ComparisonChart data={data} spec={spec} label={label} />),
    code: `import { ComparisonChart } from "@0xjimmy/preact-ui-components";

const data = [
${data.map((row) => "  " + JSON.stringify(row) + ",").join("\n")}
];

export function Example() {
  return <ComparisonChart label="${label}" data={data}
    spec={{ mark: "${spec.mark}", series: [
${spec.series.map((field) => "      " + JSON.stringify(field) + ",").join("\n")}
    ] }} />;
}`,
    data: { columns, rows: samples },
  };
}

function Stacked({ data, spec, label }: { data: ComparisonRow[]; spec: ComparisonSpec; label: string }) {
  const mode = useSignal("Total");
  const share = mode.value === "Share";
  const rows = share
    ? data.map((row) => {
        const total = Object.values(row.values).reduce((a, b) => a + b, 0);
        return { ...row, values: Object.fromEntries(Object.entries(row.values).map(([k, v]) => [k, (100 * v) / total])) };
      })
    : data;
  return (
    <>
      <ToggleGroup
        size="sm"
        variant="outline"
        aria-label="Column units"
        value={mode.value}
        onValueChange={(value) => {
          if (typeof value === "string" && value) mode.value = value;
        }}
      >
        <ToggleGroupItem value="Total">Total</ToggleGroupItem>
        <ToggleGroupItem value="Share">Share (%)</ToggleGroupItem>
      </ToggleGroup>
      <ComparisonChart data={rows} spec={spec} label={share ? label + " in percent" : label} />
    </>
  );
}

const examples: readonly ChartExample[] = [
  example(
    "columns",
    "Columns",
    "Tap a column or use Tab to read the daily loan count.",
    "Library loans by weekday",
    { mark: "columns", series: [{ id: "count", label: "Books borrowed" }] },
    [
      ["Mon", 48],
      ["Tue", 65],
      ["Wed", 58],
      ["Thu", 82],
      ["Fri", 73],
      ["Sat", 96],
      ["Sun", 52],
    ],
  ),
  example(
    "ranked",
    "Ranked bars",
    "Read the busiest routes first. Each bar shows its passenger count.",
    "Passengers by route",
    { mark: "ranked", series: [{ id: "count", label: "Passengers", color: "var(--chart-2)" }] },
    [
      ["Harbour", 740],
      ["Airport", 920],
      ["Museum", 380],
      ["Stadium", 580],
      ["Gardens", 465],
    ],
  ),
  example(
    "grouped",
    "Grouped bars",
    "Select a channel in the legend to hide or show its visits.",
    "Visits by channel",
    {
      mark: "grouped",
      series: [
        { id: "desk", label: "In person" },
        { id: "web", label: "Online" },
      ],
    },
    [
      ["Jan", 45, 29],
      ["Feb", 38, 44],
      ["Mar", 62, 40],
      ["Apr", 56, 68],
      ["May", 80, 70],
      ["Jun", 66, 85],
    ],
  ),
  example(
    "stacked",
    "Stacked columns",
    "Show counts or shares of all orders. Select a channel to hide it.",
    "Orders by quarter",
    {
      mark: "stacked",
      series: [
        { id: "store", label: "Store" },
        { id: "web", label: "Online" },
        { id: "phone", label: "Phone" },
      ],
    },
    [
      ["Q1", 40, 32, 8],
      ["Q2", 45, 40, 15],
      ["Q3", 42, 66, 12],
      ["Q4", 56, 56, 48],
    ],
  ),
  example(
    "slope",
    "Slope chart",
    "Follow each branch from March to June to see changes in rank.",
    "Passes issued by branch",
    {
      mark: "slope",
      series: [
        { id: "start", label: "March" },
        { id: "end", label: "June" },
      ],
    },
    [
      ["West", 78, 52],
      ["East", 62, 81],
      ["North", 48, 30],
      ["South", 25, 65],
    ],
  ),
  example(
    "dumbbell",
    "Dumbbell",
    "Compare two survey scores. A longer line means a larger change.",
    "Survey scores out of 100",
    {
      mark: "dumbbell",
      series: [
        { id: "before", label: "Before" },
        { id: "after", label: "After", color: "var(--chart-3)" },
      ],
    },
    [
      ["Service", 65, 90],
      ["Clarity", 52, 78],
      ["Speed", 42, 76],
      ["Comfort", 81, 70],
      ["Access", 60, 72],
    ],
  ),
];
export default examples;
