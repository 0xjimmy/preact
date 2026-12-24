import { ChartBrush } from "../packages/ui/src/components/ui/charts/interaction";
import { ChartSurface } from "../packages/ui/src/components/ui/charts/options";
import { expect, test } from "bun:test";
import { signal } from "@preact/signals";
import { render } from "preact-render-to-string";
import { LayerPlot, type PlotPane, type PlotPoint } from "../packages/ui/src/components/ui/charts/markets";

test("price and volume share a timestamp and retain separate scales", () => {
  const cursor = signal<number | null>(2);
  const panes: PlotPane[] = [
    {
      id: "price",
      layers: [
        {
          id: "Quote",
          mark: "candles",
          data: [
            [1, 14, 16, 11, 12],
            [2, 12, 15, 11, 14],
            [5, 14, 14, 14, 14],
          ],
        },
      ],
    },
    {
      id: "volume",
      layers: [
        {
          id: "Units",
          mark: "bars",
          data: [
            [1, 2300],
            [2, 1450],
            [5, 1380],
          ],
        },
      ],
    },
  ];
  const view = () => render(<LayerPlot aria-label="Quotes by minute" panes={panes} cursor={cursor} />);
  expect(view()).toContain('aria-valuetext="2, Quote O 12 · H 15 · L 11 · C 14, Units 1450"');
  expect(view().match(/x1="94" x2="94"/g)).toHaveLength(2);
  expect(view()).toContain(">16</span>");
  expect(view()).toContain(">2300</span>");
  cursor.value = null;
  expect(view()).toContain('aria-valuetext="5, Quote O 14 · H 14 · L 14 · C 14, Units 1380"');
});

test("OHLC ticks use the same x and y scales as the stem", () => {
  const html = render(
    <LayerPlot aria-label="Tick marks" panes={[{ id: "price", height: 116, domain: [0, 10], layers: [{ id: "Bars", mark: "ohlc", data: [[1, 2, 10, 0, 7]] }] }]} />,
  );
  expect(html).toContain('d="M180 8V108M174.56 88h5.44M180 38h5.44"');
});

test("missing samples break areas and have no synthetic cursor value", () => {
  const rows = signal<readonly PlotPoint[]>([
    [1, 1],
    [2, 2],
    [3, null],
    [4, 1],
    [5, 2],
  ]);
  const cursor = signal<number | null>(3);
  const view = () => render(<LayerPlot aria-label="Volume" cursor={cursor} panes={[{ id: "volume", layers: [{ id: "Units", mark: "area", data: rows }] }]} />);
  expect(view().match(/fill="url\(#/g)).toHaveLength(2);
  expect(view().match(/<linearGradient/g)).toHaveLength(1);
  expect(view()).toContain('aria-valuetext="3, Units —"');
  rows.value = [
    [1, 0],
    [2, NaN],
  ];
  expect(view()).not.toMatch(/NaN|Infinity/);
  rows.value = [];
  expect(view()).toContain("No observations");
});

test("a changed rule does not rescale the line", () => {
  const limit = signal(30);
  const view = () =>
    render(
      <LayerPlot
        aria-label="Limit"
        panes={[
          {
            id: "traffic",
            layers: [
              {
                id: "Load",
                mark: "line",
                data: [
                  [1, 5],
                  [2, 50],
                ],
              },
              { id: "Limit", mark: "rule", value: limit },
            ],
          },
        ]}
      />,
    );
  const before = view();
  limit.value = 40;
  expect(view()).toContain("Limit 40");
  expect(view().match(/<path [^>]+>/g)).toEqual(before.match(/<path [^>]+>/g));
});

test("visible points and y scale are restricted to the fixed time domain", () => {
  const html = render(
    <LayerPlot
      aria-label="Window"
      domain={[2, 5]}
      panes={[
        {
          id: "size",
          layers: [
            {
              mark: "bars",
              id: "Units",
              data: [
                [1, 900],
                [2, 5],
                [4, 7],
                [8, 600],
              ],
            },
          ],
        },
      ]}
    />,
  );
  expect(html).toContain('aria-valuemin="2" aria-valuemax="4"');
  expect(html).toContain(">7</span>");
  expect(html.match(/<rect /g)).toHaveLength(2);
  expect(html).not.toContain("Reset zoom");
});

test("only an editable rule offers a touch target, separate from its visible line", () => {
  const html = render(
    <LayerPlot
      aria-label="Level"
      panes={[
        {
          id: "level",
          domain: [0, 10],
          layers: [
            {
              id: "Count",
              mark: "line",
              data: [
                [1, 6],
                [2, 8],
              ],
            },
            { id: "Target", mark: "rule", value: signal(5), editable: true },
            { id: "Fixed", mark: "rule", value: 2 },
          ],
        },
      ]}
    />,
  );
  expect(html.match(/cursor-ns-resize/g)).toHaveLength(1);
  expect(html).toContain("data-chart-reading");
  expect(html).toContain("Target 5, Fixed 2");
});

test("A live trace spans the viewport while preserving real gaps", () => {
  for (const mark of ["line", "area"] as const) {
    const html = render(
      <LayerPlot
        aria-label="Stream"
        live={{ interval: 800 }}
        panes={[
          {
            id: "events",
            layers: [
              {
                id: "Count",
                mark,
                data: [
                  [1, 4],
                  [2, 8],
                  [3, null],
                  [4, 6],
                  [5, 9],
                ],
              },
            ],
          },
        ]}
      />,
    );
    expect(html).toContain('d="M0 ');
    expect(html).toContain('d="M270 ');
    expect(html).toContain("L360 ");
    expect(html).not.toContain("L180 ");
  }
});

test("the brush and plot share the same sample window with separate vertical controls", () => {
  const data = [
    [1, 100],
    [2, 2],
    [3, 6],
    [4, 8],
    [5, 12],
  ] as const;
  const x = signal<readonly [number, number]>([2, 4]);
  const panes: PlotPane[] = ["price", "volume"].map((id) => ({ id, layers: [{ id, mark: "line", data }] }));
  const view = (zoom = true) =>
    render(
      <ChartSurface axisScale zoom={zoom}>
        <LayerPlot aria-label="Shared" panes={panes} viewport={{ x, snap: true }} />
        <ChartBrush aria-label="Window" data={data} range={x} />
      </ChartSurface>,
    );
  const html = view();
  expect(html.match(/data-chart-axis="y"/g)).toHaveLength(2);
  expect(html.match(/data-chart-axis="x"/g)).toHaveLength(1);
  expect(html).toContain('aria-valuemin="2" aria-valuemax="4"');
  expect(html).toContain(">100</span>");
  expect(html).toContain("Reset zoom");
  x.value = [3, 5];
  expect(view(false)).toContain('aria-valuemin="3" aria-valuemax="5"');
  expect(view(false)).not.toMatch(/data-chart-axis|Reset zoom/);
  x.value = [1, 5];
  expect(view()).not.toContain("Reset zoom");
  const fixed = render(
    <ChartSurface axisScale>
      <LayerPlot aria-label="Fixed" domain={[2, 4]} panes={panes} viewport={{ x }} />
    </ChartSurface>,
  );
  expect(fixed).not.toContain("data-chart-axis");
  expect(fixed).toContain('aria-valuemin="2" aria-valuemax="4"');
});

test("replay exposes only revealed timestamps and keeps future geometry for reverse playback", () => {
  const revealTo = signal(2);
  const panes: PlotPane[] = [
    {
      id: "a",
      layers: [
        {
          id: "signal",
          mark: "area",
          data: [
            [1, 10],
            [2, 30],
            [3, 50],
          ],
        },
      ],
    },
  ];
  const frame = () => render(<LayerPlot aria-label="Replay" panes={panes} domain={[1, 3]} revealTo={revealTo} />);
  const first = frame();
  expect(first).toContain('aria-valuemax="2"');
  expect(first).toContain('aria-valuenow="2"');
  expect(first).toContain("clip-path:inset(0 50% 0 0)");
  revealTo.value = 3;
  const second = frame();
  expect(second).toContain('aria-valuemax="3"');
  expect(second.match(/<path [^>]+/g)).toEqual(first.match(/<path [^>]+/g));
});

test("a hidden layer keeps its time and y domain without contributing a cursor reading", () => {
  const hidden = signal<readonly string[]>(["B"]);
  const panes: PlotPane[] = [
    {
      id: "a",
      layers: [
        {
          id: "A",
          mark: "line",
          data: [
            [0, 1],
            [1, 2],
          ],
        },
        {
          id: "B",
          mark: "area",
          data: [
            [0, 30],
            [1, 40],
          ],
        },
      ],
    },
  ];
  const draw = () => render(<LayerPlot aria-label="Traffic" panes={panes} hidden={hidden} />);
  const html = draw();
  expect(html).toContain('aria-valuetext="1, A 2"');
  expect(html).toContain('aria-pressed="false"');
  expect(html).toContain('display="none"');
  hidden.value = [];
  expect(draw()).toContain('aria-valuetext="1, A 2, B 40"');
  expect(draw().match(/<path [^>]+/g)).toEqual(html.match(/<path [^>]+/g));
});
test("a shared window outside the data can be reset", () => {
  const x = signal<readonly [number, number]>([10, 20]);
  const html = render(
    <LayerPlot
      aria-label="Time"
      viewport={{ x }}
      panes={[
        {
          id: "a",
          layers: [
            {
              id: "Data",
              mark: "line",
              data: [
                [0, 1],
                [1, 2],
                [2, 3],
              ],
            },
          ],
        },
      ]}
    />,
  );
  expect(html).toContain("No observations");
  expect(html).toContain("Reset zoom");
});
