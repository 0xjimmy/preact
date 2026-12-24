import { expect, test } from "bun:test";
import { signal } from "@preact/signals";
import { render } from "preact-render-to-string";
import { ChartSurface } from "../packages/ui/src/components/ui/charts/options";
import { ComparisonChart, type ComparisonRow } from "../packages/ui/src/components/ui/charts/comparison";

const a = { id: "a", label: "Before" },
  b = { id: "b", label: "After" };
const data: ComparisonRow[] = [
  { id: "west", label: "West", values: { a: 5, b: -5 } },
  { id: "east", label: "East", values: { a: 10, b: 5 } },
];

test("ranked bars sort display rows without changing the source", () => {
  const html = render(<ComparisonChart label="Rank" data={data} spec={{ mark: "ranked", series: [a] }} />);
  expect(html.indexOf("East")).toBeLessThan(html.indexOf("West"));
  expect(data[0]!.id).toBe("west");
  expect(html).toContain('aria-label="West, Before 5"');
});

test("stacks separate positive and negative amounts at zero", () => {
  const html = render(<ComparisonChart label="Stacked" data={data.slice(0, 1)} spec={{ mark: "stacked", series: [a, b] }} />);
  expect(html).toContain('y="16" height="65"');
  expect(html).toContain('y="81" height="65"');
  expect(html).toContain('aria-label="West, Before 5, After -5"');
});

test("paired marks expose both readings and omit incomplete pairs", () => {
  const rows = signal<readonly ComparisonRow[]>(data);
  for (const mark of ["slope", "dumbbell"] as const) {
    const html = render(<ComparisonChart label="Pair" data={rows} spec={{ mark, series: [a, b] }} />);
    expect(html.match(/<circle /g)).toHaveLength(4);
    expect(html).toContain('aria-label="East, Before 10, After 5"');
  }
  rows.value = [{ id: "unknown", label: "Unknown", values: { a: 3, b: NaN } }];
  expect(render(<ComparisonChart label="Pairs" data={rows} spec={{ mark: "grouped", series: [a, b] }} />)).toContain("No observations");
});

test("a shared cursor uses stable category IDs even when the display order changes", () => {
  const cursor = signal<string | null>("west");
  const plot = () => render(<ComparisonChart label="Rank" data={data} spec={{ mark: "ranked", series: [a] }} cursor={cursor} />);
  expect(plot()).toMatch(/data-chart-reading[^>]*>.*>West /);
  cursor.value = "east";
  expect(plot()).toMatch(/data-chart-reading[^>]*>.*>East /);
});

test("hover can be disabled while keyboard readings remain available", () => {
  const plot = (hover: boolean) =>
    render(
      <ChartSurface hover={hover}>
        <ComparisonChart label="Rank" data={data} spec={{ mark: "ranked", series: [a] }} />
      </ChartSurface>,
    );
  expect(plot(true)).toContain("data-hover=");
  const html = plot(false);
  expect(html).not.toContain("data-hover=");
  expect(html).toContain("<desc>West, Before 5</desc>");
  expect(html).not.toContain("<title>");
  expect(html).toMatch(/tabindex="0" role="button"/i);
});

test("legend visibility changes stacks and grouped bars without changing series colours", () => {
  const hidden = signal<readonly string[]>(["a"]);
  for (const mark of ["grouped", "stacked"] as const) {
    const plot = () => render(<ComparisonChart label="Visits" data={data} spec={{ mark, series: [a, b] }} hidden={hidden} />);
    hidden.value = ["a"];
    expect(plot()).toContain('aria-label="Before" aria-pressed="false"');
    expect(plot()).toContain('aria-label="East, After 5"');
    expect(plot().match(/<rect [^>]*fill="var\(--chart-2\)"/g)).toHaveLength(2);
    hidden.value = ["a", "b"];
    expect(plot()).toContain("No visible series");
    expect(plot()).not.toMatch(/<rect|NaN|Infinity/);
    expect(plot().match(/<button [^>]*aria-pressed="false"/g)).toHaveLength(2);
    hidden.value = [];
    expect(plot()).toContain('aria-label="East, Before 10, After 5"');
  }
});

test("selection and mark outlines can be disabled separately", () => {
  const cursor = signal<string | null>("west");
  const plot = (selection: boolean, outline: boolean) =>
    render(
      <ChartSurface selection={selection} outline={outline}>
        <ComparisonChart label="Rank" data={data} spec={{ mark: "ranked", series: [a] }} cursor={cursor} />
      </ChartSurface>,
    );
  expect(plot(true, true)).toContain('data-pinned="true"');
  expect(plot(true, false)).toContain('aria-pressed="true"');
  expect(plot(true, false)).not.toContain("data-pinned=");
  expect(plot(false, true)).not.toContain("aria-pressed=");
  expect(cursor.value).toBe("west");
});
