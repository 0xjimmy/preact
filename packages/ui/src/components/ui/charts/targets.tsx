import { plotFocus, plotOutline } from "./focus";
import { useChartOptions } from "./options";
import { computed, useSignal, type Signal } from "@preact/signals";
import { useMemo } from "preact/hooks";
import { read, type Reactive } from "../../../lib/reactive";
import { isWritableSignal } from "../../../lib/writable-signal";
import type { TargetedPointerEvent } from "preact";

export type TargetReading = { readonly id: string; readonly label: string; readonly value: number };
export type ActivityGoal = TargetReading & { readonly unit: string; readonly goal: number };

type ChangeProps = { data: Reactive<readonly TargetReading[]>; unit: string } & ({ type: "waterfall"; initial: number } | { type: "diverging" });
type Scale = { value: Reactive<number>; max: number; unit: string };
type RuleProps = Scale & { step?: number } & ({ type: "bullet"; target: Reactive<number>; thresholds: readonly [number, number] } | { type: "meter"; warning: Reactive<number> });

/** A writable target or warning enables direct drag and keyboard control. Use whole units for a segmented meter. */
export type TargetChartProps = { label: string } & (
  ChangeProps | RuleProps | (Scale & { type: "gauge" }) | { type: "rings"; hidden?: Signal<readonly string[]>; data: Reactive<readonly ActivityGoal[]> }
);

const motion = "motion-safe:transition-[x,y,width,height,d,transform,stroke-dasharray] motion-safe:duration-[var(--plot-duration,180ms)]";
const ink = "var(--foreground)";
const muted = "var(--muted-foreground)";
const border = "var(--border)";
const stroke = "var(--plot-stroke, 2)";
const radius = "var(--plot-radius, 4)";
const gain = "var(--chart-2)";
const loss = "var(--chart-1)";
const signed = (n: number) => (n > 0 ? "+" : "") + n;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumSignificantDigits: 3 });
const ticks = [0, 0.25, 0.5, 0.75, 1];
const missing = <p role="status">No valid readings</p>;

function waterfall(data: readonly TargetReading[], initial: number, unit: string) {
  let balance = initial;
  const bars = [
    { id: "start", label: "Start", from: 0, to: initial, value: initial },
    ...data.map(({ id, label, value }) => {
      const from = balance;
      balance += value;
      return { id: "change-" + id, label, from, to: balance, value };
    }),
    { id: "end", label: "End", from: 0, to: balance, value: balance },
  ];
  const low = Math.min(0, ...bars.map((bar) => bar.to));
  const high = Math.max(0, ...bars.map((bar) => bar.to));
  if (!Number.isFinite(high - low)) return missing;
  const y = (n: number) => 142 - ((n - low) / (high - low || 1)) * 116;
  const step = 320 / bars.length;
  return (
    <>
      <svg class="w-full" height="176" role="img" aria-label={`Running total in ${unit}`} viewBox="0 0 320 186" text-anchor="middle" font-size="14" fill={ink}>
        <g opacity="var(--plot-grid, 1)" stroke={border} stroke-dasharray="3 4">
          {ticks.map((t) => (
            <path key={t} d={`M0 ${26 + 116 * t}h320`} />
          ))}
        </g>
        <path d={`M0 ${y(0)}h320`} stroke={muted} />
        {bars.map(({ id, label, value, from, to }, i) => {
          const x = (i + 0.5) * step;
          const top = y(Math.max(from, to));
          const bottom = y(Math.min(from, to));
          const change = i !== 0 && i !== bars.length - 1;
          const text = change ? signed(value) : String(value);
          return (
            <g key={id}>
              <desc>
                {label} · {text} {unit} · Balance {to}
              </desc>
              {i < bars.length - 1 && <path class={motion} d={`M${x + step * 0.32} ${y(to)}h${step * 0.36}`} stroke={muted} stroke-dasharray="3 2" />}
              <rect class={motion} x={x - step * 0.32} y={top} width={step * 0.64} height={bottom - top} rx={radius} fill={change ? (value < 0 ? loss : gain) : "var(--chart-3)"} />
              <text class={motion} transform={`translate(${x} ${value < 0 ? bottom + 15 : top - 7})`} direction="ltr" font-weight="600">
                {text.length > 6 ? compact.format(value) : text}
              </text>
              <text x={x} y="180" fill={muted}>
                {label.length * 8 > step ? label.slice(0, Math.max(1, Math.floor(step / 8) - 1)) + "…" : label}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption class="text-center text-sm">
        {initial} → {balance} {unit} · Net {signed(balance - initial)}
      </figcaption>
    </>
  );
}

function diverging(rows: readonly TargetReading[], unit: string) {
  const limit = Math.max(...rows.map((row) => Math.abs(row.value))) || 1;
  const step = 160 / rows.length;
  return (
    <>
      <svg class="w-full" height="178" role="img" aria-label={`Change in ${unit}`} viewBox="0 0 320 180" fill={ink} font-size="14">
        <g opacity="var(--plot-grid, 1)" stroke={border} stroke-dasharray="3 4">
          {ticks.map((t) => (
            <path key={t} d={`M${84 + t * 180} 4v160`} />
          ))}
        </g>
        <path d="M174 4v160" stroke={muted} stroke-width={stroke} />
        {rows.map(({ id, label, value }, i) => {
          const width = (Math.abs(value) / limit) * 90;
          const height = Math.min(20, step * 0.65);
          return (
            <g key={id} class={motion} transform={`translate(0 ${4 + (i + 0.5) * step})`}>
              <desc>
                {label} · {signed(value)} {unit}
              </desc>
              <text x="40" y="5" text-anchor="middle">
                {label.length > 10 ? label.slice(0, 9) + "…" : label}
              </text>
              <rect class={motion} x={value < 0 ? 174 - width : 174} y={-height / 2} width={width} height={height} rx={radius} fill={value < 0 ? loss : gain} />
              <text x="294" y="5" text-anchor="middle" direction="ltr" font-weight="600">
                {signed(value)}
              </text>
            </g>
          );
        })}
        <text x="174" y="178" fill={muted} text-anchor="middle">
          0
        </text>
      </svg>
      <figcaption class="text-center text-xs text-muted-foreground">Change in {unit}</figcaption>
    </>
  );
}

function Changes(props: ChangeProps) {
  const rows = read(props.data);
  const initial = props.type === "waterfall" ? props.initial : undefined;
  const { unit } = props;
  return useMemo(() => {
    if (!rows.length || rows.some(({ value }) => !Number.isFinite(value))) return missing;
    return initial === undefined ? diverging(rows, unit) : waterfall(rows, initial, unit);
  }, [initial, rows, unit]);
}

function Rule(props: RuleProps) {
  const { unit, max, step = 1 } = props;
  const value = read(props.value);
  const meter = props.type === "meter";
  const name = meter ? "Warning" : "Target";
  const threshold = meter ? props.warning : props.target;
  const editable = useChartOptions().selection && isWritableSignal(threshold);
  const { position, difference, limit, valid } = useMemo(() => {
    const limit = computed(() => read(threshold));
    const valid = computed(() => limit.value >= 0 && limit.value <= max && (!meter || Number.isInteger(limit.value)));
    const position = computed(() => 8 + 304 * (limit.value / max));
    const difference = computed(() => {
      const delta = Number((value - limit.value).toPrecision(12));
      return delta === 0 ? `At ${name.toLowerCase()}` : `${Math.abs(delta)} ${unit} ${delta > 0 ? "above" : "below"} ${name.toLowerCase()}`;
    });
    return { position, difference, limit, valid };
  }, [threshold, value, max, unit, name, meter]);
  if (!valid.value || !Number.isFinite(value) || value < 0 || !Number.isFinite(max) || max <= 0 || (meter && (!Number.isSafeInteger(max) || !Number.isSafeInteger(value))))
    return missing;
  if (!meter && !(0 <= props.thresholds[0] && props.thresholds[0] <= props.thresholds[1] && props.thresholds[1] <= max)) return missing;
  const increment = meter || !Number.isFinite(step) || step <= 0 ? 1 : step;
  function move(position: number) {
    if (isWritableSignal(threshold)) threshold.value = Math.max(0, Math.min(max, Number(position.toPrecision(12))));
  }
  function inspect(event: TargetedPointerEvent<SVGSVGElement>) {
    const svg = event.currentTarget;
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const { x } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    move(Math.round((((x - 8) / 304) * max) / increment) * increment);
  }
  const bands = meter ? [] : [0, ...props.thresholds, max];
  const labels = meter ? (max > 1 ? [0, Math.floor(max / 2), max] : [0, max]) : bands;
  return (
    <>
      <div class="flex flex-wrap items-baseline justify-between gap-1 text-sm">
        <strong class="text-xl">
          {value} {unit}
        </strong>
        <span>
          {name} {limit} {unit}
        </span>
      </div>
      <svg
        class={editable ? "w-full touch-pan-y cursor-ew-resize rounded-sm " + plotOutline : "w-full"}
        role={editable ? "slider" : "img"}
        aria-label={editable ? name + " in " + unit : `${value} of ${max} ${unit}`}
        viewBox="0 0 320 84"
        height="86"
        {...(editable && {
          ...plotFocus,
          tabIndex: 0,
          "aria-valuemin": 0,
          "aria-valuemax": max,
          "aria-valuenow": limit,
          onPointerDown: (event: TargetedPointerEvent<SVGSVGElement>) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            inspect(event);
          },
          onPointerMove: (event: TargetedPointerEvent<SVGSVGElement>) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) inspect(event);
          },
          onKeyDown: (event: KeyboardEvent) => {
            const next = {
              ArrowLeft: limit.peek() - increment,
              ArrowDown: limit.peek() - increment,
              ArrowRight: limit.peek() + increment,
              ArrowUp: limit.peek() + increment,
              Home: 0,
              End: max,
            }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            move(next);
          },
        })}
      >
        {meter ? (
          <g stroke-width="36" stroke-dasharray={`${(0.8 * 304) / max} ${(0.2 * 304) / max}`} stroke-dashoffset={(-0.1 * 304) / max}>
            <path d="M8 34h304" stroke={border} />
            <path class={motion} d={`M8 34h${304 * clamp(value / max)}`} stroke={gain} />
          </g>
        ) : (
          <>
            {bands.slice(1).map((end, i) => (
              <rect
                key={i}
                x={8 + (304 * bands[i]!) / max}
                y="16"
                width={(304 * (end - bands[i]!)) / max}
                height="36"
                fill={["var(--chart-1)", "var(--chart-4)", "var(--chart-2)"][i]}
                fill-opacity="var(--plot-fill, .18)"
              >
                <desc>
                  {bands[i]}–{end} {unit}
                </desc>
              </rect>
            ))}
            <rect class={motion} x="8" y="26" width={304 * clamp(value / max)} height="16" rx={radius} fill="var(--chart-3)" />
          </>
        )}
        <line x1={position} x2={position} y1="8" y2="60" stroke={ink} stroke-width={stroke} />
        <circle cx={position} cy="8" r="4" fill={ink} />
        <g text-anchor="middle" font-size="14" fill={muted}>
          {labels.map((n, i) => (
            <text key={i} x={Math.max(10, Math.min(304, 8 + (304 * n) / max))} y="78">
              {n}
            </text>
          ))}
        </g>
      </svg>
      <figcaption data-chart-reading aria-live="polite" class="text-center text-sm text-muted-foreground">
        {difference}
      </figcaption>
    </>
  );
}

function gauge(value: number, max: number, unit: string) {
  if (!Number.isFinite(value) || value < 0 || !Number.isFinite(max) || max <= 0) return missing;
  const ratio = clamp(value / max);
  const dial = "M40 134A110 110 0 0 1 260 134";
  return (
    <>
      <svg class="w-full" role="img" aria-label={`${value} of ${max} ${unit}`} height="176" viewBox="0 0 300 164" text-anchor="middle">
        <g fill="none" stroke-width="20">
          <path d={dial} stroke={border} />
          <path d={dial} pathLength="1" stroke={gain} stroke-dasharray={`${ratio} 1`} class={motion} />
        </g>
        <g opacity="var(--plot-grid, 1)" stroke={muted} stroke-width={stroke}>
          {Array.from({ length: 21 }, (_, i) => (
            <path key={i} transform={`rotate(${i * 9} 150 134)`} d={`M56 134h${i % 5 ? 4 : 9}`} />
          ))}
        </g>
        <circle class={motion} transform={`rotate(${ratio * 180} 150 134)`} cx="40" cy="134" r="6" fill={ink} stroke="var(--background)" stroke-width={stroke} />
        <text x="150" y="114" font-size="34" font-weight="600" fill={ink}>
          {value}
        </text>
        <g fill={muted} font-size="15">
          <text x="150" y="137">
            {unit}
          </text>
          <text x="40" y="158">
            0
          </text>
          <text x="260" y="158">
            {max}
          </text>
        </g>
      </svg>
      <figcaption class="text-center text-sm">
        Limit {max} {unit}
      </figcaption>
    </>
  );
}

function Rings({ data, hidden }: Extract<TargetChartProps, { type: "rings" }>) {
  const rows = read(data);
  const local = useSignal<readonly string[]>([]);
  const disabled = hidden ?? local;
  const omitted = disabled.value;
  if (!rows.length || rows.some(({ value, goal }) => !Number.isFinite(value) || !Number.isFinite(goal) || goal <= 0 || value < 0)) return missing;
  const step = 78 / rows.length;
  const color = (i: number) => `var(--chart-${1 + (i % 5)})`;
  return (
    <div class="grid grid-cols-[minmax(0,1.3fr)_minmax(7rem,1fr)] items-center gap-2">
      <svg class="w-full" viewBox="0 0 200 200" height="196" role="img" aria-label="Progress toward each goal">
        {rows.map(({ id, label, value, goal, unit }, i) => {
          const r = 96 - (i + 0.5) * step;
          return (
            <g key={id} display={omitted.includes(id) ? "none" : undefined} fill="none" stroke={color(i)} stroke-width={step * 0.8} transform="rotate(-90 100 100)">
              <desc>
                {label} · {value} of {goal} {unit}
              </desc>
              <circle cx="100" cy="100" r={r} stroke-opacity="var(--plot-fill, .18)" />
              <circle cx="100" cy="100" r={r} pathLength="1" stroke-dasharray={`${clamp(value / goal)} 1`} class={motion} />
            </g>
          );
        })}
      </svg>
      <ul class="grid gap-3 text-xs">
        {rows.map(({ id, label, goal, value, unit }, i) => (
          <li key={id}>
            <button
              type="button"
              class="grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-x-1.5 text-start aria-[pressed=false]:line-through"
              aria-pressed={!omitted.includes(id)}
              onClick={() => {
                disabled.value = omitted.includes(id) ? omitted.filter((item) => item !== id) : [...omitted, id];
              }}
            >
              <span class="size-2.5 rounded-full" style={{ background: color(i) }} />
              <span class="truncate font-medium">{label}</span>
              <span class="col-start-2 text-muted-foreground">
                {value} / {goal} {unit}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TargetChart(props: TargetChartProps) {
  return (
    <figure aria-label={props.label} data-slot="target-chart" class="flex w-full min-w-0 flex-col justify-center gap-3 tabular-nums">
      {props.type === "gauge" ? (
        gauge(read(props.value), props.max, props.unit)
      ) : props.type === "rings" ? (
        <Rings {...props} />
      ) : props.type === "waterfall" || props.type === "diverging" ? (
        <Changes {...props} />
      ) : (
        <Rule {...props} />
      )}
    </figure>
  );
}
