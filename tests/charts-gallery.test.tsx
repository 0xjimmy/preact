import { Chart } from "../packages/ui/src/components/ui/chart";
import { DashboardBlock } from "../packages/ui/src/components/blocks/dashboard-01";
import { test, expect } from "bun:test";
import { signal } from "@preact/signals";
import { ChartSurface, type ChartGuide } from "../packages/ui/src/components/ui/charts/options";
import { render } from "preact-render-to-string";
import { chartExamples } from "../packages/docs/bench/charts";
import { families } from "../packages/docs/src/pages/charts/contract";
import { ChartOverview } from "../packages/docs/src/pages/charts/gallery-previews";
import { ChartFamilyPage, installedExample } from "../packages/docs/src/pages/charts/gallery";

for (const [slug, title] of families) {
  test(title + " has six charts with distinct links, data and source", () => {
    const examples = chartExamples[slug];
    expect(examples).toHaveLength(6);
    expect(new Set(examples.map((e) => e.id)).size).toBe(6);
    const html = render(<ChartFamilyPage slug={slug} examples={examples} />);
    expect(html.match(/data-chart-example=/g)).toHaveLength(6);
    expect(html).toContain("bun run add chart-" + slug);
    expect(html).not.toMatch(/NaN|Infinity/);
    expect(html.match(/<select\b/g)?.length).toBe(html.match(/data-slot="native-select-control"/g)?.length);
    for (const example of examples) {
      expect(example.data.rows.length).toBeGreaterThan(0);
      expect(example.data.rows.every((row) => row.length === example.data.columns.length)).toBe(true);
      expect(example.code).toContain("@0xjimmy/preact-ui-components");
      const code = installedExample(example.code, slug);
      expect(code).toContain(`from "@/components/ui/charts/${slug}"`);
      if (code.includes("<ChartSurface")) expect(code).toContain('import { ChartSurface } from "@/components/ui/charts/options"');
      expect(html).toContain('href="#' + example.id + '"');
    }
  });
}

test("The overview links each live preview to its family without the old chart tabs", () => {
  const html = render(<ChartOverview />);
  const cards = html.split('data-chart-family="').slice(1);
  expect(cards).toHaveLength(families.length);
  for (const [i, [id]] of families.entries()) {
    const card = cards[i]!;
    expect(card.startsWith(id + '"')).toBe(true);
    expect(card).toContain('href="/charts/' + id + '"');
    expect(card).toContain('data-slot="chart-surface"');
    expect(card).toContain('data-slot="chart-tooltip"');
    expect(card.split('data-slot="chart-surface"')[1]).toContain("<svg");
  }
  expect(html).not.toMatch(/NaN|Infinity|role="tablist"|data-slot="chart-example"/);
});

test("Guide settings accept signals independently of the tooltip", () => {
  const guide = signal<ChartGuide>("auto");
  for (const mode of ["auto", "always", "off"] as const) {
    guide.value = mode;
    const html = render(
      <ChartSurface guide={guide} tooltip={false}>
        <svg />
      </ChartSurface>,
    );
    expect(html).toContain('data-guide="' + mode + '"');
    expect(html).not.toContain('data-slot="chart-tooltip"');
  }
});

test("Chart preserves categorical data, labels and display controls with the gallery plots", () => {
  const data = signal([
    { month: "Jan", visits: 0 },
    { month: "Feb", visits: 23 },
  ]);
  for (const type of ["line", "area", "bar"] as const) {
    const html = render(
      <Chart data={data} xKey="month" series={[{ key: "visits", label: "Visitors", color: "tomato" }]} type={type} height={180} showGrid={false} showLegend={false} />,
    );
    expect(html).toContain('data-slot="chart-surface"');
    expect(html).toContain(type === "bar" ? 'data-slot="comparison-chart"' : 'data-slot="trend-chart"');
    expect(html).toContain("Visitors chart");
    expect(html).toContain("tomato");
    expect(html).toContain("--chart-height:180");
    expect(html).toContain("--plot-grid:0");
    expect(html).not.toMatch(/NaN|Infinity/);
  }
});

test("DashboardBlock accepts a table without visitor observations", () => {
  const html = render(<DashboardBlock />);
  expect(html).toContain("No observations");
  expect(html).toContain("<table");
  expect(html).not.toContain("chart-placeholder");
});
