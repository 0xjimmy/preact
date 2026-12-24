import { expect, test } from "bun:test";
import examples from "../packages/docs/src/pages/charts/distributions";
import { signal } from "@preact/signals";
import { render } from "preact-render-to-string";
import { DistributionChart } from "../packages/ui/src/components/ui/charts/distributions";

const props = { label: "Queue", unit: "min" };
const group = { id: "a", label: "A" };

test("adjacent bins preserve widths, zero counts and external selection", () => {
  const bins = [
    { low: 0, high: 1, count: 0 },
    { low: 1, high: 4, count: 9 },
  ];
  const selection = signal("1–4");
  const plot = () => render(<DistributionChart {...props} kind="histogram" bins={bins} selection={selection} />);
  expect(plot()).toContain("<output>9 observations</output>");
  expect(plot()).toContain('width="204" height="126"');
  selection.value = "0–1";
  expect(plot()).toContain("<output>0 observations</output>");
  expect(plot()).toContain('width="68" height="0"');
});

test("box and interval summaries keep outliers separate from limits", () => {
  const limits = { ...group, low: 0, high: 8 };
  const box = render(<DistributionChart {...props} kind="box" rows={[{ ...limits, q1: 2, median: 4, q3: 6, outliers: [16] }]} />);
  expect(box).toContain('cx="302"');
  expect(box).toContain("limits 0–8");
  const interval = render(<DistributionChart {...props} kind="interval" rows={[{ ...limits, estimate: 4 }]} interval="90% CI" />);
  expect(interval).toContain('cx="185"');
  expect(interval).toContain("4 min · 90% CI 0–8");
});

test("density plots share quartiles and use different baselines", () => {
  const rows = [
    {
      ...group,
      n: 5,
      q1: 1,
      median: 2,
      q3: 3,
      density: [
        [0, 0],
        [2, 1],
        [4, 0],
      ],
    },
  ] as const;
  const plot = (kind: "violin" | "ridgeline") => render(<DistributionChart {...props} kind={kind} rows={rows} />);
  expect(plot("violin")).toContain("n=5 · Q1 / median / Q3  1 / 2 / 3 min");
  expect(plot("ridgeline")).toContain("185,0 68,0");
  expect(plot("violin")).not.toContain("185,0 68,0");
});

test("swarm keeps a constant measurement and separates duplicate dots", () => {
  const values = Array(24).fill(2);
  const plot = (values: number[]) => render(<DistributionChart {...props} kind="beeswarm" rows={[{ ...group, values }]} />);
  const dots = [...plot(values).matchAll(/<circle cx="185" cy="([^"]+)"/g)];
  expect(new Set(dots.map((m) => m[1])).size).toBe(24);
  expect(plot([])).toContain("No observations");
  expect(plot([NaN])).not.toMatch(/NaN|Infinity/);
});

test("a replacement bin array retains inspection by interval", () => {
  const bins = signal([
    { low: 0, high: 5, count: 10 },
    { low: 5, high: 10, count: 5 },
  ]);
  const selection = signal("5–10");
  const plot = () => render(<DistributionChart {...props} kind="histogram" bins={bins} selection={selection} />);
  expect(plot()).toContain("<output>5 observations</output>");
  bins.value = [{ low: 5, high: 10, count: 12 }];
  expect(plot()).toContain("<output>12 observations</output>");
  expect(plot()).toContain("motion-safe:duration-[var(--plot-duration,180ms)]");
  bins.value = [];
  expect(plot()).toContain("No observations");
});

test("the histogram demo and copyable example step through the same three days", () => {
  const { render: Plot, data, code } = examples.find((example) => example.id === "histogram")!;
  expect(render(<Plot />)).toContain("Next day");
  expect(code).toContain("bins={bins}");
  expect(code).toContain("Next day");
  for (const column of [2, 3, 4]) expect(data.rows.reduce((sum, row) => sum + Number(row[column]), 0)).toBe(100);
});

test("invalid summary values do not produce broken SVG marks", () => {
  const row = { ...group, low: 0, high: 10, q1: 2, median: 5, q3: 8 };
  expect(render(<DistributionChart {...props} kind="box" rows={[{ ...row, median: 9, outliers: [] }]} />)).not.toContain("<svg");
  expect(
    render(
      <DistributionChart
        {...props}
        kind="violin"
        rows={[
          {
            ...row,
            n: 3,
            density: [
              [0, 0],
              [5, NaN],
            ],
          },
        ]}
      />,
    ),
  ).not.toContain("<svg");
});
