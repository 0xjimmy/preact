import { labelInk } from "./labels";
import { plotFocus, plotOutline } from "./focus";
import { useMarkSelection } from "./mark-selection";
import { computed, type Signal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import { useMemo } from "preact/hooks";
import { read, type Reactive } from "../../../lib/reactive";

type Series = { id: string; values: readonly (number | null)[] };
type Interval = { id: string; start: number; end: number };
type Clock = { ticks: readonly { at: number; label: string }[]; unit: string };

/** Use unique row and column names. Null marks a missing reading. Omit future periods from the row. */
export type TimeGridSpec =
  | { kind: "heatmap" | "retention"; columns: readonly string[]; rows: readonly Series[]; unit: string; domain?: readonly [number, number] }
  | { kind: "calendar"; /** First UTC date (YYYY-MM-DD). Weeks start on Monday. */ start: string; values: readonly (number | null)[]; unit: string }
  | { kind: "horizon"; columns: readonly string[]; rows: readonly Series[]; unit: string; /** Three bands, each this many units high. */ band: number }
  | (Clock & { kind: "timeline"; states: readonly string[]; rows: readonly { id: string; intervals: readonly (Interval & { state: string | null })[] }[] })
  | (Clock & { kind: "gantt"; tasks: readonly (Interval & { /** Fraction complete, from 0 to 1. */ progress: number })[] });

export type TimeGridChartProps = {
  spec: Reactive<TimeGridSpec>;
  label: string;
  /** Share the selected cell or interval with a second view. */
  cursor?: Signal<string | null>;
};

type Cell = { id: string; row: number; x: number; y: number; width: number; height: number; detail: string };
type Drawing = { cells: Cell[]; marks: ComponentChildren[] };

const border = "var(--border)";
const ink = "var(--foreground)";
const muted = "var(--muted-foreground)";
const radius = "var(--plot-radius, 4)";
const colour = (index: number) => `var(--chart-${(index % 5) + 1})`;
const clamp = (fraction: number) => Math.max(0, Math.min(1, fraction));
const ramp = (fraction: number) => `color-mix(in oklab, color-mix(in oklab, var(--chart-2) 76%, var(--foreground)) ${14 + 86 * clamp(fraction)}%, var(--background))`;
const short = (text: string, limit: number) => (text.length > limit ? text.slice(0, limit - 1) + "…" : text);
const left = 65;
const width = 270;
const top = 24;

function calendar(start: string, values: readonly (number | null)[]) {
  const first = Date.parse(start + "T00:00:00Z");
  const offset = (new Date(first).getUTCDay() + 6) % 7;
  const date = (i: number) => new Date(first + i * 86400000).toISOString().slice(0, 10);
  const columns = Array.from({ length: Math.ceil((values.length + offset) / 7) }, (_, i) => date(7 * i - offset).slice(5));
  const rows = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((id, r) => ({ id, values: columns.map((_, c) => values[c * 7 + r - offset]) }));
  return { columns, rows, date: (r: number, c: number) => date(c * 7 + r - offset) };
}

function drawGrid(spec: Exclude<TimeGridSpec, Clock>): Drawing {
  const grid = spec.kind === "calendar" ? calendar(spec.start, spec.values) : spec;
  const { columns, rows } = grid;
  const cells: Cell[] = [];
  const marks: ComponentChildren[] = [];
  const readings = rows.flatMap((row) => row.values.filter((value): value is number => Number.isFinite(value)));
  const [low, high] = ("domain" in spec && spec.domain) || [Math.min(0, ...readings), Math.max(0, ...readings)];
  const step = width / Math.max(1, columns.length);
  const stride = Math.max(1, Math.ceil((spec.kind === "calendar" ? 46 : 34) / step));
  const pitch = 140 / Math.max(1, rows.length);
  const band = spec.kind === "horizon" ? spec.band : 0;
  columns.forEach((label, c) => {
    if (c % stride === 0)
      marks.push(
        <text key={`tick-${label}`} x={Math.min(317, left + step * (c + 0.5))} y="15" text-anchor="middle">
          {short(label, spec.kind === "calendar" ? 5 : 4)}
        </text>,
      );
  });
  rows.forEach(({ id, values }, r) => {
    const y = top + pitch * r;
    marks.push(
      <text key={`label-${id}`} x={left - 6} y={y + pitch / 2 + 4} text-anchor="end">
        {short(id, 7)}
      </text>,
    );
    if (band > 0) {
      const base = y + pitch - 3;
      marks.push(<path key={`grid-${id}`} d={`M${left} ${base}h${width}`} stroke={border} opacity="var(--plot-grid, 1)" />);
      // A reading fills the lower bands before its remainder starts the next one.
      for (const level of [0, 1, 2]) {
        const d = values
          .slice(0, columns.length)
          .map((value, c) => {
            if (value == null || !Number.isFinite(value) || value <= level * band) return "";
            const h = clamp(value / band - level) * Math.max(0, pitch - 6);
            return `M${left + c * step} ${base}v-${h}h${step}v${h}Z`;
          })
          .join("");
        marks.push(<path key={`band-${id}-${level}`} d={d} fill={ramp(0.16 + level * 0.42)} />);
      }
    }
    columns.forEach((column, c) => {
      const value = values[c];
      if (value === undefined) return;
      const name = "date" in grid ? grid.date(r, c) : `${id} · ${column}`;
      const key = "date" in grid ? name : JSON.stringify([id, column]);
      const x = left + step * c;
      const missing = value === null || !Number.isFinite(value);
      const detail = `${name} · ${missing ? "No data" : value + spec.unit}`;
      cells.push({ id: key, row: r, x, y, width: step, height: pitch, detail });
      if (band > 0 && !missing) return;
      const fraction = missing ? 0 : clamp((value - low) / (high - low || 1));
      const inset = Math.min(1.5, step / 5, pitch / 5);
      marks.push(
        <g key={key}>
          <rect
            x={x + inset}
            y={y + inset}
            width={step - inset * 2}
            height={pitch - inset * 2}
            rx={radius}
            fill={missing ? "none" : ramp(fraction)}
            stroke={missing ? muted : "none"}
            stroke-dasharray="3 2"
          />
          {missing && <path d={`M${x + step * 0.35} ${y + pitch * 0.7}l${step * 0.3} -${pitch * 0.4}`} stroke={muted} />}
          {spec.kind === "retention" && !missing && step >= 36 && pitch >= 18 && (
            <text x={x + step / 2} y={y + pitch / 2 + 4} text-anchor="middle" fill={labelInk(ramp(fraction))} font-weight="500">
              {value}
            </text>
          )}
        </g>,
      );
    });
  });
  const levels = band > 0 ? [0, 1, 2] : [0, 1, 2, 3, 4];
  marks.push(
    <g key="legend">
      <text x="118" y="186" text-anchor="end">
        {band > 0 ? 0 : low}
      </text>
      {levels.map((i) => (
        <rect key={i} x={124 + (i * 100) / levels.length} y="175" width={100 / levels.length - 2} height="11" rx="2" fill={ramp(band > 0 ? 0.16 + i * 0.42 : i / 4)} />
      ))}
      <text x="229" y="186">
        {band > 0 ? 3 * band : high}
        {spec.unit}
      </text>
    </g>,
  );
  return { cells, marks };
}

function drawIntervals(spec: Extract<TimeGridSpec, Clock>): Drawing {
  const cells: Cell[] = [];
  const marks: ComponentChildren[] = [];
  const from = spec.ticks[0]?.at ?? 0;
  const to = spec.ticks.at(-1)?.at ?? from;
  if (to <= from) return { cells, marks };
  const x = (t: number) => left + width * clamp((t - from) / (to - from));
  const rows = spec.kind === "timeline" ? spec.rows : spec.tasks.map((task) => ({ id: task.id, intervals: [task] }));
  const pitch = (spec.kind === "timeline" ? 134 : 162) / Math.max(1, rows.length);
  for (const tick of spec.ticks) {
    marks.push(
      <g key={`tick-${tick.at}`}>
        <path d={`M${x(tick.at)} ${top}v${pitch * rows.length}`} stroke={border} opacity="var(--plot-grid, 1)" stroke-dasharray="3 3" />
        <text x={Math.min(320, x(tick.at))} y="15" text-anchor="middle">
          {tick.label}
        </text>
      </g>,
    );
  }
  rows.forEach(({ id, intervals }, r) => {
    const y = top + r * pitch;
    marks.push(
      <text key={`label-${id}`} x={left - 6} y={y + pitch / 2 + 4} text-anchor="end">
        {short(id, 7)}
      </text>,
    );
    for (const item of intervals) {
      const start = x(item.start);
      const span = x(item.end) - start;
      if (!(span > 0)) continue;
      const progress = "progress" in item ? clamp(item.progress) : null;
      const state = "state" in item ? item.state : null;
      const detail = `${id} · ${item.start}–${item.end}${spec.unit} · ${progress === null ? (state ?? "No data") : Math.round(progress * 100) + "%"}`;
      const key = JSON.stringify([id, item.id]);
      cells.push({ id: key, row: r, x: start, y: y + pitch * 0.16, width: span, height: pitch * 0.68, detail });
      const fill = spec.kind === "timeline" ? colour(Math.max(0, spec.states.indexOf(state ?? ""))) : colour(r);
      const gap = Math.min(span * 0.1, 0.8);
      const box = { x: start + gap, y: y + pitch * 0.21, width: span - gap * 2, height: pitch * 0.58, rx: radius };
      marks.push(
        progress !== null ? (
          <g key={key} fill={fill}>
            <rect {...box} fill-opacity="var(--plot-fill, .18)" stroke={fill} />
            <rect {...box} width={box.width * progress} />
          </g>
        ) : (
          <rect key={key} {...box} fill={state === null ? "none" : fill} stroke={state === null ? muted : "none"} stroke-dasharray="4 2" />
        ),
      );
    }
  });
  if (spec.kind === "timeline") {
    const labels = [...spec.states, null];
    labels.forEach((state, i) =>
      marks.push(
        <g key={state ?? "missing"} transform={`translate(${6 + (i * 334) / labels.length} 175)`}>
          <rect width="11" height="11" rx="2" fill={state === null ? "none" : colour(i)} stroke={state === null ? muted : "none"} stroke-dasharray="3 2" />
          <text x="16" y="10">
            {state ?? "No data"}
          </text>
        </g>,
      ),
    );
  }
  return { cells, marks };
}

/** The transparent targets and one movable outline share the exact projected cell bounds. */
export function TimeGridChart({ spec, label, cursor }: TimeGridChartProps) {
  const inspect = useMarkSelection(null, cursor);
  const { active: selected, outline, highlight } = inspect;
  const input = read(spec);
  const { cells, marks } = useMemo(() => ("ticks" in input ? drawIntervals(input) : drawGrid(input)), [input]);
  const focus = useMemo(() => {
    const first = input.kind === "calendar" ? cells.findIndex((cell) => cell.id === input.start) : 0;
    const index = computed(() => {
      const i = cells.findIndex((cell) => cell.id === selected.value);
      return i < 0 ? Math.max(0, first) : i;
    });
    const active = computed(() => cells[index.value]);
    return {
      index,
      detail: computed(() => active.value?.detail ?? "No data"),
      box: computed(() => {
        const cell = active.value;
        if (!cell || !outline || cell.id !== selected.value) return "";
        const box = ({ x, y, width, height }: Cell) => `M${x} ${y}h${width}v${height}h-${width}Z`;
        if (highlight === "cell" || "ticks" in input) return box(cell);
        return cells
          .filter((other) => (highlight !== "column" && other.row === cell.row) || (highlight !== "row" && other.x === cell.x))
          .map(box)
          .join("");
      }),
    };
  }, [cells, selected, input, outline, highlight]);
  if (!cells.length) return <p>{label} · No data</p>;
  return (
    <figure class="w-full min-w-0" onKeyDown={inspect.escape}>
      <svg
        {...plotFocus}
        class={"w-full max-h-52 rounded-sm " + plotOutline}
        viewBox="0 0 340 194"
        direction="ltr"
        font-size="13"
        fill={muted}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={cells.length - 1}
        aria-valuenow={focus.index}
        aria-valuetext={focus.detail}
        onBlur={inspect.leave}
        onKeyDown={(event) => {
          const i = focus.index.peek();
          const cell = cells[i]!;
          let next: Cell | undefined;
          switch (event.key) {
            case "Enter":
            case " ":
              event.preventDefault();
              if (!event.repeat) inspect.toggle(cell.id);
              return;
            case "Home":
              next = cells[0];
              break;
            case "End":
              next = cells.at(-1);
              break;
            case "ArrowLeft":
              next = cells[i - 1];
              break;
            case "ArrowRight":
              next = cells[i + 1];
              break;
            case "ArrowDown":
            case "ArrowUp": {
              const row = cell.row + (event.key === "ArrowUp" ? -1 : 1);
              const distance = (other: Cell) => Math.abs(other.x + other.width / 2 - cell.x - cell.width / 2);
              for (const candidate of cells) if (candidate.row === row && (!next || distance(candidate) < distance(next))) next = candidate;
              break;
            }
            default:
              return;
          }
          event.preventDefault();
          if (next) inspect.preview.value = next.id;
        }}
      >
        {marks}
        {cells.map((cell) => (
          <rect
            key={cell.id}
            x={cell.x}
            y={cell.y}
            width={cell.width}
            height={cell.height}
            fill="transparent"
            class="cursor-crosshair"
            {...inspect.target(cell.id)}
            onClick={() => inspect.toggle(cell.id)}
          >
            <desc>{cell.detail}</desc>
          </rect>
        ))}
        <path
          d={focus.box}
          data-chart-selection=""
          stroke={ink}
          stroke-width="var(--plot-stroke, 2)"
          fill="none"
          pointer-events="none"
          stroke-linejoin="round"
          class="motion-safe:transition-[d] motion-safe:duration-(--plot-duration)"
        />
      </svg>
      <figcaption class="text-center text-xs tabular-nums wrap-anywhere" dir="auto">
        {focus.detail}
      </figcaption>
    </figure>
  );
}
