import { expect, test } from "bun:test";
import { signal } from "@preact/signals";
import { ChartSurface } from "../packages/ui/src/components/ui/charts/options";
import { render } from "preact-render-to-string";
import { TimeGridChart, type TimeGridSpec } from "../packages/ui/src/components/ui/charts/time-grids";

test("heatmap cursor keeps row and column identity when rows change", () => {
  const cursor = signal<string | null>(JSON.stringify(["A", "Tue"]));
  const rows = [
    { id: "A", values: [20, 0] },
    { id: "B", values: [0, null] },
  ];
  const input = signal<TimeGridSpec>({ kind: "heatmap", unit: " calls", columns: ["Mon", "Tue"], rows });
  const plot = () => render(<TimeGridChart label="Calls" spec={input} cursor={cursor} />);
  expect(plot()).toContain('aria-valuenow="1" aria-valuetext="A · Tue · 0 calls"');
  input.value = { kind: "heatmap", unit: " calls", columns: ["Mon", "Tue"], rows: rows.toReversed() };
  expect(plot()).toContain('aria-valuenow="3" aria-valuetext="A · Tue · 0 calls"');
  cursor.value = JSON.stringify(["B", "Tue"]);
  expect(plot()).toContain('aria-valuetext="B · Tue · No data"');
});

test("calendar starts on the actual UTC day and keeps leap day distinct from missing readings", () => {
  const html = render(<TimeGridChart label="Activity" spec={{ kind: "calendar", start: "2024-02-28", unit: " jobs", values: [1, 0, null, 3, 4, 5] }} />);
  expect(html).toContain('aria-valuetext="2024-02-28 · 1 jobs"');
  expect(html).toContain("2024-02-29 · 0 jobs");
  expect(html).toContain("2024-03-01 · No data");
  expect(html).toContain('x="200" y="24" width="135" height="20"');
  expect(html.match(/<desc>/g)).toHaveLength(6);
});

test("retention leaves future periods outside the selectable cells", () => {
  const html = render(
    <TimeGridChart
      label="Retention"
      spec={{
        kind: "retention",
        unit: "%",
        columns: ["M0", "M1"],
        rows: [
          { id: "Jan", values: [100, null] },
          { id: "Feb", values: [100] },
        ],
      }}
    />,
  );
  expect(html).toContain("Jan · M1 · No data");
  expect(html).not.toContain("Feb · M1");
  expect(html).toContain('aria-valuemax="2"');
});

test("timeline distinguishes outage from lost telemetry and clips to the supplied clock", () => {
  const html = render(
    <TimeGridChart
      label="Uptime"
      spec={{
        kind: "timeline",
        unit: " h",
        ticks: [
          { at: 0, label: "Start" },
          { at: 12, label: "End" },
        ],
        states: ["Outage"],
        rows: [
          {
            id: "API",
            intervals: [
              { id: "lost", start: -2, end: 3, state: null },
              { id: "error", start: 3, end: 15, state: "Outage" },
            ],
          },
        ],
      }}
    />,
  );
  expect(html).toContain("API · -2–3 h · No data");
  expect(html).toContain("API · 3–15 h · Outage");
  expect(html).toContain('width="67.5"');
  expect(html).toContain('width="202.5"');
  expect(html).not.toContain("var(--chart-0)");
});

test("Gantt scales completed length by task duration", () => {
  const html = render(
    <TimeGridChart
      label="Plan"
      spec={{
        kind: "gantt",
        unit: " May",
        ticks: [
          { at: 1, label: "1" },
          { at: 9, label: "9" },
        ],
        tasks: [{ id: "Build", start: 3, end: 7, progress: 0.5 }],
      }}
    />,
  );
  expect(html).toContain("Build · 3–7 May · 50%");
  expect(html).toContain('width="133.4"');
  expect(html).toContain('width="66.7"');
});

test("horizon rows fold the remainder into a third band without drawing through a gap", () => {
  const html = render(
    <TimeGridChart label="Latency" spec={{ kind: "horizon", unit: " ms", columns: ["00", "01", "02"], band: 100, rows: [{ id: "API", values: [250, null, 0] }] }} />,
  );
  expect(html.match(/v-134h90/g)).toHaveLength(2);
  expect(html.match(/v-67h90/g)).toHaveLength(1);
  expect(html).toContain("API · 01 · No data");
  expect(html).toContain("API · 02 · 0 ms");
  expect(html).not.toMatch(/NaN|Infinity/);
});

test("grid outlines use only existing cells and leave the reading intact", () => {
  const cursor = signal<string | null>(JSON.stringify(["A", "Mon"]));
  const spec = {
    kind: "retention",
    columns: ["Mon", "Tue", "Wed"],
    rows: [
      { id: "A", values: [1, 2, 3] },
      { id: "B", values: [4] },
    ],
    unit: "%",
  } as const;
  const draw = (highlight: "cell" | "row" | "column" | "cross", outline = true) =>
    render(
      <ChartSurface highlight={highlight} outline={outline}>
        <TimeGridChart cursor={cursor} spec={spec} label="Calls" />
      </ChartSurface>,
    );
  for (const [mode, count] of [
    ["cell", 1],
    ["row", 3],
    ["column", 2],
    ["cross", 4],
  ] as const) {
    const path = draw(mode).match(/d="([^"]+)" data-chart-selection/)?.[1];
    expect(path?.match(/M/g)).toHaveLength(count);
  }
  expect(draw("cross", false)).toContain("<path d data-chart-selection");
  expect(draw("cross", false)).toContain('aria-valuetext="A · Mon · 1%"');
  cursor.value = null;
  expect(draw("cell")).toContain("<path d data-chart-selection");
});

test("retention keeps exact readings when a label would cross a cell edge", () => {
  const html = render(
    <TimeGridChart
      label="Active"
      spec={{ kind: "retention", unit: "%", columns: ["M0", "M1", "M2", "M3", "M4", "M5"], rows: [{ id: "May", values: [100, 0, null, 72.34567] }] }}
    />,
  );
  expect(html).toContain('role="slider"');
  expect(html.match(/<rect [^>]*><desc>/g)).toHaveLength(4);
  expect(html).toContain(">100%</text>");
  expect(html).toContain(">0%</text>");
  expect(html).toContain("<desc>May · M2 · No data</desc>");
  expect(html).toContain("<desc>May · M3 · 72.34567%</desc>");
  expect(html).not.toContain(">72.34567%</text>");
  expect(html).not.toContain("May · M4");
});
