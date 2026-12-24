import { expect, test } from "bun:test";
import { signal } from "@preact/signals";
import { ChartSurface } from "../packages/ui/src/components/ui/charts/options";
import { render } from "preact-render-to-string";
import { CompositionChart } from "../packages/ui/src/components/ui/charts/composition";
import examples from "../packages/docs/src/pages/charts/composition";

const parts = [
  { id: "a", label: "First", value: 1 },
  { id: "b", label: "Second", value: 3 },
];

test("composition examples expose exact readings and render deterministically", () => {
  expect(examples.map((item) => item.title)).toEqual(["Donut", "Pie", "Split bar", "Waffle", "Treemap", "Sunburst"]);
  for (const { render: Plot, data, code } of examples) {
    const html = render(<Plot />);
    expect(html).toEqual(render(<Plot />));
    expect(html).toContain('<svg role="img"');
    expect(html).not.toMatch(/NaN|Infinity/);
    expect(code).toContain('import { ChartSurface, CompositionChart } from "@0xjimmy/preact-ui-components"');
    expect(data.rows.length).toBeGreaterThan(0);
    for (const row of data.rows) expect(row).toHaveLength(data.columns.length);
  }
});

test("donut handles one complete circle, empty data, and replacement rows", () => {
  const data = signal(parts);
  const draw = () => render(<CompositionChart type="donut" data={data} label="Shares" />);
  expect(draw()).toContain(">4</text>");
  data.value = parts.slice(0, 1);
  expect(draw().match(/A96 96/g)).toHaveLength(2);
  expect(draw()).toContain("First · 1 · 100%");
  data.value = [0, -1, Infinity, NaN].map((value, i) => ({ id: String(i), label: String(i), value }));
  expect(draw()).toContain("No positive values");
  expect(draw()).not.toContain("<path");
});

test("split bar and treemap keep exact proportions and provide keyboard controls", () => {
  for (const type of ["split", "treemap"] as const) {
    const html = render(<CompositionChart type={type} data={parts} label="Shares" />);
    expect(html).toContain('width="78.5"');
    expect(html).toContain('width="235.5"');
    expect(html.match(/aria-pressed="false"/g)).toHaveLength(2);
  }
});

test("waffle assigns exactly 100 cells and uses source order to resolve ties", () => {
  const data = ["A", "B", "C"].map((id) => ({ id, label: id, value: 1 }));
  const html = render(<CompositionChart type="waffle" data={data} label="Thirds" />);
  const groups = Array.from(html.matchAll(/<g [^>]+>(.*?)<\/g>/g), (m) => m[1]!.match(/<rect/g)?.length);
  expect(groups).toEqual([34, 33, 33]);
  expect(html).toContain("A · 1 · 33.3%");
});

test("branches sum leaf weights and show children inside their parent", () => {
  const data = [
    { id: "group", label: "Group", children: parts },
    { id: "other", label: "Other", value: 4 },
  ];
  for (const type of ["sunburst", "treemap"] as const) {
    const html = render(<CompositionChart type={type} label="Tree" data={data} />);
    expect(html).toContain("Group · 4 · 50%");
    expect(html).toContain("Open group");
    expect(html).toContain("First · 1");
    expect(html.match(type === "sunburst" ? /<path /g : /<rect /g)).toHaveLength(4);
    expect(html).toContain('aria-label="Chart path"');
  }
});

test("disabling pins keeps branch navigation available without toggle semantics", () => {
  const html = render(
    <ChartSurface selection={false}>
      <CompositionChart label="Shares" type="treemap" data={[{ id: "g", label: "Group", children: parts }, ...parts]} />
    </ChartSurface>,
  );
  expect(html).toContain("Open group");
  expect(html).not.toContain("aria-pressed");
});

test("small treemap tiles keep their exact share in the legend and description", () => {
  const html = render(
    <CompositionChart
      type="treemap"
      label="Storage"
      data={[
        { id: "a", label: "A", value: 99 },
        { id: "b", label: "B", value: 1 },
      ]}
    />,
  );
  expect(html).toContain(">99%</text>");
  expect(html).not.toContain(">1%</text>");
  expect(html).toContain("<desc>B · 1 · 1%</desc>");
  expect(html).toContain("1 · 1%</span>");
});

test("split bar geometry follows the surface motion setting", () => {
  const html = render(
    <ChartSurface motion={false}>
      <CompositionChart type="split" label="Shares" data={parts} />
    </ChartSurface>,
  );
  expect(html).toContain("--plot-duration:0ms");
  expect(html.match(/<rect [^>]*motion-safe:transition-[^>]*--plot-duration/g)).toHaveLength(2);
});
