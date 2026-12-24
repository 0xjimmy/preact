import { expect, test } from "bun:test";
import { signal } from "@preact/signals";
import { render } from "preact-render-to-string";
import { ChartBrush, ChartPlayback } from "../packages/ui/src/components/ui/charts/interaction";

test("brush handles expose domain values and maintain a one-sample minimum span", () => {
  const range = signal<readonly [number, number]>([3, 8]);
  const view = () =>
    render(
      <ChartBrush
        aria-label="Window"
        range={range}
        data={[
          [1, 3],
          [3, 6],
          [8, 9],
          [14, 7],
        ]}
      />,
    );
  expect(view()).toContain('aria-label="Window start" aria-valuemin="1" aria-valuemax="3" aria-valuenow="3"');
  expect(view()).toContain('aria-label="Window end" aria-valuemin="8" aria-valuemax="14" aria-valuenow="8"');
  range.value = [1, 14];
  expect(view()).toMatch(/<button[^>]*disabled/);
});

test("a histogram includes observations at both edges and handles flat data", () => {
  const html = render(
    <ChartBrush
      aria-label="Buckets"
      range={signal([2, 3] as const)}
      data={[
        [1, 1],
        [2, 1],
        [3, 1],
        [4, 1],
      ]}
      variant="bars"
    />,
  );
  expect(html.match(/opacity="1"/g)).toHaveLength(2);
  expect(html).not.toMatch(/NaN|Infinity/);
});

test("stream and replay expose the same external position without starting a server timer", () => {
  const index = signal(3);
  const running = signal(false);
  const view = (mode: "stream" | "replay") => render(<ChartPlayback aria-label="Visits" length={10} index={index} running={running} mode={mode} />);
  expect(view("replay")).toContain('aria-label="Visits previous frame"');
  expect(view("replay")).toContain('aria-label="Visits next frame"');
  expect(view("replay")).toContain('aria-label="Visits speed"');
  expect(view("replay")).toContain('aria-label="Visits frame"');
  expect(view("replay")).not.toContain('type="range"');
  expect(view("replay")).toContain('type="number"');
  expect(view("replay")).toContain('value="4"');
  expect(view("stream")).not.toContain('type="range"');
  running.value = true;
  expect(view("stream")).toContain(">Pause</button>");
  running.value = false;
  index.value = 9;
  expect(view("replay")).toContain(">Restart</button>");
});
