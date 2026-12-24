import { plotFocus } from "./focus";
import { computed, useSignal, type Signal } from "@preact/signals";
import { useId, useMemo } from "preact/hooks";
import { lineSegments } from "../../../lib/line-segments";
import { read, type Reactive } from "../../../lib/reactive";
import { Button } from "../button";
import { scaledDomain, useChartViewport, type ChartViewport } from "./viewport";

export type { ChartViewport } from "./viewport";

/** Use unique numeric times. Explicit nulls mark gaps, including at irregular intervals. */
export type TrendRow = { time: number; label: string; values: Readonly<Record<string, number | null>> };
export type TrendLayer = { id: string; label: string; color?: string } & (
  { mark: "line" | "step"; dots?: boolean; dashed?: boolean } | { mark: "area"; baseline?: number } | { mark: "band"; low: string; high: string }
);
export type TrendChartProps = {
  label: string;
  data: Reactive<readonly TrendRow[]>;
  layers: readonly TrendLayer[];
  layout?: "overlay" | "stream" | "panels";
  viewport?: ChartViewport;
  range?: Reactive<readonly [number, number] | null>;
  /** Share domain time across views. Each view resolves its nearest observation. */
  cursor?: Signal<number | null>;
};

const top = 10,
  bottom = 143,
  right = 348;
const ink = (layer: TrendLayer, index: number) => layer.color ?? `var(--chart-${1 + (index % 5)})`;
const tick = new Intl.NumberFormat("en", { notation: "compact", maximumSignificantDigits: 3 });

function nearest(rows: readonly TrendRow[], time: number) {
  let left = 0,
    right = rows.length - 1;
  while (left < right) {
    const mid = (left + right) >>> 1;
    if (rows[mid]!.time < time) left = mid + 1;
    else right = mid;
  }
  return left && time - rows[left - 1]!.time < rows[left]!.time - time ? left - 1 : left;
}

function value(row: TrendRow, layer: TrendLayer) {
  const first = row.values[layer.mark === "band" ? layer.low : layer.id];
  const second = layer.mark === "band" ? row.values[layer.high] : first;
  if (first == null || second == null || !Number.isFinite(first) || !Number.isFinite(second)) return null;
  return layer.mark === "band" ? `${first}–${second}` : first;
}

/** Project both edges together so a gap in either edge breaks the fill. */
function project(rows: readonly TrendRow[], layers: readonly TrendLayer[], stream: boolean) {
  const offsets = rows.map((row) => (stream ? -layers.reduce((sum, layer) => sum + (row.values[layer.id] ?? NaN), 0) / 2 : 0));
  let min = Infinity,
    max = -Infinity;
  const series = layers.map((layer) => {
    const lower: number[] = [];
    const upper = rows.map((row, i) => {
      const v = row.values[layer.mark === "band" ? layer.high : layer.id];
      const base = stream ? offsets[i] : layer.mark === "band" ? row.values[layer.low] : layer.mark === "area" ? (layer.baseline ?? 0) : v;
      if (v == null || base == null || !Number.isFinite(base) || !Number.isFinite(v)) return null;
      const end = stream ? (offsets[i] = base + v) : v;
      lower[i] = base;
      min = Math.min(min, base, end);
      max = Math.max(max, base, end);
      return end;
    });
    return {
      layer,
      lower,
      runs: lineSegments(
        upper,
        (i) => i,
        (v) => v,
      ),
    };
  });
  if (min === max) {
    min--;
    max++;
  }
  return { series, min, max };
}

function path(points: readonly { x: number; y: number }[], mode: "step" | "smooth" | "straight") {
  return points
    .map(({ x, y }, i) => {
      if (!i) return `M${x} ${y}`;
      if (mode === "step") return `H${x}V${y}`;
      if (mode === "straight") return `L${x} ${y}`;
      const prev = points[i - 1]!,
        mid = (prev.x + x) / 2;
      return `C${mid} ${prev.y} ${mid} ${y} ${x} ${y}`;
    })
    .join("");
}

export function TrendChart({ label, data, layers, layout = "overlay", range = null, viewport, cursor }: TrendChartProps) {
  const local = useSignal<number | null>(null);
  const time = cursor ?? local;
  const window = read(range);
  const source = read(data);
  const samples = useMemo(
    () => source.filter((row) => Number.isFinite(row.time) && (!window || (row.time >= window[0] && row.time <= window[1]))).sort((a, b) => a.time - b.time),
    [source, window],
  );
  const stream = layout === "stream",
    panels = layout === "panels";
  const left = panels ? 60 : stream ? 12 : 42;
  const clip = useId();
  const times = useMemo(() => samples.map((row) => row.time), [samples]);
  const {
    range: zoomRange,
    bind,
    reset,
    zoomed,
    axis,
    xAxis,
    yAxis,
    yScale,
  } = useChartViewport<SVGSVGElement>(times, {
    viewport,
    start: left / 360,
    end: right / 360,
    onInspect(fraction) {
      if (!rows.length) return;
      time.value = rows[nearest(rows, first + fraction * (last - first))]!.time;
    },
  });
  const rows = zoomRange ? samples.filter((row) => row.time >= zoomRange[0] && row.time <= zoomRange[1]) : samples;
  const selected = useMemo(() => computed(() => nearest(rows, time.value ?? Infinity)), [rows, time]);
  // Keep full paths and a stable y scale when a segment crosses a viewport edge.
  const { series, min: low, max: high } = useMemo(() => project(samples, layers, stream), [samples, layers, stream]);
  if (!Number.isFinite(low)) return <p class="text-sm text-muted-foreground">{label} · No observations</p>;
  const first = zoomRange?.[0] ?? window?.[0] ?? samples[0]!.time,
    last = zoomRange?.[1] ?? window?.[1] ?? samples.at(-1)!.time;
  const x = (t: number) => left + (right - left) * (first === last ? 0.5 : (t - first) / (last - first));
  const pane = (bottom - top) / (panels ? layers.length : 1);
  const domains = (panels ? layers : [undefined]).map((layer) => scaledDomain([low, high], yScale(layer?.id ?? "")));
  const [min, max] = domains[0]!;
  const y = (v: number, index = 0) => {
    const [a, b] = domains[panels ? index : 0]!;
    return top + (panels ? index * pane : 0) + ((b - v) / (b - a)) * (pane - (panels ? 8 : 0));
  };
  const ticks = rows.length ? [0, 0.33, 0.66, 1].map((f) => nearest(rows, first + f * (last - first))) : [];
  let previous = -Infinity;
  return (
    <figure {...plotFocus} data-slot="trend-chart" aria-label={label} class="group/trend grid w-full grid-cols-1 text-xs tabular-nums">
      {rows.length > 0 && <TrendInput selected={selected} rows={rows} layers={layers} time={time} label={label} onKeyDown={bind.onKeyDown} />}
      <svg
        viewBox="0 0 360 170"
        direction="ltr"
        class="col-start-1 row-start-1 w-full select-none rounded-sm focus:not-focus-visible:outline-none focus-visible:outline-2 peer-focus-visible:outline-2 outline-ring group-data-pointer-focus/trend:outline-none!"
        role="img"
        aria-label={label}
        font-size="12"
        {...bind}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch" && !cursor && !event.currentTarget.parentElement?.matches(":has(:focus-visible):not([data-pointer-focus])")) local.value = null;
        }}
        onClick={(event) => {
          // Scripted focus on a range input can set :focus-visible even after a pointer click.
          const figure = event.currentTarget.parentElement;
          const input = figure?.querySelector("input");
          if (!input) return;
          input.focus({ preventScroll: true });
          if (event.detail) figure?.setAttribute("data-pointer-focus", "");
        }}
        tabIndex={rows.length ? undefined : 0}
      >
        {(zoomRange || zoomed) && (
          <defs>
            {domains.map((_, i) => (
              <clipPath key={i} id={clip + "-" + i}>
                <rect x={left} y={top + i * pane - 4} width={right - left} height={pane + (panels ? 0 : 8)} />
              </clipPath>
            ))}
          </defs>
        )}
        {!stream &&
          !panels &&
          [min, (min + max) / 2, max].map((v) => (
            <g key={v}>
              <line x1={left} x2={right} y1={y(v)} y2={y(v)} stroke="var(--border)" opacity="var(--plot-grid, 1)" />
              <text x={left - 7} text-anchor="end" y={y(v) + 4} fill="var(--muted-foreground)">
                {tick.format(v)}
              </text>
            </g>
          ))}
        {series.map(({ layer, runs, lower }, index) => {
          const color = ink(layer, index);
          const mode = stream ? "smooth" : layer.mark === "step" ? "step" : "straight";
          return (
            <g key={layer.id} fill={color} class="motion-safe:transition-colors motion-safe:duration-(--plot-duration)">
              {panels && (
                <>
                  <text y={top + pane * (index + 0.5)} x={0}>
                    {layer.label}
                  </text>
                  <line x1={left} x2={right} y1={y(domains[index]![0], index)} y2={y(domains[index]![0], index)} stroke="var(--border)" opacity="var(--plot-grid, 1)" />
                </>
              )}
              <g clip-path={zoomRange || zoomed ? `url(#${clip}-${panels ? index : 0})` : undefined}>
                {runs.map((run) => {
                  const points = run.map((p) => ({ x: x(samples[p.x]!.time), y: y(p.y, index) }));
                  const edge = path(points, mode);
                  const fill = stream || layer.mark === "area" || layer.mark === "band";
                  const reverse = fill ? path(run.map((p) => ({ x: x(samples[p.x]!.time), y: y(lower[p.x]!, index) })).reverse(), mode).slice(1) : "";
                  return (
                    <g key={samples[run[0]!.x]!.time}>
                      {fill && <path d={`${edge}L${reverse}Z`} fill-opacity={stream ? 1 : "var(--plot-fill, .18)"} />}
                      {!stream && layer.mark !== "band" && (
                        <path
                          d={edge}
                          fill="none"
                          stroke={color}
                          stroke-width="var(--plot-stroke, 2)"
                          stroke-linejoin="round"
                          stroke-linecap="round"
                          stroke-dasharray={"dashed" in layer && layer.dashed ? "5 5" : undefined}
                        />
                      )}
                      {(run.length === 1 || ("dots" in layer && layer.dots)) &&
                        points.map((p) => <circle key={p.x} cx={p.x} cy={p.y} r="3.5" stroke="var(--background)" stroke-width="1.5" />)}
                    </g>
                  );
                })}
              </g>
            </g>
          );
        })}
        {[...new Set(ticks)].map((i) => {
          const row = rows[i]!,
            pos = x(row.time);
          if (i !== rows.length - 1 && (pos - previous < 65 || x(rows.at(-1)!.time) - pos < 65)) return null;
          previous = pos;
          return (
            <text key={row.time} x={pos} y="166" text-anchor={pos < 30 ? "start" : pos > 330 ? "end" : "middle"} fill="var(--muted-foreground)">
              {row.label}
            </text>
          );
        })}
        {rows.length > 0 && <Guide rows={rows} selected={selected} x={x} />}
      </svg>
      {xAxis && (
        <div
          {...axis(label + " horizontal scale")}
          style={{ marginLeft: left / 3.6 + "%", marginRight: (360 - right) / 3.6 + "%", gridArea: "1 / 1", alignSelf: "end", height: "15%", minHeight: 24, position: "relative" }}
        />
      )}
      {yAxis &&
        domains.map((_, i) => {
          const layer = panels ? layers[i] : undefined;
          return (
            <div
              key={layer?.id ?? ""}
              {...axis(label + " " + (layer ? layer.label + " " : "") + "vertical scale", layer?.id ?? "")}
              style={{
                gridArea: "1 / 1",
                position: "relative",
                alignSelf: "start",
                top: (top + i * pane) / 1.7 + "%",
                height: pane / 1.7 + "%",
                width: left / 3.6 + "%",
                minWidth: 24,
                justifySelf: "left",
              }}
            />
          );
        })}
      <figcaption class="mt-2 flex flex-wrap items-center gap-2">
        {rows.length ? <Readout rows={rows} selected={selected} layers={layers} /> : "No readings in view"}
        {zoomed && (
          <Button class="ms-auto" type="button" size="xs" variant="outline" onClick={reset}>
            Reset zoom
          </Button>
        )}
      </figcaption>
    </figure>
  );
}

type Reading = { rows: readonly TrendRow[]; selected: Reactive<number> };

function Guide({ rows, selected, x }: Reading & { x: (time: number) => number }) {
  const position = x(rows[read(selected)]!.time);
  return <line data-chart-guide="" x1={position} x2={position} y1={top} y2={bottom} stroke="var(--muted-foreground)" stroke-dasharray="3 3" />;
}

type Detail = Reading & { layers: readonly TrendLayer[] };

function TrendInput({ rows, selected, time, label, layers, onKeyDown }: Detail & { time: Signal<number | null>; label: string; onKeyDown: (event: KeyboardEvent) => void }) {
  const index = read(selected),
    row = rows[index]!;
  return (
    <input
      type="range"
      dir="ltr"
      class="peer sr-only"
      aria-label={label}
      min={0}
      max={rows.length - 1}
      value={index}
      aria-valuetext={[row.label, ...layers.map((l) => l.label + " " + (value(row, l) ?? "missing"))].join(", ")}
      onKeyDown={onKeyDown}
      onInput={(e) => {
        time.value = rows[e.currentTarget.valueAsNumber]!.time;
      }}
    />
  );
}

function Readout({ rows, selected, layers }: Detail) {
  const row = rows[read(selected)]!;
  return (
    <span data-chart-reading="" class="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span class="font-medium">{row.label} </span>
      {layers.map((layer, i) => (
        <span key={layer.id} class="inline-flex items-center gap-1.5">
          <span class="size-2 rounded-full" style={{ background: ink(layer, i) }} />
          <span class="text-muted-foreground">{layer.label} </span>
          {value(row, layer) ?? "—"}{" "}
        </span>
      ))}
    </span>
  );
}
