import { read, RelationshipChart, type RelationshipChartProps } from "@0xjimmy/preact-ui-components";
import type { ChartExample } from "./contract";

function example(title: string, description: string, props: RelationshipChartProps, columns: readonly string[]): ChartExample {
  const { rows, ...options } = props;
  const sample = read(rows)
    .map((row) => "  " + JSON.stringify(row))
    .join(",\n");
  return {
    id: props.kind,
    title,
    description,
    render: () => <RelationshipChart {...props} />,
    code: `import { RelationshipChart } from "@0xjimmy/preact-ui-components";

const rows = [
${sample}
] as const;

const options = ${JSON.stringify(options, null, 2)} as const;

export default function Example() {
  return <RelationshipChart {...options} rows={rows} />;
}`,
    data: { columns, rows: read(rows).map((p) => ("scores" in p ? [p.id, ...p.scores] : "size" in p ? [p.id, p.x, p.y, p.size] : [p.id, p.x, p.y])) },
  };
}

const trips = [
  [8, 43],
  [2, 9],
  [2.5, 13],
  [3, 16],
  [3.5, 12],
  [4, 18],
  [4.5, 22],
  [5, 16],
  [5.5, 22],
  [6, 27],
  [6.5, 21],
  [7, 24],
  [7.5, 30],
  [8, 27],
  [8.5, 32],
  [9, 36],
  [9.5, 30],
  [10, 34],
  [10.5, 40],
  [11, 38],
] as const;
const routes = [
  { id: "Port", x: 2, y: 10, size: 40 },
  { id: "Bay", x: 4, y: 21, size: 160 },
  { id: "Park", x: 6, y: 18, size: 90 },
  { id: "Lake", x: 7, y: 33, size: 120 },
  { id: "Hill", x: 9, y: 28, size: 60 },
  { id: "City", x: 10.5, y: 39, size: 140 },
];
// Four nearby measurements per route, with extra trips on the busiest corridors.
const observations = trips.flatMap(([x, y], i) =>
  Array.from({ length: i % 3 === 0 ? 8 : 4 }, (_, j) => ({ id: `Ride ${i + 1}.${j + 1}`, x: Number((x + ((j % 4) - 1.5) * 0.3).toFixed(2)), y: y + ((j * 3) % 7) - 3 })),
);
const journeyAxes = { x: ["km", 0, 12], y: ["min", 0, 48] } as const;
const profiles = {
  axes: ["Range", "Grip", "Ride", "Speed", "Value"],
  rows: [
    { id: "Tour", scores: [94, 60, 88, 46, 78] },
    { id: "Trail", scores: [62, 95, 65, 58, 54] },
    { id: "Road", scores: [68, 48, 52, 96, 64] },
  ],
};
const examples: readonly ChartExample[] = [
  example(
    "Scatter",
    "Compare ride distance with journey time. Inspect the eight-kilometre trip that took 43 minutes.",
    { kind: "scatter", label: "Cycling distance and time", ...journeyAxes, rows: trips.map(([x, y], i) => ({ id: `Ride ${i + 1}`, x, y })) },
    ["Trip", "Distance (km)", "Time (min)"],
  ),
  example(
    "Bubble",
    "Each route has a typical distance and travel time. Circle area shows how many riders use the route.",
    { kind: "bubble", label: "Route distance, time and daily riders", ...journeyAxes, sizeUnit: "riders", rows: routes },
    ["Route", "Distance (km)", "Time (min)", "Riders"],
  ),
  example(
    "Connected scatter",
    "Follow the arrows from dawn to dusk. Each point pairs the air temperature with the number of bikes on the path.",
    {
      kind: "connected",
      label: "Temperature and hourly bike count",
      x: ["°C", 4, 24],
      y: ["bikes", 0, 80],
      rows: [
        { id: "06:00", x: 6, y: 8 },
        { id: "08:00", x: 8, y: 64 },
        { id: "10:00", x: 13, y: 46 },
        { id: "12:00", x: 18, y: 35 },
        { id: "14:00", x: 22, y: 43 },
        { id: "16:00", x: 20, y: 72 },
        { id: "18:00", x: 15, y: 56 },
        { id: "20:00", x: 11, y: 15 },
      ],
    },
    ["Hour", "Temperature (°C)", "Bikes"],
  ),
  example(
    "Hexagonal bins",
    "Darker cells contain more rides with similar distances and times. Select a cell to see the count.",
    { kind: "hex", label: "Ride counts by distance and time", ...journeyAxes, rows: observations },
    ["Trip", "Distance (km)", "Time (min)"],
  ),
  example(
    "Radar",
    "Compare bike ratings on five axes. The centre is zero and the outer ring is 100. Use the legend to hide or show each bike.",
    { kind: "radar", label: "Bike ratings out of 100", ...profiles },
    ["Bike", ...profiles.axes],
  ),
  example(
    "Parallel coordinates",
    "Each line follows one bike across five ratings. Filter a rating or use the legend to hide a bike.",
    {
      kind: "parallel",
      label: "Filter bike ratings",
      axes: profiles.axes,
      rows: [...profiles.rows, { id: "City", scores: [56, 54, 80, 38, 95] }, { id: "Sport", scores: [76, 73, 45, 85, 36] }, { id: "Cargo", scores: [84, 82, 70, 22, 58] }],
    },
    ["Bike", ...profiles.axes],
  ),
];
export default examples;
