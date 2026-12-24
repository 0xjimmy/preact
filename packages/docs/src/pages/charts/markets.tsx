import { ChartPlayback, LayerPlot, type PlotPane, type PlotCandle, type PlotPoint } from "@0xjimmy/preact-ui-components";
import { useSignal, useComputed } from "@preact/signals";
import type { ChartExample } from "./contract";

const labels = ["ALP", "BRK", "CST"];
const paths = [
  [103, 106, 104, 101, 102, 106, 108, 107, 111, 109, 108, 105, 106, 109, 110, 109, 113, 116, 113, 115, 114, 118, 121, 119],
  [80, 81, 83, 84, 82, 81, 78, 76, 78, 79, 80, 84, 82, 83, 86, 87, 85, 83, 84, 85, 83, 81, 82, 84],
  [150, 148, 145, 147, 146, 144, 140, 142, 144, 143, 141, 146, 148, 152, 151, 148, 150, 146, 145, 147, 149, 146, 142, 144],
];
const clock = (minute: number) => new Date(minute * 60000).toISOString().slice(11, 16);
const candles = paths.map((series) =>
  series.map((close, i): PlotCandle => {
    const open = series[i - 1] ?? close - 2;
    return [570 + i * 5, open, Math.max(open, close) + 1 + (i % 3) * 0.5, Math.min(open, close) - 1 - (i % 2) * 0.5, close];
  }),
);
const alp = candles[0]!;
const volume = alp.map(([x, open, , , close], i): PlotPoint => [x, 30 + Math.abs(close - open) * 15 + ((i * 23) % 45)]);
const depth = [73, 69, 54, 42, 39, 18, 15, 11, 9, 14, 24, 27, 45, 52, 58, 68].map((size, i) => [96 + i * 0.5 + (i > 7 ? 0.5 : 0), size] as const);
const indexes = paths.map((series) => series.map((value, i) => [alp[i]![0], +((100 * value) / series[0]!).toFixed(2)] as const));

const linked: PlotPane[] = [
  { id: "price", height: 102, layers: [{ id: "Close", mark: "line", data: alp.map((row) => [row[0], row[4]]) }] },
  { id: "volume", height: 55, layers: [{ id: "Volume", mark: "bars", data: volume, color: "var(--chart-2)" }] },
];
const ohlc = ["Time (UTC)", "Open", "High", "Low", "Close"];
const raw = alp.map(([x, ...rest]) => [clock(x), ...rest]);
const quotes = { columns: ohlc, rows: raw };

function plot(id: string, title: string, description: string, panes: readonly PlotPane[], data: ChartExample["data"], time = true): ChartExample {
  const label = time ? title + " at five-minute intervals UTC" : title + " by price";
  return {
    id,
    title,
    description,
    data,
    render: () => <LayerPlot aria-label={label} panes={panes} {...(time ? { formatX: clock } : {})} />,
    code: `import { ChartSurface, LayerPlot } from "@0xjimmy/preact-ui-components";

const panes = ${JSON.stringify(panes)} as const;
${time ? "const clock = (minutes: number) => new Date(minutes * 60000).toISOString().slice(11,16);" : ""}
export function Example() {
  return <ChartSurface axisScale><LayerPlot aria-label="${label}" panes={panes}${time ? " formatX={clock}" : ""} /></ChartSurface>;
}`,
  };
}

function Terminal() {
  const query = useSignal("");
  const selected = useSignal(0);
  const interval = useSignal(5);
  const overlay = useSignal(true);
  const bars = useComputed(() => {
    const rows = candles[selected.value]!;
    if (interval.value === 5) return rows;
    return rows
      .filter((_, i) => i % 3 === 0)
      .map(([x, open], i): PlotCandle => {
        const group = rows.slice(i * 3, i * 3 + 3);
        return [x, open, Math.max(...group.map((r) => r[2])), Math.min(...group.map((r) => r[3])), group.at(-1)![4]];
      });
  });
  const mean = useComputed(() => bars.value.map(([x], i, rows): PlotPoint => [x, i < 2 ? null : +((rows[i - 2]![4] + rows[i - 1]![4] + rows[i]![4]) / 3).toFixed(2)]));
  const matches = labels.filter((name) => name.includes(query.value.toUpperCase().trim()));
  const symbol = labels[selected.value]!;
  return (
    <div class="grid gap-3">
      <div class="flex flex-wrap items-center gap-2 text-xs">
        <input
          type="search"
          placeholder="Find symbol"
          aria-label="Find symbol"
          class="h-7 min-w-20 flex-1 rounded-md border px-2"
          value={query}
          onInput={(event) => {
            query.value = event.currentTarget.value;
          }}
        />
        <select
          class="h-7 rounded-md border px-1"
          aria-label="Bar interval"
          value={interval}
          onChange={(event) => {
            interval.value = Number(event.currentTarget.value);
          }}
        >
          <option value={5}>5 min</option>
          <option value={15}>15 min</option>
        </select>
        <label class="inline-flex items-center gap-1">
          <input
            type="checkbox"
            checked={overlay}
            class="accent-foreground"
            onChange={(event) => {
              overlay.value = event.currentTarget.checked;
            }}
          />{" "}
          3-bar mean
        </label>
      </div>
      <div role="group" aria-label="Watchlist" class="flex flex-wrap gap-1 text-xs">
        {matches.length ? (
          matches.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={symbol === name}
              class="rounded-md border px-2 py-1 hover:bg-muted aria-pressed:bg-foreground aria-pressed:text-background"
              onClick={() => {
                selected.value = labels.indexOf(name);
              }}
            >
              {name} {paths[labels.indexOf(name)]!.at(-1)}
            </button>
          ))
        ) : (
          <span role="status">No matching symbol.</span>
        )}
      </div>
      <LayerPlot
        aria-label={symbol + " in UTC"}
        formatX={clock}
        panes={[
          {
            id: "price",
            height: 118,
            layers: [{ id: symbol, mark: "candles", data: bars }, ...(overlay.value ? [{ id: "Mean", mark: "line" as const, data: mean, color: "var(--chart-2)" }] : [])],
          },
        ]}
      />
    </div>
  );
}

const stream = { interval: 800 };
function Candles() {
  const index = useSignal(13);
  const running = useSignal(false);
  const bars = useComputed(() => alp.slice(index.value - 13, index.value + 1));
  return (
    <div class="grid gap-3">
      <LayerPlot live={stream} aria-label="ALP prices, UTC" formatX={clock} panes={[{ id: "price", domain: [96, 126], layers: [{ id: "ALP", mark: "candles", data: bars }] }]} />
      <div class="flex flex-wrap items-center gap-2 text-xs">
        <div class="grow">
          <ChartPlayback mode="stream" interval={stream.interval} aria-label="Candle feed" index={index} length={alp.length} running={running} restartAt={13} />
        </div>
        <button
          type="button"
          class="rounded-md border px-2 py-1 hover:bg-muted disabled:opacity-40"
          disabled={running.value || index.value === alp.length - 1}
          onClick={() => index.value++}
        >
          Next candle
        </button>
      </div>
    </div>
  );
}

const examples: readonly ChartExample[] = [
  {
    id: "candles",
    title: "Candlestick",
    description: "Advance the 14-candle window by five minutes or resume the local feed. Hollow candles close at or above the open.",
    data: quotes,
    render: Candles,
    code: `import { LayerPlot } from "@0xjimmy/preact-ui-components";
import { useSignal, useComputed } from "@preact/signals";

const rows = ${JSON.stringify(alp)} as const;
export function Example(){
  const end = useSignal(14);
  const bars = useComputed(() => rows.slice(end.value - 14, end.value));
  return <>
    <LayerPlot live={{interval:800}} aria-label="Five-minute prices" panes={[
      {id:"price", domain:[96,126], layers:[{id:"ALP",mark:"candles",data:bars}]}
    ]}/>
    <button type="button" disabled={end.value === rows.length}
      onClick={() => end.value++}>Next candle</button>
  </>;
}`,
  },
  plot(
    "ohlc",
    "OHLC bars",
    "ALP every five minutes in UTC. The left tick marks the open and the right tick marks the close.",
    [{ id: "price", layers: [{ id: "ALP", mark: "ohlc", data: alp }] }],
    quotes,
  ),
  plot(
    "depth",
    "Depth chart",
    "Cumulative orders by price. The empty space between 99.50 and 100.50 is the spread.",
    [
      {
        id: "orders",
        layers: [
          { id: "Bids", mark: "area", step: "after", data: depth.slice(0, 8) },
          { id: "Asks", mark: "area", step: "before", data: depth.slice(8), color: "var(--chart-3)" },
        ],
      },
    ],
    { columns: ["Price", "Side", "Cumulative units"], rows: depth.map(([price, size], i) => [price, i < 8 ? "Bid" : "Ask", size]) },
    false,
  ),
  plot(
    "indexed",
    "Indexed comparison",
    "All three series start at 100. A reading of 105 means a 5% gain.",
    [{ id: "index", layers: labels.map((id, i) => ({ id, mark: "line", data: indexes[i]! })) }],
    { columns: ["Time (UTC)", ...labels], rows: alp.map(([x], i) => [clock(x), ...indexes.map((series) => series[i]![1])]) },
  ),
  plot("panes", "Linked panes", "Drag the time axis to scale both panes. Drag each vertical axis separately or focus it and use the arrow keys.", linked, {
    columns: ["Time (UTC)", "Close", "Volume"],
    rows: alp.map(([x, , , , close], i) => [clock(x), close, volume[i]![1]]),
  }),
  {
    id: "terminal",
    title: "Market terminal",
    description: "Search the local watchlist. Switch symbols or UTC intervals and toggle a three-bar mean.",
    render: Terminal,
    data: { columns: ["Symbol", ...ohlc], rows: candles.flatMap((series, i) => series.map(([x, ...rest]) => [labels[i]!, clock(x), ...rest])) },
    code: `import { LayerPlot } from "@0xjimmy/preact-ui-components";
import { useSignal, useComputed } from "@preact/signals";

const data = ${JSON.stringify(candles)} as const;
export function Example() {
  const symbol = useSignal(0);
  const bars = useComputed(() => data[symbol.value]!);
  return <>
    <select aria-label="Symbol" value={symbol}
      onChange={event => { symbol.value = Number(event.currentTarget.value); }}>
      {["ALP","BRK","CST"].map((name,i) => <option key={name} value={i}>{name}</option>)}
    </select>
    <LayerPlot aria-label="Five-minute prices in UTC"
      formatX={m => new Date(m*60000).toISOString().slice(11,16)}
      panes={[{ id:"price", layers:[{id:"Quote", mark:"candles", data:bars}] }]} />
  </>;
}`,
  },
];
export default examples;
