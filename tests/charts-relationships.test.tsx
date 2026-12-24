import { expect, test } from "bun:test";
import { signal } from "@preact/signals";
import { render } from "preact-render-to-string";
import { RelationshipChart } from "../packages/ui/src/components/ui/charts/relationships";

const axes = { label: "Travel", x: ["km", 0, 8], y: ["min", 0, 20] } as const;
const rows = [
  { id: "A", x: 2, y: 5, size: 1 },
  { id: "B", x: 6, y: 15, size: 4 },
];

test("scatter inspection follows the supplied signal without moving points", () => {
  const selection = signal("A");
  const plot = () => render(<RelationshipChart {...axes} rows={rows} kind="scatter" selection={selection} />);
  const before = plot();
  expect(before).toContain("<output>2 km · 5 min</output>");
  selection.value = "B";
  expect(plot()).toContain("<output>6 km · 15 min</output>");
  expect(plot().match(/translate\([^)]+\)/g)).toEqual(before.match(/translate\([^)]+\)/g));
});

test("four times the bubble area doubles the radius and the key names the maximum", () => {
  const plot = render(<RelationshipChart {...axes} rows={rows} kind="bubble" sizeUnit="riders" />);
  expect(plot).toContain('r="6.5"');
  expect(plot).toContain('r="13"');
  expect(plot).toContain("4 riders");
  expect(render(<RelationshipChart {...axes} rows={[{ id: "N", x: 1, y: 2, size: -1 }]} kind="bubble" sizeUnit="riders" />)).not.toMatch(/NaN|Infinity|<circle/);
});

test("connected observations retain supplied time order and show direction", () => {
  const plot = render(<RelationshipChart {...axes} rows={[...rows].reverse()} kind="connected" />);
  expect(plot).toContain('points="226.5,58.5 103.5,107.5"');
  expect(plot.match(/rotate\(/g)).toHaveLength(1);
});

test("coincident samples count once each in the same hexagon", () => {
  const plot = render(<RelationshipChart {...axes} rows={[...rows, { id: "C", x: 6, y: 15 }]} kind="hex" />);
  expect(plot.match(/<polygon/g)).toHaveLength(2);
  expect(plot).toContain("2 of 3 near");
  expect(plot).toContain("1 of 3 near");
});

test("profiles keep input order and expose the filter controls only on parallel axes", () => {
  const data = { label: "Bike", axes: ["Ride", "Grip", "Range"], rows: [{ id: "A", scores: [70, 50, 20] }] };
  const radar = render(<RelationshipChart {...data} kind="radar" />);
  expect(radar).toContain("<output>Ride 70 · Grip 50 · Range 20</output>");
  const profile = radar.match(/<path [^>]*d="M160,([\d.]+) [^"]+Z"/);
  expect(Number(profile?.[1])).toBeCloseTo(41.3);
  expect(radar).not.toContain("Filter axis");
  const parallel = render(<RelationshipChart {...data} kind="parallel" />);
  expect(parallel).toContain('aria-label="Filter axis"');
  expect(parallel).toContain('aria-label="Minimum score"');
  expect(parallel).toContain('aria-label="Maximum score"');
  expect(render(<RelationshipChart {...data} rows={[]} kind="parallel" />)).toContain("No observations");
});

test("hidden profiles are excluded from inspection and retain their legend buttons", () => {
  const hidden = signal<readonly string[]>(["A"]);
  const selection = signal("A");
  const rows = signal([
    { id: "A", scores: [1, 2, 3] },
    { id: "B", scores: [4, 5, 6] },
  ]);
  const plot = () => render(<RelationshipChart label="Ratings" kind="parallel" axes={["X", "Y", "Z"]} rows={rows} hidden={hidden} selection={selection} />);
  expect(plot()).toContain("<output>X 4 · Y 5 · Z 6</output>");
  expect(plot()).toContain('aria-label="A" aria-pressed="false"');
  expect(plot()).toContain('aria-label="B" aria-pressed="true"');
  hidden.value = ["A", "B"];
  expect(plot()).toContain("No matches");
  hidden.value = [];
  rows.value = [rows.value[1]!, { id: "A", scores: [3, 2, 1] }];
  expect(plot()).toContain("<output>X 3 · Y 2 · Z 1</output>");
  expect(selection.value).toBe("A");
});
