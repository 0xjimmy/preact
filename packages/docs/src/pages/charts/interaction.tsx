import { LayerPlot, ChartBrush, ChartPlayback } from "@0xjimmy/preact-ui-components";
import { batch, useComputed, useSignal } from "@preact/signals";
import type { ChartExample } from "./contract";

const readings = [
  36, 45, 42, 57, 68, 55, 50, 52, 66, 63, 59, 47, 46, 51, 67, 73, 72, 69, 59, 65, 55, 41, 34, 39, 50, 48, 60, 65, 71, 65, 69, 58, 53, 46, 49, 37, 41, 44, 60, 54, 56, 67, 72, 83,
  77, 68, 73, 62, 50, 54, 62, 60, 77, 68, 72, 70, 52, 54, 45, 49,
];
const data = readings.map((value, i) => [i + 1, value] as const);
const second = data.map(([x, y], i) => [x, Math.round(y * 0.6 + 10 * Math.sin(i * 0.8))] as const);
const bins = [2, 6, 9, 8, 11, 19, 24, 27, 21, 16, 17, 10, 5, 5, 3, 1].map((count, i) => [i + 1, count] as const);
const table = { columns: ["Minute", "Requests"], rows: data };
const series = { id: "Requests", mark: "area" as const, data };
const panel = { id: "traffic", height: 126, domain: [0, 90] as const };

function Overview() {
  const range = useSignal<readonly [number, number]>([12, 36]);
  return (
    <div class="grid gap-2">
      <LayerPlot aria-label="Requests per minute in selected window" viewport={{ x: range, snap: true }} panes={[{ ...panel, height: 100, layers: [series] }]} />
      <ChartBrush reset={false} aria-label="Minute" range={range} data={data} />
    </div>
  );
}

function Histogram() {
  const range = useSignal<readonly [number, number]>([4, 11]);
  const count = useComputed(() => bins.filter(([x]) => x >= range.value[0] && x <= range.value[1]).reduce((total, [, n]) => total + n, 0));
  return (
    <div class="grid gap-3 text-xs">
      <output class="font-medium tabular-nums">
        {count} of {bins.reduce((total, [, n]) => total + n, 0)} orders
      </output>
      <ChartBrush aria-label="Items per order" data={bins} range={range} variant="bars" format={(x) => x + " items"} />
    </div>
  );
}

function Crosshair() {
  const cursor = useSignal<number | null>(26);
  const pinned = useSignal(false);
  return (
    <div class="grid gap-2">
      <LayerPlot
        aria-label="Requests and cache hits per minute"
        cursor={cursor}
        pinned={pinned}
        panes={[
          {
            ...panel,
            layers: [
              { ...series, mark: "line" },
              { id: "Hits", mark: "line", data: second },
            ],
          },
        ]}
      />
      <label class="inline-flex items-center gap-2 text-xs">
        <input
          type="checkbox"
          class="accent-foreground"
          checked={pinned}
          onChange={(event) => {
            pinned.value = event.currentTarget.checked;
          }}
        />{" "}
        Lock pointer selection
      </label>
    </div>
  );
}

const stream = { interval: 800 };

function Playback({ live }: { live: boolean }) {
  const index = useSignal(live ? 19 : 24);
  const running = useSignal(false);
  function seek(x: number) {
    batch(() => {
      running.value = false;
      index.value = Math.round(x) - 1;
    });
  }
  const visible = useComputed(() => data.slice(Math.max(0, index.value - 19), index.value + 1));
  const playhead = useComputed(() => index.value + 1);
  return (
    <div class="grid gap-2">
      <LayerPlot
        aria-label={live ? "Recent traffic" : "Traffic replay"}
        live={live ? stream : false}
        panes={[{ ...panel, layers: [{ ...series, data: live ? visible : data }] }]}
        {...(live ? {} : { domain: [1, 60] as const, revealTo: playhead, onSeek: seek })}
      />
      <ChartPlayback
        aria-label={live ? "Local stream" : "Traffic replay"}
        index={index}
        running={running}
        length={data.length}
        interval={stream.interval}
        restartAt={live ? 19 : 0}
        mode={live ? "stream" : "replay"}
      />
    </div>
  );
}

function Threshold() {
  const target = useSignal(62);
  const above = useComputed(() => readings.filter((n) => n > target.value).length);
  return (
    <div class="grid gap-2">
      <LayerPlot
        aria-label="Requests and alert limit"
        panes={[{ ...panel, layers: [series, { id: "Limit", mark: "rule", editable: true, value: target, color: "var(--chart-3)" }] }]}
      />
      <div class="flex items-center gap-2 text-xs">
        <label class="inline-flex items-center gap-2">
          Limit
          <input
            type="number"
            aria-label="Exact request limit"
            min={0}
            max={90}
            value={target}
            class="w-16 rounded-md border px-2 py-1"
            onInput={(event) => {
              if (event.currentTarget.value && event.currentTarget.validity.valid) target.value = event.currentTarget.valueAsNumber;
            }}
            onBlur={(event) => {
              event.currentTarget.value = String(target.peek());
            }}
          />
        </label>
        <output class="ms-auto tabular-nums">{above} above</output>
      </div>
    </div>
  );
}

function snippet(imports: string, hooks: string, body: string, source: readonly (readonly [number, number])[] = data) {
  return `import { ${imports} } from "@0xjimmy/preact-ui-components";
import { ${hooks} } from "@preact/signals";

const data = ${JSON.stringify(source)} as const;
export function Example() {
  ${body}
}`;
}
function playbackSnippet(live: boolean) {
  return snippet(
    "LayerPlot, ChartPlayback",
    "useSignal, useComputed",
    `const index = useSignal(${live ? 19 : 24});
  const running = useSignal(false);${
    live
      ? ""
      : `
  function seek(x: number) {
    running.value = false;
    index.value = Math.round(x)-1;
  }`
  }
  ${live ? "const visible = useComputed(() => data.slice(Math.max(0, index.value - 19), index.value + 1));" : "const playhead = useComputed(() => index.value + 1);"}
  return <>
    <LayerPlot aria-label="Requests" ${live ? "live={{interval:800}} " : "domain={[1,60]} revealTo={playhead} onSeek={seek} "}panes={[
      { id:"traffic", domain:[0,90], layers:[{id:"Requests",mark:"area",data:${live ? "visible" : "data"}}] }
    ]} />
    <ChartPlayback aria-label="Traffic" index={index} running={running} length={data.length} ${live ? "interval={800} restartAt={19} " : ""}mode="${live ? "stream" : "replay"}" />
  </>;`,
  );
}

const examples: readonly ChartExample[] = [
  {
    id: "brush",
    title: "Overview and brush",
    description: "Zoom the plot or move the brush. Both use the same minute range. Press 0 on the plot to reset.",
    render: Overview,
    data: table,
    code: snippet(
      "LayerPlot, ChartBrush",
      "useSignal",
      `const range = useSignal<readonly [number, number]>([12,36]);
  return <>
    <LayerPlot aria-label="Requests" viewport={{x:range,snap:true}} panes={[
      {id:"traffic",domain:[0,90],height:100,layers:[{id:"Requests",mark:"area",data}]}
    ]} />
    <ChartBrush reset={false} aria-label="Minute" range={range} data={data} />
  </>;`,
    ),
  },
  {
    id: "histogram",
    title: "Histogram brush",
    description: "Select an item count range to see how many orders it includes.",
    render: Histogram,
    data: { columns: ["Items", "Orders"], rows: bins },
    code: snippet(
      "ChartBrush",
      "useSignal",
      `const range = useSignal<readonly [number, number]>([4,11]);
  return <ChartBrush aria-label="Items per order" range={range} data={data} variant="bars" />;`,
      bins,
    ),
  },
  {
    id: "crosshair",
    title: "Shared crosshair",
    description: "Move the pointer to read both series at one minute. Lock the pointer and use arrows for fine adjustments.",
    render: Crosshair,
    data: { columns: ["Minute", "Requests", "Hits"], rows: data.map(([x, y], i) => [x, y, second[i]![1]]) },
    code: snippet(
      "LayerPlot",
      "useSignal",
      `const cursor = useSignal<number | null>(26);
  const hits = ${JSON.stringify(second)} as const;
  return <LayerPlot aria-label="Requests and hits" cursor={cursor} panes={[
    {id:"traffic",layers:[{id:"Requests",mark:"line",data},{id:"Hits",mark:"line",data:hits}]}
  ]} />;`,
    ),
  },
  {
    id: "live",
    title: "Live stream",
    description: "Resume to scroll through 60 samples. Each new reading slides into the 20-sample window over 800 ms.",
    render: () => <Playback live />,
    data: table,
    code: playbackSnippet(true),
  },
  {
    id: "replay",
    title: "Replay",
    description: "Press or drag on the plot to pause and seek. Type a minute or choose a playback speed.",
    render: () => <Playback live={false} />,
    data: table,
    code: playbackSnippet(false),
  },
  {
    id: "threshold",
    title: "Editable threshold",
    description: "Drag the dashed line or type a limit to count the minutes above it.",
    render: Threshold,
    data: table,
    code: snippet(
      "LayerPlot",
      "useSignal",
      `const limit = useSignal(62);
  return <>
    <LayerPlot aria-label="Requests and limit" panes={[
      {id:"traffic",domain:[0,90],layers:[{id:"Requests",mark:"area",data},{id:"Limit",mark:"rule",editable:true,value:limit}]}
    ]} />
    <input aria-label="Limit" type="number" min={0} max={90} value={limit}
      onInput={({currentTarget:field}) => {
        if (field.value && field.validity.valid) limit.value = field.valueAsNumber;
      }}
      onBlur={event => {event.currentTarget.value=String(limit.peek());}} />
  </>;`,
    ),
  },
];
export default examples;
