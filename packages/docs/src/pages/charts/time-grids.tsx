import { TimeGridChart, type TimeGridSpec } from "@0xjimmy/preact-ui-components";
import type { ChartExample } from "./contract";

function table(spec: TimeGridSpec): ChartExample["data"] {
  switch (spec.kind) {
    case "calendar":
      return {
        columns: ["UTC date", "Commits"],
        rows: spec.values.map((value, i) => [new Date(Date.parse(spec.start + "T00:00:00Z") + i * 86400000).toISOString().slice(0, 10), value]),
      };
    case "timeline":
      return {
        columns: ["Region", "From (UTC hour)", "To (UTC hour)", "State"],
        rows: spec.rows.flatMap((row) => row.intervals.map((item) => [row.id, item.start, item.end, item.state ?? "No data"])),
      };
    case "gantt":
      return { columns: ["Task", "Start (May)", "End (May)", "Complete (%)"], rows: spec.tasks.map((task) => [task.id, task.start, task.end, Math.round(task.progress * 100)]) };
    default:
      return {
        columns: [spec.kind === "retention" ? "Cohort (%)" : spec.kind === "horizon" ? "Service (ms)" : "Day (calls)", ...spec.columns],
        rows: spec.rows.map((row) => [row.id, ...spec.columns.map((_, i) => (i >= row.values.length ? "Future" : (row.values[i] ?? null)))]),
      };
  }
}

function example(id: string, title: string, description: string, label: string, spec: TimeGridSpec): ChartExample {
  return {
    id,
    title,
    description,
    data: table(spec),
    render: () => <TimeGridChart label={label} spec={spec} />,
    code: `import { ChartSurface, TimeGridChart, type TimeGridSpec } from "@0xjimmy/preact-ui-components";

const spec: TimeGridSpec = ${JSON.stringify(spec, null, 2)};

export function Example() {
  return (
    <ChartSurface hover selection outline highlight="cell">
      <TimeGridChart label=${JSON.stringify(label)} spec={spec} />
    </ChartSurface>
  );
}`,
  };
}

const examples: readonly ChartExample[] = [
  example(
    "heatmap",
    "Heatmap",
    "Compare support calls by weekday and hour. Use the arrow keys to read a cell. Press Enter to pin it or Escape to clear it.",
    "Support calls by weekday and hour",
    {
      kind: "heatmap",
      unit: " calls",
      domain: [0, 50],
      columns: ["08", "09", "10", "11", "12", "13", "14", "15", "16"],
      rows: [
        { id: "Mon", values: [9, 23, 39, 48, 30, 19, 32, 27, 14] },
        { id: "Tue", values: [5, 17, 25, 32, 23, 10, 33, 23, 11] },
        { id: "Wed", values: [7, 19, 27, 21, 12, 15, 28, 30, 12] },
        { id: "Thu", values: [4, 18, 29, 23, 20, 19, 35, 42, 26] },
        { id: "Fri", values: [3, 11, 18, 17, 7, 6, 13, 8, 0] },
      ],
    },
  ),
  example("calendar", "Calendar heatmap", "Each column starts on Monday in UTC. A pale cell means zero commits. A slash means no data.", "Daily commits in April and May 2026", {
    kind: "calendar",
    unit: " commits",
    start: "2026-04-01",
    values: [
      4,
      6,
      3,
      0,
      0,
      3,
      2,
      7,
      4,
      0,
      1,
      0,
      6,
      8,
      11,
      5,
      7,
      0,
      2,
      7,
      null,
      null,
      9,
      4,
      0,
      0,
      3,
      5,
      6,
      9,
      6,
      1,
      0,
      4,
      8,
      13,
      11,
      4,
      0,
      0,
      1,
      2,
      5,
      3,
      8,
      2,
      0,
      2,
      7,
      9,
      6,
      3,
      1,
      0,
      8,
      12,
      7,
      4,
      1,
      0,
      0,
    ],
  }),
  example(
    "retention",
    "Retention triangle",
    "Read across each signup month to see the percentage still active. Blank cells are future months.",
    "Monthly user retention by signup month",
    {
      kind: "retention",
      unit: "%",
      domain: [0, 100],
      columns: ["M0", "M1", "M2", "M3", "M4", "M5"],
      rows: [
        { id: "Jan", values: [100, 78, 63, 51, 45, 41] },
        { id: "Feb", values: [100, 66, 55, 46, 39] },
        { id: "Mar", values: [100, 71, 65, 61] },
        { id: "Apr", values: [100, 82, 73] },
        { id: "May", values: [100, 88] },
        { id: "Jun", values: [100] },
      ],
    },
  ),
  example("timeline", "State timeline", "Track service status over 24 hours in UTC. Dashed gaps show when monitoring stopped.", "Regional service status by UTC hour", {
    kind: "timeline",
    unit: " h",
    states: ["Online", "Slow", "Outage"],
    ticks: [0, 6, 12, 18, 24].map((at) => ({ at, label: String(at).padStart(2, "0") })),
    rows: [
      {
        id: "Tokyo",
        intervals: [
          { id: "a", start: 0, end: 7, state: "Online" },
          { id: "b", start: 7, end: 10, state: "Slow" },
          { id: "c", start: 10, end: 24, state: "Online" },
        ],
      },
      {
        id: "Sydney",
        intervals: [
          { id: "a", start: 0, end: 5, state: "Online" },
          { id: "b", start: 5, end: 9, state: null },
          { id: "c", start: 9, end: 15, state: "Online" },
          { id: "d", start: 15, end: 17, state: "Outage" },
          { id: "e", start: 17, end: 24, state: "Online" },
        ],
      },
      {
        id: "London",
        intervals: [
          { id: "a", start: 0, end: 14, state: "Online" },
          { id: "b", start: 14, end: 17, state: "Slow" },
          { id: "c", start: 17, end: 19, state: "Outage" },
          { id: "d", start: 19, end: 24, state: "Online" },
        ],
      },
      {
        id: "Denver",
        intervals: [
          { id: "a", start: 0, end: 3, state: null },
          { id: "b", start: 3, end: 20, state: "Online" },
          { id: "c", start: 20, end: 24, state: "Slow" },
        ],
      },
    ],
  }),
  example("gantt", "Gantt", "Compare the planned dates in May. The solid part of each bar shows progress.", "Release schedule for May", {
    kind: "gantt",
    unit: " May",
    ticks: [1, 8, 15, 22, 29].map((at) => ({ at, label: String(at) })),
    tasks: [
      { id: "Plan", start: 1, end: 6, progress: 1 },
      { id: "Design", start: 4, end: 13, progress: 1 },
      { id: "Build", start: 9, end: 21, progress: 0.65 },
      { id: "Test", start: 16, end: 25, progress: 0.2 },
      { id: "Ship", start: 25, end: 29, progress: 0 },
    ],
  }),
  example(
    "horizon",
    "Horizon rows",
    "Each darker band adds 100 ms to the response time. Inspect a 30-minute period for its exact value.",
    "Service response time by half hour in UTC",
    {
      kind: "horizon",
      band: 100,
      unit: " ms",
      columns: Array.from({ length: 24 }, (_, i) => String(8 + Math.floor(i / 2)).padStart(2, "0") + (i % 2 ? "30" : "00")),
      rows: [
        { id: "Search", values: [17, 20, 34, 56, 94, 127, 168, 173, 147, 87, 55, 63, 81, 99, 74, 61, 58, 45, 32, 27, 42, 65, 85, 35] },
        { id: "Feed", values: [27, 39, 42, 45, 38, 62, 74, 82, 137, 182, 224, 265, 284, 253, 181, 128, 70, 56, 38, 45, 58, 71, 55, 47] },
        { id: "Orders", values: [43, 61, 77, 82, 93, 84, 59, 43, 64, 73, 99, 115, 143, 108, 82, 57, 78, 134, 208, 251, 217, 156, 92, 63] },
        { id: "Cache", values: [12, 15, 28, 41, 20, 18, 31, 16, 22, 28, 64, 72, 91, 63, 42, 29, 31, 20, 15, 20, 37, 49, 31, 21] },
      ],
    },
  ),
];
export default examples;
