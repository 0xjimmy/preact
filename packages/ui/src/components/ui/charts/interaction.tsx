import { NativeSelect } from "../native-select";
import { nearestIndex } from "./viewport";
import { plotFocus, plotOutline } from "./focus";
import { ChevronLeft, ChevronRight } from "../../../lib/icons";
import { batch, computed, useSignal, type Signal } from "@preact/signals";
import { useMemo, useEffect, useRef } from "preact/hooks";
import { read, type Reactive } from "../../../lib/reactive";
export { LayerPlot } from "./markets";

type Range = readonly [start: number, end: number];

export type ChartBrushProps = {
  "aria-label": string;
  /** Samples in ascending x order. Both handles snap to observed values. */
  data: Reactive<readonly (readonly [x: number, y: number])[]>;
  range: Signal<Range>;
  variant?: "line" | "bars";
  /** Hide when a linked plot already provides the same reset action. */
  reset?: boolean;
  format?: (x: number) => string;
};

const button = "rounded-md border px-2 py-1 text-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";
function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

/** The application owns the selected domain. Drag the centre to pan, or change either edge. */
export function ChartBrush({ "aria-label": label, data, range, variant = "line", reset = true, format = String }: ChartBrushProps) {
  const drag = useRef<{ edge: 0 | 1 | null; from: number; a: number; b: number } | null>(null);
  const rows = read(data);
  // A drag changes only the window. Rebuild the overview when its samples or variant change.
  const overview = useMemo(() => {
    if (rows.length < 2) return null;
    const lo = rows[0]![0],
      hi = rows.at(-1)![0];
    const x = (index: number) => (rows[index]![0] - lo) / (hi - lo || 1);
    let min = variant === "bars" ? 0 : Infinity,
      max = variant === "bars" ? 0 : -Infinity;
    for (const [, value] of rows) {
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
    const y = (v: number) => (max === min ? 25 : 46 - (42 * (v - min)) / (max - min));
    const points = variant === "line" ? rows.map(([, v], i) => `${x(i) * 360},${y(v)}`).join(" ") : undefined;
    return { lo, hi, x, y, points };
  }, [rows, variant]);
  if (!overview) return <p class="text-sm text-muted-foreground">Select from at least two observations.</p>;
  const { lo, hi, x, y, points } = overview;
  const last = rows.length - 1;
  const nearest = (v: number) => nearestIndex(rows, v, (row) => row[0], true);
  const left = Math.min(last - 1, nearest(range.value[0]));
  const right = Math.max(left + 1, nearest(range.value[1]));
  function move(a: number, b: number) {
    const start = rows[a]![0];
    const end = rows[b]![0];
    if (range.peek()[0] !== start || range.peek()[1] !== end) range.value = [start, end];
  }
  function resize(edge: 0 | 1, index: number) {
    if (edge === 0) move(clamp(index, 0, right - 1), right);
    else move(left, clamp(index, left + 1, last));
  }
  const point = (rect: DOMRect, clientX: number) => nearest(lo + ((clientX - rect.left) / rect.width) * (hi - lo));
  return (
    <div data-slot="chart-brush" class="grid min-w-0 gap-1 text-xs">
      <div
        dir="ltr"
        class="relative mx-2 touch-none select-none rounded-md bg-muted/40"
        onPointerDown={(event) => {
          const el = event.currentTarget;
          const index = point(el.getBoundingClientRect(), event.clientX);
          const handle = (event.target as Element).closest("[data-edge]");
          const edge = handle ? (handle.getAttribute("data-edge") === "0" ? 0 : 1) : index <= left ? 0 : index >= right ? 1 : null;
          drag.current = { edge, from: index, a: left, b: right };
          el.setPointerCapture(event.pointerId);
          if (edge !== null && !handle) resize(edge, index);
        }}
        onPointerMove={(event) => {
          const state = drag.current;
          if (!state || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const i = point(event.currentTarget.getBoundingClientRect(), event.clientX);
          if (state.edge === null) {
            const delta = clamp(i - state.from, -state.a, last - state.b);
            move(state.a + delta, state.b + delta);
          } else resize(state.edge, i);
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <svg aria-hidden="true" class="w-full" viewBox="0 0 360 50" preserveAspectRatio="none" height={variant === "bars" ? 130 : 48}>
          {variant === "bars" ? (
            rows.map(([value, count], i) => {
              const size = 256 / rows.length;
              return (
                <rect
                  key={value}
                  x={x(i) * (360 - size)}
                  width={size}
                  y={y(Math.max(count, 0))}
                  height={Math.abs(y(count) - y(0))}
                  fill={i >= left && i <= right ? "var(--chart-1)" : "var(--muted-foreground)"}
                  opacity={i >= left && i <= right ? 1 : 0.25}
                  rx="var(--plot-radius, 4)"
                  class="motion-safe:transition-opacity motion-safe:duration-[var(--plot-duration,180ms)]"
                />
              );
            })
          ) : (
            <polyline points={points} fill="none" stroke="var(--chart-1)" stroke-width="var(--plot-stroke, 2)" vector-effect="non-scaling-stroke" />
          )}
        </svg>
        <div
          aria-hidden="true"
          class="absolute inset-y-0 cursor-grab border-x-2 border-foreground bg-foreground/5 active:cursor-grabbing"
          style={{ left: x(left) * 100 + "%", right: (1 - x(right)) * 100 + "%" }}
        />
        {([left, right] as const).map((i, edge) => {
          const start = edge === 0;
          const low = start ? 0 : left + 1;
          const high = start ? right - 1 : last;
          return (
            <div
              key={edge}
              data-edge={edge}
              role="slider"
              aria-label={label + (start ? " start" : " end")}
              aria-valuemin={rows[low]![0]}
              aria-valuemax={rows[high]![0]}
              aria-valuenow={rows[i]![0]}
              aria-valuetext={format(rows[i]![0])}
              tabIndex={0}
              style={{ left: x(i) * 100 + "%" }}
              {...plotFocus}
              class={"absolute top-1/2 grid size-6 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-md " + plotOutline}
              onKeyDown={(event) => {
                const next = { ArrowLeft: i - 1, ArrowDown: i - 1, ArrowUp: i + 1, ArrowRight: i + 1, Home: low, End: high }[event.key];
                if (next === undefined) return;
                event.preventDefault();
                resize(start ? 0 : 1, next);
              }}
            >
              <span class="h-6 w-3 rounded-sm border-[3px] border-foreground bg-background" />
            </div>
          );
        })}
      </div>
      <div class="flex items-center justify-between gap-2 tabular-nums">
        <span dir="ltr">
          {format(rows[left]![0])} – {format(rows[right]![0])}
        </span>
        {reset && (
          <button type="button" class={button} disabled={left === 0 && right === last} onClick={() => move(0, last)}>
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

export type ChartPlaybackProps = {
  "aria-label": string;
  /** Index into a finite recording. The caller decides how to display its current frame. */
  index: Signal<number>;
  length: number;
  /** Start a new pass at this frame, for example after filling the first live window. */
  restartAt?: number;
  running?: Signal<boolean>;
  interval?: number;
  mode?: "stream" | "replay";
};

export function ChartPlayback({ index, length, restartAt = 0, running, interval = 800, mode = "replay", "aria-label": label }: ChartPlaybackProps) {
  const local = useSignal(false);
  const speed = useSignal(1);
  const playing = running ?? local;
  const active = playing.value;
  const rate = speed.value;
  const end = Math.max(0, length - 1);
  const frame = useMemo(() => computed(() => index.value + 1), [index]);
  const atStart = useMemo(() => computed(() => index.value <= 0), [index]);
  const atEnd = useMemo(() => computed(() => index.value >= end), [index, end]);
  const action = useMemo(() => computed(() => (playing.value ? "Pause" : atEnd.value ? "Restart" : mode === "stream" ? "Resume" : "Play")), [playing, atEnd, mode]);
  function seek(next: number) {
    batch(() => {
      playing.value = false;
      index.value = clamp(next, 0, end);
    });
  }
  // Own the browser clock only while playing. Dispose on pause, rate change and unmount.
  useEffect(() => {
    if (!active || !end || !(interval > 0) || !Number.isFinite(interval)) return;
    const id = setInterval(
      () =>
        batch(() => {
          if (!playing.peek()) return;
          index.value = Math.min(end, index.peek() + 1);
          if (index.peek() === end) playing.value = false;
        }),
      interval / rate,
    );
    return () => clearInterval(id);
  }, [index, playing, active, interval, rate, end]);
  return (
    <div role="group" aria-label={label} data-slot="chart-playback" class="flex min-w-0 flex-wrap items-center gap-1.5 text-xs">
      <button
        type="button"
        class={button}
        disabled={!end}
        onClick={() =>
          batch(() => {
            if (!active && index.peek() >= end) index.value = clamp(Math.trunc(restartAt), 0, end - 1);
            playing.value = !active;
          })
        }
      >
        {action}
      </button>
      {mode === "replay" && (
        <>
          <button type="button" class={button} aria-label={label + " previous frame"} disabled={atStart} onClick={() => seek(index.peek() - 1)}>
            <ChevronLeft aria-hidden="true" class="size-3.5 rtl:rotate-180" />
          </button>
          <button type="button" class={button} aria-label={label + " next frame"} disabled={atEnd} onClick={() => seek(index.peek() + 1)}>
            <ChevronRight aria-hidden="true" class="size-3.5 rtl:rotate-180" />
          </button>
          <input
            aria-label={label + " frame"}
            type="number"
            class="min-w-0 w-13 rounded-md border px-1.5 py-1 tabular-nums"
            min={1}
            max={length}
            value={frame}
            disabled={!end}
            onInput={({ currentTarget: input }) => {
              if (input.value && input.validity.valid) seek(input.valueAsNumber - 1);
              else playing.value = false;
            }}
            onBlur={(event) => {
              event.currentTarget.value = String(index.peek() + 1);
            }}
          />
          <span class="text-muted-foreground">/ {length}</span>
          <NativeSelect
            aria-label={label + " speed"}
            class="h-8 text-xs md:text-xs"
            value={speed}
            onChange={(event) => {
              speed.value = Number(event.currentTarget.value);
            }}
          >
            {[0.5, 1, 2, 4].map((n) => (
              <option key={n} value={n}>
                {n}×
              </option>
            ))}
          </NativeSelect>
        </>
      )}
      {mode === "stream" && (
        <span class="ms-auto tabular-nums text-muted-foreground">
          {length ? frame : 0} / {length}
        </span>
      )}
    </div>
  );
}
