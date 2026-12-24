import { expect, test } from "bun:test";
import { render } from "preact-render-to-string";
import { signal } from "@preact/signals";
import { Sparkline, Stepper, Combobox } from "../packages/ui/src";

test("sparkline handles isolated, constant and missing readings", () => {
  const values = signal<(number | null)[]>([0, null, 0, 0]);
  const line = () => render(<Sparkline values={values} aria-label="No visits" />);
  expect(line()).toContain('cx="2" cy="12"');
  expect(line()).toContain('points="66,12 98,12"');
  values.value = [null, NaN];
  expect(line()).not.toMatch(/NaN|Infinity|<circle|<polyline/);
  values.value = [7];
  expect(line()).toContain('cx="50"');
});

test("only completed steps with a change handler or writable owner allow navigation", () => {
  const steps = ["One", "Two", "Three", "Four"];
  const current = signal(2);
  const html = render(<Stepper current={current} steps={steps} />);
  expect(html.match(/aria-current="step"/g)).toHaveLength(1);
  expect(html.match(/ disabled/g)).toHaveLength(2);
  expect(render(<Stepper current={2} steps={steps} />).match(/ disabled/g)).toHaveLength(4);
  expect(render(<Stepper current={current} steps={steps} disabled />).match(/ disabled/g)).toHaveLength(4);
});

test("custom search rows respect unique keys and stay out of submitted values until chosen", () => {
  const query = signal("  new  ");
  const picker = () => render(<Combobox items={["old"]} query={query} createItem={(text) => text} name="choice" />);
  expect(picker()).toContain(">new</span>");
  expect(picker()).not.toContain('type="hidden"');
  query.value = "old";
  expect(picker().match(/role="option"/g)).toHaveLength(1);
});
