import { expect, test } from "bun:test";
import { signal } from "@preact/signals";
import { ChartSurface } from "../packages/ui/src/components/ui/charts/options";
import { render } from "preact-render-to-string";
import { GeographyChart, type GeographySpec } from "../packages/ui/src/components/ui/charts/geography";
import examples from "../packages/docs/src/pages/charts/geography";

const land = [
  {
    id: "a",
    outline: [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ],
  },
] as const;
const west = { at: [-1, 0], tag: "West" } as const;
const east = { at: [1, 0], tag: "East" } as const;
const rows = [
  { id: "a", label: "A", value: 16, ...west },
  { id: "b", label: "B", value: 4, ...east },
] as const;
const draw = (spec: GeographySpec) => render(<GeographyChart label="Test" spec={spec} />);

test("the six geography examples include every reading and render deterministically", () => {
  expect(examples.map((item) => item.title)).toEqual(["Choropleth", "Symbol map", "Route map", "Wind rose", "Vector field", "Globe"]);
  for (const example of examples) {
    const html = render(<>{example.render()}</>);
    expect(render(<>{example.render()}</>)).toBe(html);
    expect(html).not.toMatch(/NaN|Infinity|undefined|type="range"|<title>/);
    expect(html).toContain("data-chart-reading");
    expect(html).not.toContain("transition:opacity");
    if (["route", "rose", "globe"].includes(example.id)) expect(html).toContain("motion-safe:transition-opacity");
    expect(html.match(/<option /g)).toHaveLength(example.data.rows.length + 1);
    expect(example.data.rows.every((row) => row.length === example.data.columns.length)).toBe(true);
    expect(example.code).toContain('from "@0xjimmy/preact-ui-components"');
  }
  const rose = examples.find((example) => example.id === "rose")!;
  expect(rose.data.rows.reduce((sum, row) => sum + Number(row[2]), 0)).toBe(100);
});

test("a fixed colour scale and area scale keep distinct meanings", () => {
  const map = draw({ kind: "choropleth", land, rows: [rows[0]], domain: [0, 32], unit: "%" });
  expect(map).toContain('fill-opacity="0.56"');
  const symbols = draw({ kind: "symbol", land, rows, unit: "visits" });
  expect(symbols).toMatch(/<circle cx="70" cy="90" r="14"/);
  expect(symbols).toMatch(/<circle cx="230" cy="90" r="7"/);
  expect(draw({ kind: "symbol", land, rows: [{ ...rows[0], value: 0 }], unit: "visits" })).not.toMatch(/NaN|Infinity/);
});

test("route arrows reverse and bearings rotate clockwise from north", () => {
  const route = (from: typeof west | typeof east, to: typeof west | typeof east) =>
    draw({ kind: "route", land, rows: [{ id: "trip", label: "Trip", value: 1, from, to }], unit: "trips" });
  expect(route(west, east)).toContain("rotate(0)");
  expect(route(east, west)).toContain("rotate(180)");
  const vectors = draw({
    kind: "vector",
    rows: [
      { ...rows[0], bearing: 90 },
      { ...rows[1], bearing: 270, value: 0 },
    ],
    unit: "kn",
  });
  expect(vectors).toContain("M22 10V170M278 10V170M10 90H290");
  expect(vectors).toContain("rotate(90)");
  expect(vectors).toContain("M0 12.5V-12.5");
  expect(vectors).toContain('circle r="2"');
});

test("selection is independent, with a read-only fallback for unknown IDs", () => {
  const selection = signal("b");
  const view = () => render(<GeographyChart label="Plan" selection={selection} spec={{ kind: "symbol", land, rows, unit: "visits" }} />);
  expect(view()).toContain('<option selected value="b">');
  selection.value = "missing";
  expect(view()).toContain('<option selected value="a">');
  expect(selection.value).toBe("missing");
  expect(draw({ kind: "rose", rows: [], unit: "%", sectorDegrees: 45 })).toContain("No readings");
});

test("the globe hides far-side coastlines and arcs but keeps every route available", () => {
  const route = { id: "pacific", label: "Pacific crossing", value: 7, from: { at: [170, 0], tag: "Start" }, to: { at: [-170, 0], tag: "Finish" } } as const;
  const globe = (longitude: number) => draw({ kind: "globe", longitude, land, rows: [route], unit: "trips" });
  const front = globe(0),
    back = globe(180);
  expect(front).toContain("Pacific crossing · 7 trips");
  expect(front).not.toContain("<desc>Start</desc>");
  expect(front).toContain('d="M148.5,88.5');
  expect(back).not.toContain('d="M148.5,88.5');
  expect(back).toContain("<desc>Start</desc>");
  expect(back).toContain("<desc>Finish</desc>");
  expect(back).toContain('d="M135.07,90L');
  expect(back).toContain('aria-label="Test. Central longitude"');
  expect(back).toContain('role="slider"');
  expect(back).toContain('aria-valuetext="180°W"');
  expect(back).toContain('data-chart-mark="pacific"');
  expect(back).not.toMatch(/NaN|Infinity/);
});

test("a map can hide the outline or ignore a pin without changing the shared selection", () => {
  const selection = signal("b");
  const plot = <GeographyChart label="Plan" selection={selection} spec={{ kind: "symbol", land, rows, unit: "visits" }} />;
  const plain = render(<ChartSurface outline={false}>{plot}</ChartSurface>);
  expect(plain).toContain('<option selected value="b">');
  expect(plain).not.toContain('stroke-width="var(--plot-stroke');
  const off = render(<ChartSurface selection={false}>{plot}</ChartSurface>);
  expect(off).toContain("<option selected value>Show all");
  expect(selection.value).toBe("b");
});
