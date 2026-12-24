import { ChartSurface } from "../packages/ui/src/components/ui/charts/options";
import { expect, test } from "bun:test";
import { signal } from "@preact/signals";
import { render } from "preact-render-to-string";
import { TrendChart, type TrendRow } from "../packages/ui/src/components/ui/charts/trends";

const data: TrendRow[] = [1, 2, 4, 6, 7].map((time) => ({ time, label: "Day " + time, values: { count: time === 4 ? null : time, lower: time - 1 } }));
const line = [{ id: "count", label: "Count", mark: "line", dots: true }] as const;

test("the x axis preserves elapsed time and explicit gaps break a line", () => {
  const rows = [...data].reverse();
  const html = render(<TrendChart data={rows} layers={line} label="Visits" />);
  expect(html.match(/<path /g)).toHaveLength(2);
  expect([...html.matchAll(/cx="([^"]+)"/g)].map((m) => Number(m[1]))).toEqual([42, 93, 297, 348]);
  expect(rows[0]!.time).toBe(7);
});

test("a shared cursor follows the nearest raw date, including missing values", () => {
  const cursor = signal<number | null>(3.9);
  const range = signal<readonly [number, number]>([2, 7]);
  const plot = () => render(<TrendChart data={data} layers={line} label="Visits" cursor={cursor} range={range} />);
  expect(plot()).toContain('aria-valuetext="Day 4, Count missing"');
  expect(plot()).toContain('max="3"');
  expect(plot()).toMatch(/data-chart-reading[^>]*>.*>Day 4 .*Count .*—/);
  expect(plot()).not.toContain("Reset zoom");
  range.value = [6, 6];
  expect(plot()).toContain('aria-valuetext="Day 6, Count 6"');
  expect(plot()).toContain('cx="195"');
  expect(cursor.value).toBe(3.9);
  range.value = [8, 10];
  expect(plot()).toContain("No observations");
});

test("a missing upper or lower limit breaks a band. Gaps never become zero", () => {
  for (const [low, high] of [
    ["lower", "count"],
    ["count", "lower"],
  ] as const) {
    const svg = render(<TrendChart label="Interval" data={data} layers={[{ id: "band", mark: "band", label: "Interval", low, high }]} />);
    expect(svg.match(/Z" fill-opacity/g)).toHaveLength(2);
    expect(svg).not.toMatch(/NaN|Infinity|undefined/);
  }
});

test("a single series can be stepped, filled or drawn in panels", () => {
  const rows = signal<readonly TrendRow[]>(data);
  expect(render(<TrendChart label="Step" data={rows} layers={[{ mark: "step", label: "Count", id: "count" }]} />)).toContain("H93V");
  expect(render(<TrendChart label="Area" data={rows} layers={[{ mark: "area", label: "Count", id: "count" }]} />).match(/Z" fill-opacity/g)).toHaveLength(2);
  rows.value = [{ time: 2, label: "Two", values: { count: NaN } }];
  expect(render(<TrendChart label="Panel" data={rows} layers={line} layout="panels" />)).toContain("No observations");
});

test("centred streams break every layer at an incomplete stack", () => {
  const svg = render(
    <TrendChart
      label="Stream"
      layout="stream"
      data={data}
      layers={[
        { mark: "area", label: "Count", id: "count" },
        { mark: "area", label: "Lower", id: "lower" },
      ]}
    />,
  );
  expect(svg.match(/Z" fill-opacity/g)).toHaveLength(4);
  expect(svg).not.toMatch(/NaN|Infinity|undefined/);
});

test("panel clips and scale controls follow the viewport and surface settings", () => {
  const x = signal<readonly [number, number]>([2, 6]);
  const plot = (axes: boolean | "x" | "y") => (
    <TrendChart label="Calls" data={data} layout="panels" layers={[...line, { id: "lower", label: "Lower", mark: "line" }]} viewport={{ x, axes }} />
  );
  const view = (axes: boolean | "x" | "y") => render(<ChartSurface axisScale>{plot(axes)}</ChartSurface>);
  expect(render(plot(true))).not.toContain("data-chart-axis");
  expect(view(false)).not.toContain("data-chart-axis");
  expect(view("x").match(/data-chart-axis="x"/g)).toHaveLength(1);
  expect(view("x")).not.toContain('data-chart-axis="y"');
  expect(view("y").match(/data-chart-axis="y"/g)).toHaveLength(2);
  expect(view(true).match(/<clipPath /g)).toHaveLength(2);
  expect(view(true)).toContain('aria-valuetext="Day 6, Count 6, Lower 5"');
  x.value = [1, 7];
  expect(view(true)).not.toMatch(/clipPath|Reset zoom/);
});

const pair = [...line, { id: "lower", label: "Lower", mark: "area" }] as const;

test("legend controls remain available when all layers or all valid samples are hidden", () => {
  const hidden = signal<readonly string[]>(["count"]);
  const plot = () => render(<TrendChart label="Visits" data={data} layers={pair} hidden={hidden} />);
  expect(plot()).toContain('aria-valuetext="Day 7, Lower 6"');
  expect(plot()).toContain('stroke="var(--chart-2)"');
  expect(plot()).not.toContain('stroke="var(--chart-1)"');
  hidden.value = ["count", "lower"];
  expect(plot()).toContain("All series hidden");
  expect(plot().match(/aria-pressed="false"/g)).toHaveLength(2);
  hidden.value = ["lower"];
  const gap = render(<TrendChart label="Visits" data={data} layers={pair} hidden={hidden} range={[4, 4]} />);
  expect(gap).toContain("No observations");
  expect(gap).toContain('aria-label="Lower" aria-pressed="false"');
  hidden.value = [];
  expect(plot()).toContain('aria-valuetext="Day 7, Count 7, Lower 6"');
  expect(plot()).toContain('stroke="var(--chart-2)"');
});

test("local keys toggle multiple layers and area gradients are scoped to each chart", () => {
  const chart = () => <TrendChart label="Visits" data={data} layers={pair} />;
  const html = render(
    <>
      {chart()}
      {chart()}
    </>,
  );
  expect(html.match(/aria-pressed="true"/g)).toHaveLength(4);
  const ids = [...html.matchAll(/<linearGradient id="([^"]+)"/g)].map((match) => match[1]);
  expect(new Set(ids).size).toBe(2);
  for (const id of ids) expect(html).toContain(`fill="url(#${id})"`);
  expect(render(<TrendChart label="Visits" data={data} layers={line} />)).not.toContain("aria-pressed");
});

test("only complete, unzoomed paths opt into motion", () => {
  const x = signal<readonly [number, number]>([1, 7]);
  const rows = signal<readonly TrendRow[]>(data);
  const plot = () => render(<TrendChart label="Visits" data={rows} layers={line} viewport={{ x }} />);
  expect(plot()).not.toContain("motion-safe:transition-[");
  rows.value = data.filter((row) => row.time !== 4);
  expect(plot()).toContain("motion-safe:transition-[");
  x.value = [2, 6];
  expect(plot()).not.toContain("motion-safe:transition-[");
});
