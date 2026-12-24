import { test, expect } from "bun:test";
import { signal } from "@preact/signals";
import { render } from "preact-render-to-string";
import { InspectableSparkline, Sparkline } from "../packages/ui/src/components/ui/charts/sparklines";

test("compact charts keep real zero, missing and negative samples distinct", () => {
  const draw = (variant: "area" | "bar" | "status" | "signed" | "range") => render(<Sparkline variant={variant} values={[0, 5, null, -2, 1]} aria-label="Measurements" />);
  expect(draw("area").match(/<polygon/g)).toHaveLength(2);
  expect(draw("bar").match(/<rect/g)).toHaveLength(4);
  expect(draw("status").match(/<rect/g)).toHaveLength(5);
  expect(draw("signed")).toContain("M0 12H100");
  expect(draw("range")).toContain("<circle");
  for (const variant of ["line", "area", "bar", "status", "signed", "range"] as const) {
    expect(render(<Sparkline variant={variant} values={[null, NaN]} aria-label="Offline" />)).not.toMatch(/NaN|Infinity|<circle/);
  }
});

test("the inspector clamps an external cursor when its source shrinks", () => {
  const values = signal<(number | null)[]>([0, null, 2]);
  const index = signal(9);
  const draw = () => render(<InspectableSparkline values={values} index={index} aria-label="Measurements" />);
  expect(draw()).toContain("Sample 3 · 2");
  values.value = [0, null];
  expect(draw()).toContain("Sample 2 · Missing");
  values.value = [];
  expect(draw()).toContain("No samples");
  expect(draw()).toContain("disabled");
  expect(index.value).toBe(9);
});
