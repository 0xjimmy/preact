import { test, expect } from "bun:test";
import { signal } from "@preact/signals";
import { render } from "preact-render-to-string";
import { SpatialChart, type SpatialPoint } from "../packages/ui/src/components/ui/charts/spatial";
import examples from "../packages/docs/src/pages/charts/spatial";

test("surface rotates a grid of vertices and exposes every original value in the heatmap", () => {
  const flat = signal(false);
  const angle = signal(0);
  const chart = () =>
    render(
      <SpatialChart
        label="Elevation"
        type="surface"
        data={[
          [1, 2, 3],
          [4, 5, 6],
        ]}
        flat={flat}
        angle={angle}
      />,
    );
  const front = chart();
  expect(front.match(/<polygon /g)).toHaveLength(2);
  expect(front.indexOf(">Y</text>")).toBeGreaterThan(front.lastIndexOf("<polygon"));
  angle.value = 90;
  expect(chart().match(/points="[^"]+"/g)).not.toEqual(front.match(/points="[^"]+"/g));
  flat.value = true;
  const map = chart();
  expect(map.match(/<rect /g)).toHaveLength(6);
  expect(map).toContain("X 2, Y 1, Z 6");
  expect(map).toContain('aria-pressed="true"');
  expect(map).toContain('role="img"');
  expect(map).not.toContain('role="slider"');
  expect(front).toContain('aria-valuetext="0°"');
  expect(map).not.toContain("<polygon");
});

test("height changes projected Y and paint order, while the XY view removes height", () => {
  const flat = signal(false);
  const points = signal<readonly SpatialPoint[]>([
    [5, 5, 10],
    [5, 5, 0],
  ]);
  const chart = () => render(<SpatialChart label="Height" type="scatter" data={points} flat={flat} />);
  const scene = chart();
  expect(scene.indexOf("Z 0</desc>")).toBeLessThan(scene.indexOf("Z 10</desc>"));
  expect(new Set(scene.match(/cy="[^"]+"/g)).size).toBe(2);
  flat.value = true;
  expect(chart().match(/cx="160" cy="92"/g)).toHaveLength(2);
  points.value = [[0, 0, 0]];
  expect(chart()).not.toMatch(/NaN|Infinity/);
});

test("trajectory keeps time order, endpoint labels and a floor projection", () => {
  const plot = render(
    <SpatialChart
      type="trajectory"
      label="Flight"
      data={[
        [0, 0, 0],
        [5, 5, 0],
        [10, 0, 5],
      ]}
    />,
  );
  expect(plot.match(/<line /g)).toHaveLength(2);
  expect(plot).toContain("<polyline");
  expect(plot.match(/<text [^>]*stroke="none"[^>]*>(Start|End)<\/text>/g)).toHaveLength(2);
  expect(plot).toContain(">Start</text>");
  expect(plot).toContain(">End</text>");
});

test("contours interpolate edges and resolve opposite saddle connections", () => {
  const draw = (field: number[][]) => render(<SpatialChart type="contour" label="Height" data={field} levels={[0]} />);
  expect(
    draw([
      [-1, 3],
      [-1, 3],
    ]),
  ).toContain("M90,168L90,16");
  expect(
    draw([
      [3, -1],
      [-1, 3],
    ]),
  ).toContain("M230,168L300,130M90,16L20,54");
  expect(
    draw([
      [1, -3],
      [-3, 1],
    ]),
  ).toContain("M300,54L230,16M20,130L90,168");
});

test("a compressed waveform retains single-sample peaks and the final sample", () => {
  const values = Array<number>(421).fill(0);
  values[1] = 4;
  values[2] = -4;
  values[420] = -2;
  const plot = render(<SpatialChart type="waveform" label="Acceleration" sampleRate={100} data={values} />);
  expect(plot).toContain("M21,154V18");
  expect(plot).toContain("M299,120V86");
  expect(plot).toContain('aria-valuemax="420"');
});

test("polar values start at the labelled seam and close after one period", () => {
  const plot = render(<SpatialChart type="polar" label="Daily cycle" period={24} unit="h" data={[2, 1, 2, 1]} />);
  expect(plot).toContain("0 / 24 h");
  expect(plot).toContain('<polygon points="160,30 192,94 160,158 128,94"');
  expect(plot).toContain('aria-valuetext="0 h · 2"');
});

test("invalid fields, coordinates, sample rates and periods give readable fallbacks", () => {
  for (const chart of [
    <SpatialChart type="surface" label="Grid" data={[[1, 2], [3]]} />,
    <SpatialChart type="scatter" label="Points" data={[[0, 1, NaN]]} />,
    <SpatialChart type="waveform" label="Sensor" sampleRate={0} data={[0, 1]} />,
    <SpatialChart type="polar" label="Year" period={0} unit="months" data={[1, 2, 3]} />,
  ])
    expect(render(chart)).toContain("<p>");
});

test("the six examples provide deterministic plots with the same data as their snippets", () => {
  expect(examples.map((item) => item.title)).toEqual(["3D surface", "3D scatter", "3D trajectory", "Contour map", "Waveform", "Polar line"]);
  for (const example of examples) {
    const data = JSON.parse(example.code.match(/const data = (\[[\s\S]*?\]) as const;/)![1]!);
    const options = JSON.parse(example.code.match(/const options = (\{[\s\S]*?\}) as const;/)![1]!);
    const preview = render(<>{example.render()}</>);
    expect(render(<SpatialChart {...options} data={data} />)).toBe(preview);
    expect(preview).toContain('role="slider"');
    expect(preview).toMatch(/tabindex="0"/i);
    expect(preview).toContain("data-chart-reading");
    expect(preview).not.toMatch(/type="range"|<title>/);
    expect(preview).not.toMatch(/Infinity|NaN/);
    expect(example.data.rows.every((row) => row.length === example.data.columns.length)).toBe(true);
  }
});
