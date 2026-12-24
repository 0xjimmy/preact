import { expect, test } from "bun:test";
import { computed, signal } from "@preact/signals";
import { render } from "preact-render-to-string";
import { TargetChart } from "../packages/ui/src/components/ui/charts/targets";
import examples from "../packages/docs/src/pages/charts/targets";

const rows = [
  { id: "loss", label: "Left", value: -30 },
  { id: "gain", label: "Arrived", value: 60 },
];

test("all six target examples include labelled plots and copyable imports", () => {
  expect(examples.map(({ title }) => title)).toEqual(["Waterfall", "Diverging bars", "Bullet", "Gauge", "Activity rings", "Segmented meter"]);
  for (const { render: Plot, code, data } of examples) {
    const html = render(<Plot />);
    expect(html).toEqual(render(<Plot />));
    expect(html).toMatch(/role="(img|slider)" aria-label=/);
    expect(html).not.toMatch(/Infinity|NaN/);
    expect(code).toContain('import { TargetChart } from "@0xjimmy/preact-ui-components"');
    expect(data.rows.length).toBeGreaterThan(0);
    for (const row of data.rows) expect(row.length).toBe(data.columns.length);
  }
});

test("waterfall crosses zero and links each balance to the next contribution", () => {
  const html = render(<TargetChart type="waterfall" label="Counts" unit="people" initial={10} data={rows} />);
  expect(html).toContain("Left · -30 people · Balance -20");
  expect(html).toContain("Arrived · +60 people · Balance 40");
  expect(html).toContain("End · 40 people");
  expect(html.match(/stroke-dasharray="3 2"/g)).toHaveLength(3);
  expect(html).toContain('y="26" width="51.2" height="116"');
});

test("diverging bars share the same scale on both sides of zero", () => {
  const html = render(<TargetChart type="diverging" label="Counts" unit="people" data={rows} />);
  expect(html).toContain('x="129" y="-10" width="45"');
  expect(html).toContain('x="174" y="-10" width="90"');
});

test("a writable target moves the tick and updates distance on a fixed scale", () => {
  const target = signal(75);
  const draw = () => render(<TargetChart type="bullet" label="Output" unit="kg" value={60} thresholds={[30, 50]} target={target} max={100} />);
  const first = draw();
  expect(first).toContain("15 kg below target");
  expect(first).toContain('x1="236"');
  expect(first).toContain('role="slider"');
  target.value = 50;
  const next = draw();
  expect(next).toContain("10 kg above target");
  expect(next).toContain('x1="160"');
  expect(next.match(/<rect[^>]+>/g)).toEqual(first.match(/<rect[^>]+>/g));
});

test("a read-only warning leaves the meter static with one block per unit", () => {
  const html = render(<TargetChart type="meter" label="Work" unit="jobs" value={3} max={5} warning={computed(() => 3)} />);
  expect(html).toContain("At warning");
  expect(html).not.toContain('type="range"');
  // Each dash and gap occupy 60.8 of 304 SVG units. The fill ends after three.
  expect(html).toContain('stroke-dasharray="48.64 12.16"');
  expect(html).toContain('d="M8 34h182.4"');
});

test("invalid limits and fractional counts do not produce misleading markers", () => {
  for (const warning of [NaN, Infinity, 1.5, 9]) {
    const html = render(<TargetChart type="meter" label="Work" unit="jobs" value={3} max={5} warning={warning} />);
    expect(html).toContain("No valid readings");
    expect(html).not.toMatch(/<svg|NaN|Infinity/);
  }
});

test("gauge and ring preserve raw over-limit values and never draw extra revolutions", () => {
  const gauge = render(<TargetChart type="gauge" label="Fuel" value={21} max={20} unit="L" />);
  expect(gauge).toContain("21 of 20 L");
  expect(gauge).toContain('stroke-dasharray="1 1"');
  const rings = render(<TargetChart type="rings" label="Walk" data={[{ id: "one", label: "Walk", value: 14, goal: 10, unit: "km" }]} />);
  expect(rings).toContain("14 / 10 km");
  expect(rings).toContain('stroke-dasharray="1 1"');
  expect(render(<TargetChart type="gauge" label="Load" value={30} max={0} unit="kg" />)).toContain("No valid readings");
});

test("ring visibility follows activity IDs while the buttons retain exact readings", () => {
  const hidden = signal<readonly string[]>(["loss"]);
  const data = rows.map((row) => ({ ...row, value: Math.abs(row.value), unit: "km", goal: 80 }));
  const plot = () => render(<TargetChart label="Travel" type="rings" data={data} hidden={hidden} />);
  expect(plot()).toContain('display="none"');
  expect(plot()).toContain('aria-label="Left" aria-pressed="false"');
  expect(plot()).toContain("30 / 80 km");
  hidden.value = [];
  expect(plot()).not.toContain('display="none"');
  expect(plot()).toContain('aria-label="Left" aria-pressed="true"');
  expect(plot().match(/aria-pressed="true"/g)).toHaveLength(2);
});

test("close bullet thresholds keep their exact band descriptions and share a tick", () => {
  const html = render(<TargetChart type="bullet" label="Output" unit="kg" value={60} thresholds={[50, 51]} target={70} max={100} />);
  expect(html).toContain("<desc>50–51 kg</desc>");
  expect([...html.matchAll(/<text [^>]*>([^<]+)<\/text>/g)].map((m) => m[1])).toEqual(["0", "50", "100"]);
});
