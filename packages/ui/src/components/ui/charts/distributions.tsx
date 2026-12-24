import { NativeSelect } from "../native-select";
import { plotImage } from "./focus";
import { markMotion as motion, grid as border, ink, muted, paper, radius, stroke, seriesColor } from "./style";
import { read, type Reactive } from "../../../lib/reactive";
import { useMarkSelection } from "./mark-selection";
import { computed, type Signal } from "@preact/signals";
import { useMemo } from "preact/hooks";
import type { ComponentChildren } from "preact";

type Group = { readonly id: string; readonly label: string };
type Bounds = { low: number; high: number };
type Quartiles = { q1: number; median: number; q3: number };
type Density = Group &
  Quartiles & {
    n: number;
    /** Ordered samples of the same density scale across groups. */
    density: readonly (readonly [value: number, height: number])[];
  };

export type DistributionChartProps = { label: string; unit: string; selection?: Signal<string> } & (
  | { kind: "histogram"; bins: Reactive<readonly (Bounds & { count: number })[]> }
  | { kind: "box"; rows: Reactive<readonly (Group & Bounds & Quartiles & { outliers: readonly number[] })[]> }
  | { kind: "violin" | "ridgeline"; rows: Reactive<readonly Density[]> }
  | { kind: "beeswarm"; rows: Reactive<readonly (Group & { values: readonly number[] })[]> }
  | { kind: "interval"; rows: Reactive<readonly (Group & Bounds & { estimate: number })[]>; interval: string }
);

const bottom = 142;
const right = 302;

type Mark = Group & { reading: string; drawing: ComponentChildren };

function scale(values: number[], left: number) {
  const low = values.length ? Math.min(...values) : 0;
  const high = values.length ? Math.max(...values) : 1;
  const from = low === high ? low - 1 : low;
  const span = high === low ? 2 : high - low;
  const x = (value: number) => left + ((value - from) / span) * (right - left);
  const ticks = Array.from({ length: 5 }, (_, i) => from + (span * i) / 4);
  const axis = (
    <>
      <path d={ticks.map((v) => `M${x(v)} 8V${bottom}`).join("")} stroke={border} stroke-dasharray="3 4" opacity="var(--plot-grid, 1)" />
      {ticks.map((v, i) => (
        <text key={i} x={x(v)} y="159">
          {Number(v.toPrecision(4))}
        </text>
      ))}
    </>
  );
  return { x, axis };
}

function histogram({ bins: source, unit }: Extract<DistributionChartProps, { kind: "histogram" }>) {
  const bins = read(source);
  if (bins.some((b, i) => ![b.low, b.high, b.count].every(Number.isFinite) || b.low >= b.high || b.count < 0 || (i > 0 && bins[i - 1]!.high !== b.low)))
    return { marks: [], grid: null };
  const { x, axis } = scale(
    bins.flatMap((b) => [b.low, b.high]),
    30,
  );
  const peak = Math.max(1, ...bins.map((b) => b.count));
  const y = (n: number) => bottom - (n / peak) * 126;
  const marks = bins.map(({ low, high, count }) => {
    const width = x(high) - x(low);
    const id = `${low}–${high}`;
    return {
      id,
      label: `${id} ${unit}`,
      reading: `${count} ${count === 1 ? "observation" : "observations"}`,
      drawing: (
        <g class={motion} transform={`translate(${x(low)} 0)`}>
          <rect class={motion} y={y(count)} width={width} height={bottom - y(count)} rx={radius} fill={seriesColor(0)} stroke={paper} />
          <rect y="6" width={width} height={bottom - 6} fill="transparent" />
          {width >= 23 && (
            <text class={motion} x={width / 2} transform={`translate(0 ${y(count) - 5})`} fill={ink}>
              {count}
            </text>
          )}
        </g>
      ),
    };
  });
  const grid = (
    <>
      {axis}
      {[0, Math.ceil(peak / 2), peak]
        .filter((n, i, a) => a.indexOf(n) === i)
        .map((n) => (
          <g key={n}>
            <path d={`M30 ${y(n)}H${right}`} stroke={border} stroke-dasharray="3 4" opacity="var(--plot-grid, 1)" />
            <text x="13" y={y(n) + 4}>
              {n}
            </text>
          </g>
        ))}
    </>
  );
  return { marks, grid };
}

// Place each observation on the nearest free lane. Keep its measured x position.
function swarm(values: readonly number[], x: (v: number) => number, height: number) {
  const sorted = values.map((v, index) => ({ index, x: x(v) })).sort((a, b) => a.x - b.x);
  let step = 9;
  while (true) {
    const last: number[] = [];
    const points = sorted.map((point) => {
      let lane = 0;
      while (point.x - (last[lane] ?? -Infinity) < step) lane++;
      last[lane] = point.x;
      return { ...point, y: Math.ceil(lane / 2) * (lane % 2 ? -step : step) };
    });
    if ((2 * Math.floor(last.length / 2) + 1) * step <= height) {
      return points.map((p) => (
        <circle key={p.index} cx={p.x} cy={p.y} r={step * 0.44}>
          <desc>{values[p.index]}</desc>
        </circle>
      ));
    }
    step *= 0.85;
  }
}

function summaries(spec: Exclude<DistributionChartProps, { kind: "histogram" }>) {
  const { unit } = spec;
  const rows = read(spec.rows);
  if (
    rows.some((row) => {
      if ("values" in row) return false;
      if ("estimate" in row) return !Number.isFinite(row.estimate) || row.low > row.high;
      if (!(row.q1 <= row.median && row.median <= row.q3) || !Number.isFinite(row.q3 - row.q1)) return true;
      if ("outliers" in row) return row.low > row.q1 || row.high < row.q3;
      return !row.density.length || row.density.some(([v, d], i) => !Number.isFinite(d) || d < 0 || (i > 0 && v < row.density[i - 1]![0]));
    })
  )
    return { marks: [], grid: null };
  const values = rows.flatMap((row) => {
    if ("values" in row) return [...row.values];
    if ("density" in row) return [row.q1, row.q3, ...row.density.map(([value]) => value)];
    return [row.low, row.high, ...("outliers" in row ? row.outliers : [row.estimate])];
  });
  if (!values.length || !values.every(Number.isFinite)) return { marks: [], grid: null };
  const { x, axis } = scale(values, 68);
  const pitch = (bottom - 4) / rows.length;
  const peak = Math.max(0, ...rows.flatMap((r) => ("density" in r ? r.density.map(([, d]) => d) : []))) || 1;
  const marks: Mark[] = rows.map((row, i) => {
    const color = seriesColor(i);
    const ridge = spec.kind === "ridgeline";
    const center = 4 + pitch * (i + (ridge ? 0.93 : 0.5));
    const half = Math.min(12, pitch * 0.25);
    let drawing: ComponentChildren;
    let reading: string;
    if ("values" in row) {
      drawing = swarm(row.values, x, pitch * 0.94);
      reading = row.values.length ? `n=${row.values.length} · ${Math.min(...row.values)}–${Math.max(...row.values)} ${unit}` : "No observations";
    } else if ("density" in row) {
      const line = (factor: number) => row.density.map(([v, d]) => `${x(v)},${(factor * d) / peak}`);
      const top = line(ridge ? -pitch * 0.86 : -pitch * 0.43);
      const base = line(ridge ? 0 : pitch * 0.43).reverse();
      const y = ridge ? -4 : 0;
      drawing = (
        <>
          <path d={`M${[...top, ...base].join(" ")}Z`} fill-opacity="var(--plot-fill, .18)" stroke={color} stroke-width={stroke} stroke-linejoin="round" />
          <path class={motion} d={`M${x(row.q1)} ${y}H${x(row.q3)}`} stroke={ink} stroke-width="3" stroke-linecap="round" />
          <circle class={motion} cx={x(row.median)} cy={y} r="4" stroke={ink} stroke-width="1.5" fill={paper} />
        </>
      );
      reading = `n=${row.n} · Q1 / median / Q3  ${row.q1} / ${row.median} / ${row.q3} ${unit}`;
    } else {
      const lo = x(row.low);
      const hi = x(row.high);
      const whiskers = <path class={motion} d={`M${lo} 0H${hi}M${lo} -6v12M${hi} -6v12`} stroke={color} stroke-width={stroke} />;
      if ("estimate" in row) {
        drawing = (
          <>
            {whiskers}
            <circle class={motion} cx={x(row.estimate)} r="6" stroke={paper} stroke-width="1.5" />
          </>
        );
        reading = `${row.estimate} ${unit} · ${spec.kind === "interval" ? spec.interval : ""} ${row.low}–${row.high}`;
      } else {
        drawing = (
          <>
            {whiskers}
            <rect class={motion} x={x(row.q1)} y={-half} width={x(row.q3) - x(row.q1)} height={2 * half} fill={paper} />
            <rect
              class={motion}
              x={x(row.q1)}
              y={-half}
              width={x(row.q3) - x(row.q1)}
              height={2 * half}
              rx={radius}
              fill-opacity="var(--plot-fill, .18)"
              stroke={color}
              stroke-width={stroke}
            />
            <path class={motion} d={`M${x(row.median)} ${-half}v${half * 2}`} stroke={ink} stroke-width={stroke} />
            {row.outliers.map((v, j) => (
              <circle key={j} cx={x(v)} r="3" fill={paper} stroke={color} stroke-width={stroke}>
                <desc>{v}</desc>
              </circle>
            ))}
          </>
        );
        reading = `Q1 / median / Q3  ${row.q1} / ${row.median} / ${row.q3} ${unit} · limits ${row.low}–${row.high}`;
      }
    }
    return {
      id: row.id,
      label: row.label,
      reading,
      drawing: (
        <g class={motion} transform={`translate(0 ${center})`} fill={color}>
          <rect y={-pitch * (ridge ? 0.93 : 0.5)} width="320" height={pitch} fill="transparent" />
          <text x="56" text-anchor="end" y={ridge ? -pitch * 0.32 : 4} fill={ink}>
            {row.label}
          </text>
          {drawing}
        </g>
      ),
    };
  });
  return { marks, grid: axis };
}

/** Supply adjacent bins, ordered summaries or raw groups. Numeric axes increase to the right in both locales. */
export function DistributionChart(props: DistributionChartProps) {
  const inspect = useMarkSelection("", props.selection);
  const { active: selected, selection, outline } = inspect;
  const { marks, grid } = useMemo(() => computed(() => (props.kind === "histogram" ? histogram(props) : summaries(props))), [props]).value;
  const bindings = useMemo(() => {
    const active = computed(() => marks.find((m) => m.id === selected.value) ?? marks[0]);
    return {
      id: computed(() => active.value?.id ?? ""),
      detail: computed(() => active.value?.reading ?? ""),
      opacity: marks.map((mark) => computed(() => (active.value === mark ? 1 : 0.68))),
    };
  }, [selected, marks]);
  if (!marks.length) return <p>No observations</p>;
  return (
    <figure onKeyDown={inspect.escape} class="w-full" data-slot="distribution-chart">
      <svg
        {...plotImage()}
        {...inspect.marks}
        aria-label={props.label}
        viewBox="0 0 320 166"
        style={{ minHeight: 145, maxHeight: 190 }}
        direction="ltr"
        font-size="12"
        fill={muted}
        text-anchor="middle"
      >
        {grid}
        {marks.map((mark, index) => (
          <g key={mark.id} opacity={outline ? bindings.opacity[index]! : 1} class={selection ? "cursor-pointer" : undefined} data-chart-mark={mark.id}>
            <desc>
              {mark.label} · {mark.reading}
            </desc>
            {mark.drawing}
          </g>
        ))}
      </svg>
      <figcaption class="mt-2 grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-2 text-xs leading-relaxed tabular-nums wrap-anywhere">
        <NativeSelect
          onBlur={inspect.leave}
          aria-label={`Inspect ${props.label}`}
          class="h-8 truncate text-xs md:text-xs"
          value={bindings.id}
          onChange={(event) => inspect.choose(event.currentTarget.value)}
        >
          {marks.map((mark) => (
            <option key={mark.id} value={mark.id}>
              {mark.label}
            </option>
          ))}
        </NativeSelect>
        <output>{bindings.detail}</output>
      </figcaption>
    </figure>
  );
}
