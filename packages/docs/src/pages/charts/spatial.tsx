import { SpatialChart, type SpatialChartProps } from "@0xjimmy/preact-ui-components";
import type { ChartExample } from "./contract";

// Use the same survey for the raised mesh, the heatmap and the contour lines.
const heights = Array.from({ length: 11 }, (_, y) =>
  Array.from({ length: 15 }, (_, x) => {
    const west = 82 * Math.exp(-((x - 4) ** 2 + (y - 6) ** 2) / 10);
    const east = 54 * Math.exp(-((x - 10) ** 2 + (y - 4) ** 2) / 7);
    return Math.round(10 + west + east);
  }),
);
const survey = { columns: ["East (m)", "North (m)", "Height (m)"], rows: heights.flatMap((row, y) => row.map((z, x) => [x, y, z])) };

const detections = [
  [2, 4, 3],
  [2, 3, 4],
  [1, 4, 2],
  [4, 5, 2],
  [3, 2, 5],
  [2, 6, 3],
  [3, 4, 6],
  [4, 4, 4],
  [5, 5, 7],
  [6, 7, 8],
  [8, 6, 9],
  [9, 7, 8],
  [7, 6, 10],
  [7, 8, 7],
  [8, 8, 8],
  [9, 6, 10],
  [7, 4, 9],
  [8, 5, 11],
] as const;

const flight = Array.from({ length: 41 }, (_, second) => {
  const turn = (second * Math.PI) / 12;
  const radius = 20 - second / 4;
  return [Math.round(radius * Math.cos(turn)), Math.round(radius * Math.sin(turn)), second] as const;
});

const sampleRate = 80;
const vibration = Array.from({ length: 320 }, (_, i) => {
  const t = i / sampleRate;
  const strength = 0.08 + 0.82 * Math.exp(-((t - 1) ** 2) / 0.12) + 0.5 * Math.exp(-((t - 2.8) ** 2) / 0.25);
  return Math.round(100 * strength * Math.sin(2 * Math.PI * 9 * t)) / 100;
});
const arrivals = [6, 4, 2, 2, 3, 8, 21, 43, 62, 48, 34, 28, 42, 38, 31, 36, 54, 73, 64, 46, 33, 22, 14, 9];

function example(id: string, title: string, description: string, props: SpatialChartProps & { data: readonly unknown[] }, data: ChartExample["data"]): ChartExample {
  // Copy the exact inputs used for this preview, including all readings.
  const { data: rows, ...options } = props;
  const lines: string[] = [];
  const perLine = Array.isArray(rows[0]) ? 1 : 12;
  for (let i = 0; i < rows.length; i += perLine) {
    lines.push(
      rows
        .slice(i, i + perLine)
        .map((value) => JSON.stringify(value))
        .join(", "),
    );
  }
  return {
    id,
    title,
    description,
    data,
    render: () => <SpatialChart {...props} />,
    code: `import { SpatialChart } from "@0xjimmy/preact-ui-components";

const data = [
  ${lines.join(",\n  ")}
] as const;
const options = ${JSON.stringify(options, null, 2)} as const;

export default function Example() {
  return <SpatialChart {...options} data={data} />;
}`,
  };
}

const examples: readonly ChartExample[] = [
  example(
    "surface",
    "3D surface",
    "Drag or use the arrow keys to rotate the ridge. Each grid step is one metre.",
    { type: "surface", label: "Height of the ridge in metres", data: heights },
    survey,
  ),
  example(
    "scatter",
    "3D scatter",
    "Dashed lines show each bird’s altitude. Select XY plane to compare positions on the ground.",
    { type: "scatter", label: "Bird positions in metres", data: detections },
    { columns: ["East (m)", "North (m)", "Altitude (m)"], rows: detections },
  ),
  example(
    "trajectory",
    "3D trajectory",
    "Drag to rotate the flight path. The dashed line shows the drone’s ground track.",
    { type: "trajectory", label: "Drone position each second in metres", data: flight },
    { columns: ["Time (s)", "East (m)", "North (m)", "Altitude (m)"], rows: flight.map((point, t) => [t, ...point]) },
  ),
  example(
    "contour",
    "Contour map",
    "Point at the map or use the arrow keys to trace a height in metres.",
    { type: "contour", label: "Ridge height in metres", data: heights, levels: [20, 30, 40, 50, 60, 70, 80] },
    survey,
  ),
  example(
    "waveform",
    "Waveform",
    "Drag along the signal or use the arrow keys to inspect motor vibration at 80 samples per second.",
    { type: "waveform", label: "Motor acceleration in metres per second squared", data: vibration, sampleRate },
    { columns: ["Time (s)", "Acceleration (m/s²)"], rows: vibration.map((value, i) => [i / sampleRate, value]) },
  ),
  example(
    "polar",
    "Polar line",
    "Tap the plot or use the arrow keys to read hourly station arrivals clockwise from midnight.",
    { type: "polar", label: "Station arrivals by hour of day", data: arrivals, period: 24, unit: "h" },
    { columns: ["Hour", "Arrivals"], rows: arrivals.map((value, i) => [i, value]) },
  ),
];
export default examples;
