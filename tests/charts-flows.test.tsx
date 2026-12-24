import { useMarkSelection } from "../packages/ui/src/components/ui/charts/mark-selection";
import { expect, test } from "bun:test";
import { signal } from "@preact/signals";
import { ChartSurface } from "../packages/ui/src/components/ui/charts/options";
import { render } from "preact-render-to-string";
import { FlowChart, type FlowSpec } from "../packages/ui/src/components/ui/charts/flows";

test("funnel widths start at zero and changes compare successive stages", () => {
  const html = render(
    <FlowChart
      label="Visitors"
      spec={{
        kind: "funnel",
        stages: [
          { id: "Entry", count: 100 },
          { id: "Shop", count: 25 },
          { id: "Cart", count: 0 },
        ],
      }}
    />,
  );
  expect(html).toContain('width="40.5"');
  expect(html).toContain("Shop · 25 (−75)");
  expect(html).toContain("Cart · 0 (−25)");
});

test("Sankey uses one scale for all transfers and keeps raw quantities in the selector", () => {
  const spec: FlowSpec = {
    kind: "sankey",
    stages: [["A"], ["B", "C"]],
    links: [
      { source: "A", target: "B", weight: 3 },
      { source: "A", target: "C", weight: 1 },
    ],
  };
  const focus = signal<string | null>(null);
  const plot = () => render(<FlowChart spec={spec} label="Sessions" focus={focus} />);
  const all = plot();
  expect(all.match(/<text [^>]*stroke="none"/g)).toHaveLength(3);
  expect(all).toContain("A · 4");
  expect(all).toContain("B · 3");
  expect(all).toContain("C · 1");
  const heights = [...all.matchAll(/<path d="[^"]+v([\d.]+)C/g)].map((match) => Number(match[1]));
  expect(heights).toHaveLength(2);
  expect(heights[0]).toBe(3 * heights[1]!);
  focus.value = "C";
  const selected = plot();
  expect(selected.match(/<path d="[^"]+"/g)).toEqual(all.match(/<path d="[^"]+"/g));
  expect(selected.match(/opacity="0.12"/g)).toHaveLength(1);
});

test("chords add each weight to both groups and exclude missing endpoints", () => {
  const html = render(
    <FlowChart
      label="Shared work"
      spec={{
        kind: "chord",
        groups: ["Web", "API", "Data"],
        links: [
          { source: "Web", target: "API", weight: 5 },
          { source: "Data", target: "API", weight: 2 },
          { source: "Web", target: "Missing", weight: 99 },
        ],
      }}
    />,
  );
  expect(html).toContain("API · 7");
  expect(html).toContain("Web · 5");
  expect(html).toContain("Data · 2");
  expect(html.match(/Q170 96/g)).toHaveLength(4);
  expect(html).not.toMatch(/Missing|NaN|Infinity/);
});

test("network focus stops at neighbours and branch focus follows the route without crossing into another parent", () => {
  const nodes = ["A", "B", "C", "D", "E"].map((id, i) => ({ id, x: i / 4, y: 0.5 }));
  const links = [
    { source: "A", target: "B" },
    { source: "B", target: "C" },
    { source: "C", target: "D" },
    { source: "E", target: "C" },
  ];
  const kind = signal<FlowSpec>({ kind: "network", nodes, links });
  const focus = signal<string | null>("B");
  const plot = () => render(<FlowChart label="Connections" spec={kind} focus={focus} />);
  expect(plot().match(/opacity="0.12"/g)).toHaveLength(2);
  kind.value = { kind: "branch", nodes, links };
  const branch = plot();
  expect(branch.match(/opacity="0.12"/g)).toHaveLength(1);
  expect(branch).toContain('opacity="0.28" font-weight="400"><desc>E');
});

test("nested spans use elapsed time on a single clock and preserve the supplied slow path", () => {
  const html = render(
    <FlowChart
      label="Trace"
      spec={{
        kind: "trace",
        unit: " ms",
        spans: [
          { id: "Load", start: 20, end: 120 },
          { id: "SQL", parent: "Load", start: 70, end: 95, critical: true },
        ],
      }}
    />,
  );
  expect(html).toContain("SQL · 25 ms · Slow path");
  expect(html).toMatch(/<rect x="212" [^>]*width="55"/);
  expect(html).toContain("20 ms");
  expect(html).toContain("120 ms");
});

test("flow selection and node emphasis can be disabled independently", () => {
  const focus = signal<string | null>("A");
  const plot = (
    <FlowChart
      label="Test"
      focus={focus}
      spec={{
        kind: "funnel",
        stages: [
          { id: "A", count: 2 },
          { id: "B", count: 1 },
        ],
      }}
    />
  );
  const plain = render(<ChartSurface outline={false}>{plot}</ChartSurface>);
  expect(plain).toContain('<option selected value="A">');
  expect(plain).not.toContain('font-weight="700"');
  const off = render(<ChartSurface selection={false}>{plot}</ChartSurface>);
  expect(off).toContain("<option selected value>Show all");
  expect(focus.value).toBe("A");
});

test("mark previews never replace the caller's pin and Escape clears both", () => {
  const pin = signal<string | null>("A");
  let inspect!: ReturnType<typeof useMarkSelection<null>>;
  function Probe() {
    inspect = useMarkSelection(null, pin);
    return null;
  }
  render(<Probe />);
  inspect.enter("B", { pointerType: "mouse" });
  expect(inspect.active.value).toBe("B");
  expect(pin.value).toBe("A");
  inspect.leave();
  expect(inspect.active.value).toBe("A");
  inspect.enter("B", { pointerType: "touch" });
  expect(inspect.active.value).toBe("A");
  inspect.toggle("B");
  expect(pin.value).toBe("B");
  inspect.toggle("B");
  expect(pin.value).toBeNull();
  inspect.choose("A");
  inspect.enter("B", { pointerType: "pen" });
  inspect.escape({ key: "Escape" });
  expect(inspect.active.value).toBeNull();
  expect(pin.value).toBeNull();

  pin.value = "A";
  render(
    <ChartSurface hover={false} selection={false}>
      <Probe />
    </ChartSurface>,
  );
  inspect.enter("B", { pointerType: "mouse" });
  expect(inspect.active.value).toBeNull();
  inspect.choose("B");
  expect(inspect.active.value).toBe("B");
  inspect.leave();
  inspect.toggle("B");
  inspect.escape({ key: "Escape" });
  expect(pin.value).toBe("A");
  expect(inspect.active.value).toBeNull();
});
