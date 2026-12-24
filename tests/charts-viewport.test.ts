import { expect, test } from "bun:test";
import { h } from "preact";
import { render } from "preact-render-to-string";
import { signal } from "@preact/signals";
import { ChartSurface } from "../packages/ui/src/components/ui/charts/options";
import { chartWindow, scaledDomain, snapWindow, useChartViewport } from "../packages/ui/src/components/ui/charts/viewport";

test("a time viewport keeps the requested elapsed span and clamps both edges", () => {
  const times = [10, 13, 17, 20, 27, 30];
  expect(chartWindow(times, 8, 13.5)).toEqual([13.5, 21.5]);
  expect(chartWindow(times, 8, 0)).toEqual([10, 18]);
  expect(chartWindow(times, 8, 26)).toEqual([22, 30]);
  expect(chartWindow(times, 20, 10)).toBeNull();
  expect(chartWindow([10, 12], 1, 10)).toBeNull();
});
test("zooming into a missing interval keeps both adjacent readings available", () => {
  expect(chartWindow([1, 2, 3, 22, 23], 2, 10)).toEqual([3, 22]);
});

test("brush snapping follows observed times and preserves two distinct handles", () => {
  const xs = [1, 3, 8, 14];
  expect(snapWindow(xs, [2, 10])).toEqual([1, 8]);
  expect(snapWindow(xs, [13, 14])).toEqual([8, 14]);
  expect(scaledDomain([10, 30], 2)).toEqual([15, 25]);
  expect(scaledDomain([10, 30], 0.5)).toEqual([0, 40]);
});

test("axis keys and drag change one scale, and reset restores the shared time extent and both panes", () => {
  const x = signal<readonly [number, number]>([3, 17]);
  const xs = Array.from({ length: 21 }, (_, i) => i);
  let view!: ReturnType<typeof useChartViewport>;
  function Probe() {
    view = useChartViewport(xs, { start: 0, end: 1, viewport: { x, snap: true }, onInspect() {} });
    return null;
  }
  render(h(ChartSurface, { axisScale: true, children: h(Probe, {}) }));
  const price = view.axis("Price", "price");
  const key = (key: string) => ({ key, preventDefault() {} }) as KeyboardEvent;
  price.onKeyDown(key("ArrowUp"));
  expect(view.yScale("price")).toBeCloseTo(1.15);
  expect(view.yScale("volume")).toBe(1);
  expect(x.value).toEqual([3, 17]);
  const drag = (clientY: number) =>
    ({ button: 0, pointerId: 1, clientY, currentTarget: { setPointerCapture() {}, hasPointerCapture: () => true } }) as unknown as Parameters<typeof price.onPointerDown>[0];
  price.onPointerDown(drag(70));
  price.onPointerMove(drag(30));
  expect(view.yScale("price")).toBeGreaterThan(1.15);
  const time = view.axis("Time");
  time.onKeyDown(key("ArrowRight"));
  expect(x.value).toEqual([4, 16]);
  x.value = [0, 14];
  view.bind.onKeyDown(key("+"));
  expect(x.value).toEqual([1, 13]);
  price.onKeyDown(key("0"));
  expect(x.value).toEqual([0, 20]);
  expect(view.yScale("price")).toBe(1);
});

test("wheel leaves the page alone until focus, and pinch uses the same shared window", () => {
  const x = signal<readonly [number, number]>([0, 100]);
  let view!: ReturnType<typeof useChartViewport>;
  function Probe() {
    view = useChartViewport(
      Array.from({ length: 101 }, (_, i) => i),
      { start: 0, end: 1, viewport: { x }, onInspect() {} },
    );
    return null;
  }
  render(h(Probe, {}));
  let focused = false,
    prevented = false;
  const currentTarget = { matches: () => focused, getBoundingClientRect: () => ({ left: 0, width: 100 }), setPointerCapture() {} };
  const wheel = {
    cancelable: true,
    deltaY: -100,
    clientX: 50,
    currentTarget,
    preventDefault() {
      prevented = true;
    },
  } as unknown as Parameters<typeof view.bind.onWheel>[0];
  view.bind.onWheel(wheel);
  expect(prevented).toBe(false);
  expect(x.value).toEqual([0, 100]);
  focused = true;
  view.bind.onWheel(wheel);
  expect(prevented).toBe(true);
  expect(x.value[1] - x.value[0]).toBeCloseTo(86.07);
  view.reset();
  const point = (pointerId: number, clientX: number) => ({ button: 0, pointerId, clientX, currentTarget }) as unknown as Parameters<typeof view.bind.onPointerDown>[0];
  view.bind.onPointerDown(point(1, 25));
  view.bind.onPointerDown(point(2, 75));
  view.bind.onPointerMove(point(2, 100));
  expect(x.value[0]).toBeCloseTo(25 / 3);
  expect(x.value[1]).toBeCloseTo(75);
});
