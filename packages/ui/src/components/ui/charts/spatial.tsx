import { fade, grid, ink, muted, paper, radius, seriesColor, stroke } from "./style";
import { plotFocus, plotOutline } from "./focus";
import { batch, useSignal, type Signal } from "@preact/signals";
import type { ComponentChildren, TargetedPointerEvent } from "preact";
import { useMemo, useRef } from "preact/hooks";
import { useChartOptions } from "./options";
import { read, type Reactive } from "../../../lib/reactive";

export type SpatialPoint = readonly [x: number, y: number, z: number];
type Field = readonly (readonly number[])[];
type Camera = { angle?: Signal<number>; flat?: Signal<boolean> };

export type SpatialChartProps = { label: string } & (
  | ({ type: "surface"; data: Reactive<Field> } & Camera)
  | ({ type: "scatter" | "trajectory"; data: Reactive<readonly SpatialPoint[]> } & Camera)
  | { type: "contour"; data: Reactive<Field>; levels: readonly number[] }
  | { type: "waveform"; data: Reactive<readonly number[]>; sampleRate: number }
  | { type: "polar"; data: Reactive<readonly number[]>; period: number; unit: string }
);

const colors = [0, 1, 2, 3, 4].map(seriesColor);
const ramp = colors.map((color, i) => `${color} ${i * 20}% ${(i + 1) * 20}%`).join(",");
const buttonClass =
  "h-8 rounded-md border bg-background px-2 font-medium focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-muted motion-safe:transition-colors motion-safe:duration-[var(--plot-duration,180ms)] hover:bg-muted disabled:opacity-40";
const round = (n: number) => Math.round(n * 100) / 100;
const coord = (x: number, y: number) => `${round(x)},${round(y)}`;
const tone = (fraction: number) => colors[Math.min(4, Math.floor(fraction * 5))];
const steps = [0, 0.25, 0.5, 0.75, 1];

function scale(values: readonly number[]) {
  const low = values.reduce((a, b) => Math.min(a, b), Infinity);
  const high = values.reduce((a, b) => Math.max(a, b), -Infinity);
  return { low, high, fraction: (value: number) => (high === low ? 0.5 : (value - low) / (high - low)) };
}

type Control = {
  value: number;
  max: number;
  reading: string;
  set: (n: number) => void;
  // Samples follow the pointer. A camera rotates only on a deliberate drag or tap.
  inspect?: (x: number, y: number) => number;
};

function Plot({ label, children, control }: { label: string; children: ComponentChildren; control?: Control | undefined }) {
  const options = useChartOptions();
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null);
  function inspect(event: TargetedPointerEvent<SVGSVGElement>) {
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix || !control?.inspect) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    control.set(control.inspect(point.x, point.y));
  }
  return (
    <svg
      {...plotFocus}
      class={"w-full rounded-sm " + plotOutline}
      height="184"
      viewBox="0 0 320 184"
      role={control ? "slider" : "img"}
      aria-label={label}
      tabIndex={control ? 0 : undefined}
      aria-valuemin={control ? 0 : undefined}
      aria-valuemax={control?.max}
      aria-valuenow={control?.value}
      aria-valuetext={control?.reading}
      style={control ? { touchAction: "pan-y", cursor: control.inspect ? "crosshair" : "grab" } : undefined}
      direction="ltr"
      text-anchor="middle"
      fill={muted}
      font-size="13"
      onKeyDown={(event) => {
        if (!control || event.altKey || event.metaKey || event.ctrlKey) return;
        const { value, max } = control;
        const step = event.shiftKey ? 10 : 1;
        const page = Math.max(1, Math.round(max / 10));
        let next: number;
        switch (event.key) {
          case "Home":
            next = 0;
            break;
          case "End":
            next = max;
            break;
          case "PageUp":
            next = value + page;
            break;
          case "PageDown":
            next = value - page;
            break;
          case "ArrowRight":
          case "ArrowUp":
            next = value + step;
            break;
          case "ArrowLeft":
          case "ArrowDown":
            next = value - step;
            break;
          default:
            return;
        }
        event.preventDefault();
        control.set(Math.min(max, Math.max(0, next)));
      }}
      onPointerDown={(event) => {
        if (!control || !event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, start: control.value, moved: false };
        if (control.inspect) inspect(event);
      }}
      onPointerMove={(event) => {
        if (!control || !event.isPrimary) return;
        const active = drag.current && event.currentTarget.hasPointerCapture(event.pointerId);
        if (control.inspect) {
          if (active || (options.hover && event.pointerType !== "touch")) inspect(event);
        } else if (active && drag.current) {
          const dx = event.clientX - drag.current.x;
          if (Math.abs(dx) > 3) drag.current.moved = true;
          if (drag.current.moved) control.set(Math.round(drag.current.start + dx));
        }
      }}
      onPointerUp={(event) => {
        if (!drag.current || !control || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        if (!control.inspect && !drag.current.moved) {
          const rect = event.currentTarget.getBoundingClientRect();
          control.set(drag.current.start + (event.clientX < rect.left + rect.width / 2 ? -15 : 15));
        }
        drag.current = null;
      }}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
    >
      {children}
    </svg>
  );
}

function validField(field: Field) {
  return field.length >= 2 && field.every((row) => row.length === field[0]!.length && row.length >= 2 && row.every(Number.isFinite));
}

// Each grid entry is a vertex. Row zero is the lower edge in both views.
function mesh(field: Field): SpatialPoint[] {
  return field.flatMap((row, y) => row.map((z, x): SpatialPoint => [x, y, z]));
}

function camera(degrees: number, flat: boolean) {
  const theta = (degrees * Math.PI) / 180;
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  // Turn around Z, then tilt the camera by 19 degrees. The floor and height
  // use separate scales to fit a wide viewport. Depth controls paint order.
  const tilt = (19 * Math.PI) / 180;
  const up = Math.sin(tilt);
  const forward = Math.cos(tilt);
  return (x: number, y: number, z: number) => {
    const away = 89 * (s * x + c * y);
    const u = flat ? 160 + 127 * x : 160 + 89 * (c * x - s * y);
    const v = flat ? 92 - 72 * y : 92 - up * away - forward * 37 * z;
    return { x: round(u), y: round(v), xy: coord(u, v), depth: flat ? -z : forward * away - up * 37 * z };
  };
}
type Project = ReturnType<typeof camera>;

function Frame({ project, flat, children }: { project: Project; flat: boolean; children: ComponentChildren }) {
  const floor = (x: number, y: number) => project(x, y, -1).xy;
  // Keep the positive axis labels on the two floor edges closest to the viewer.
  const axisX = flat ? project(1.1, 0, -1) : project(1.2, project(0, 1, 0).depth > 0 ? -1 : 1, -1);
  const axisY = flat ? project(0, 1.18, -1) : project(project(1, 0, 0).depth > 0 ? -1 : 1, 1.2, -1);
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const;
  const [leftX, leftY] = [...corners].sort(([x, y], [u, v]) => project(x, y, 0).x - project(u, v, 0).x)[0]!;
  const top = project(leftX, leftY, 1);
  return (
    <>
      <g opacity="var(--plot-grid, 1)" stroke={grid} fill="none">
        <path
          d={steps
            .map((t) => {
              const n = 2 * t - 1;
              return `M${floor(n, -1)}L${floor(n, 1)}M${floor(-1, n)}L${floor(1, n)}`;
            })
            .join("")}
        />
        {!flat && <path stroke-dasharray="3 3" d={corners.map(([x, y]) => `M${floor(x, y)}L${project(x, y, 1).xy}`).join("")} />}
      </g>
      {!flat && (
        <>
          <path d={`M${floor(leftX, leftY)}L${top.xy}`} stroke="currentColor" opacity=".4" />
          <text fill={ink} font-weight="500" x={top.x - 10} y={top.y + 4}>
            Z
          </text>
        </>
      )}
      {children}
      <g fill={ink} font-weight="500" stroke="none">
        <text x={axisX.x} y={axisX.y + 4}>
          X
        </text>
        <text x={axisY.x} y={axisY.y + 4}>
          Y
        </text>
      </g>
    </>
  );
}

function Surface({ field, project, flat, z }: { field: Field; project: Project; flat: boolean; z: ReturnType<typeof scale> }) {
  const width = field[0]!.length;
  const height = field.length;
  const nodes = field.map((row, y) =>
    row.map((value, x) => {
      const level = z.fraction(value);
      const u = flat ? (x + 0.5) / width : x / (width - 1);
      const v = flat ? (y + 0.5) / height : y / (height - 1);
      return { ...project(2 * u - 1, 2 * v - 1, 2 * level - 1), value, level };
    }),
  );
  if (flat)
    return (
      <>
        {nodes.map((row, y) =>
          row.map((p, x) => (
            <rect key={`${x}-${y}`} x={p.x - 127 / width} y={p.y - 72 / height} width={254 / width} height={144 / height} fill={tone(p.level)} stroke={paper} stroke-width=".7">
              <desc>{`X ${x}, Y ${y}, Z ${p.value}`}</desc>
            </rect>
          )),
        )}
      </>
    );

  // Sort whole cells by their ground position so steep faces still hide the rows behind them.
  const faces = nodes.slice(1).flatMap((row, y) =>
    row.slice(1).map((p, x) => {
      const cell = [nodes[y]![x]!, nodes[y]![x + 1]!, p, row[x]!];
      const depth = project((2 * x + 1) / (width - 1) - 1, (2 * y + 1) / (height - 1) - 1, 0).depth;
      return { x, y, depth, points: cell.map((v) => v.xy).join(" "), level: cell.reduce((sum, v) => sum + v.level, 0) / 4 };
    }),
  );
  return (
    <g stroke={paper} stroke-width=".65" stroke-opacity=".72" stroke-linejoin="round">
      {faces
        .sort((a, b) => b.depth - a.depth)
        .map((face) => (
          <polygon key={`${face.x}-${face.y}`} points={face.points} fill={tone(face.level)} />
        ))}
    </g>
  );
}

function Space(props: Extract<SpatialChartProps, { type: "surface" | "scatter" | "trajectory" }>) {
  const localAngle = useSignal(32);
  const localFlat = useSignal(false);
  const { angle = localAngle, flat = localFlat, label, type } = props;
  const field = type === "surface" ? read(props.data) : undefined;
  if (field && !validField(field)) return <p>Use a rectangular grid of at least 2 × 2 values.</p>;
  const points = type === "surface" ? mesh(field!) : read(props.data);
  if (points.length < (type === "trajectory" ? 2 : 1) || points.some((p) => !p.every(Number.isFinite))) return <p>No valid coordinates.</p>;
  const x = scale(points.map((p) => p[0]));
  const y = scale(points.map((p) => p[1]));
  const z = scale(points.map((p) => p[2]));
  const project = camera(angle.value, flat.value);
  const path = field
    ? []
    : points.map(([a, b, c], i) => {
        const u = 2 * x.fraction(a) - 1;
        const v = 2 * y.fraction(b) - 1;
        const level = z.fraction(c);
        return { ...project(u, v, 2 * level - 1), floor: project(u, v, -1).xy, level, i, title: `X ${a}, Y ${b}, Z ${c}` };
      });
  const extent = `X ${x.low}…${x.high} · Y ${y.low}…${y.high} · Z ${z.low}…${z.high}`;
  return (
    <>
      <Plot
        label={`${label}. ${extent}. ${flat.value ? "XY plane" : "Rotation in degrees"}`}
        control={
          flat.value
            ? undefined
            : {
                value: angle.value,
                max: 360,
                reading: `${angle.value}°`,
                set: (next) => {
                  angle.value = next === 360 ? 360 : ((next % 360) + 360) % 360;
                },
              }
        }
      >
        <Frame project={project} flat={flat.value}>
          {field && <Surface field={field} project={project} flat={flat.value} z={z} />}
          {type === "scatter" && (
            <>
              {!flat.value && <path stroke={grid} stroke-dasharray="3 2" d={path.map((p) => `M${p.floor}L${p.xy}`).join("")} />}
              {path
                .sort((a, b) => b.depth - a.depth)
                .map((p) => (
                  <circle key={p.i} cx={p.x} cy={p.y} r={radius} fill={tone(p.level)} stroke={paper}>
                    <desc>{p.title}</desc>
                  </circle>
                ))}
            </>
          )}
          {type === "trajectory" && (
            <>
              {!flat.value && <polyline points={path.map((p) => p.floor).join(" ")} fill="none" stroke="currentColor" stroke-dasharray="3 3" opacity=".3" />}
              {path.slice(1).map((p, i) => (
                <line key={i} x1={path[i]!.x} y1={path[i]!.y} x2={p.x} y2={p.y} stroke={tone(i / Math.max(1, path.length - 2))} stroke-width={stroke} stroke-linecap="round">
                  <desc>{p.title}</desc>
                </line>
              ))}
              {[path[0]!, path.at(-1)!].map((p, i) => (
                <g key={i}>
                  <circle cx={p.x} cy={p.y} r={radius} fill={tone(i)} stroke={paper}>
                    <desc>{p.title}</desc>
                  </circle>
                  <text x={p.x} y={p.y + (p.y < 27 || (i === 0 && p.y < 158) ? 18 : -10)} fill={ink} font-weight="600" stroke="none">
                    {i ? "End" : "Start"}
                  </text>
                </g>
              ))}
            </>
          )}
        </Frame>
      </Plot>
      <p class="flex flex-wrap items-center justify-center gap-x-1 text-muted-foreground" dir="ltr">
        {extent}
        {type !== "trajectory" && z.low !== z.high && <span aria-hidden="true" class="h-2 w-12 rounded-sm" style={{ background: `linear-gradient(to right,${ramp})` }} />}
      </p>
      <div class="mt-1.5 flex items-center gap-2">
        <button type="button" class={buttonClass} aria-pressed={flat} onClick={() => (flat.value = !flat.value)}>
          {field ? "Heatmap" : "XY plane"}
        </button>
        <output data-chart-reading class="flex-1 text-center">
          {flat.value ? "Top view" : `Rotation ${angle.value}°`}
        </output>
        <button
          type="button"
          class={buttonClass}
          onClick={() =>
            batch(() => {
              angle.value = 32;
              flat.value = false;
            })
          }
        >
          Reset
        </button>
      </div>
    </>
  );
}

// Interpolate the crossing on each edge. For a saddle, the bilinear
// determinant selects which pair of opposite corners stays connected.
function isoline(field: Field, level: number) {
  const dx = 280 / (field[0]!.length - 1);
  const dy = 152 / (field.length - 1);
  let d = "";
  for (let y = 0; y < field.length - 1; y++) {
    for (let x = 0; x < field[y]!.length - 1; x++) {
      const a = field[y]![x]! - level;
      const b = field[y]![x + 1]! - level;
      const c = field[y + 1]![x + 1]! - level;
      const e = field[y + 1]![x]! - level;
      const crossings: string[] = [];
      const at = (u: number, v: number) => coord(20 + (x + u) * dx, 168 - (y + v) * dy);
      if (a < 0 !== b < 0) crossings.push(at(a / (a - b), 0));
      if (b < 0 !== c < 0) crossings.push(at(1, b / (b - c)));
      if (e < 0 !== c < 0) crossings.push(at(e / (e - c), 1));
      if (a < 0 !== e < 0) crossings.push(at(0, a / (a - e)));
      if (crossings.length === 4 && a * c < b * e) crossings.push(crossings.shift()!);
      for (let i = 0; i < crossings.length; i += 2) d += `M${crossings[i]}L${crossings[i + 1]}`;
    }
  }
  return d;
}

function Contours({ label, data, levels }: Extract<SpatialChartProps, { type: "contour" }>) {
  const field = read(data);
  const selected = useSignal(Math.floor(levels.length / 2));
  const paths = useMemo(() => (validField(field) ? levels.map((level) => isoline(field, level)) : []), [field, levels]);
  if (!validField(field) || !levels.length || !levels.every(Number.isFinite)) return <p>Supply a grid and contour levels.</p>;
  const index = Math.min(selected.value, levels.length - 1);
  return (
    <>
      <Plot
        label={`${label}. Contour level`}
        control={{
          value: index,
          max: levels.length - 1,
          reading: String(levels[index]),
          set: (i) => {
            selected.value = i;
          },
          inspect: (x, y) => {
            // Interpolate the grid at the pointer and pick the closest drawn level.
            const u = Math.min(1, Math.max(0, (x - 20) / 280)) * (field[0]!.length - 1);
            const v = Math.min(1, Math.max(0, (168 - y) / 152)) * (field.length - 1);
            const row = (j: number) => field[j]![Math.floor(u)]! * (1 - (u % 1)) + field[j]![Math.ceil(u)]! * (u % 1);
            const height = row(Math.floor(v)) * (1 - (v % 1)) + row(Math.ceil(v)) * (v % 1);
            return levels.reduce((best, level, i) => (Math.abs(level - height) < Math.abs(levels[best]! - height) ? i : best), 0);
          },
        }}
      >
        <path stroke={grid} opacity="var(--plot-grid, 1)" stroke-dasharray="2 3" d={steps.map((t) => `M20 ${16 + t * 152}h280 M${20 + t * 280} 16v152`).join("")} />
        {levels.map((level, i) => (
          <path
            key={i}
            fill="none"
            stroke={tone(i / levels.length)}
            d={paths[i]}
            stroke-width={i === index ? `calc(${stroke} * 1.65)` : stroke}
            stroke-linecap="round"
            opacity={i === index ? 1 : 0.56}
            class={fade}
            aria-label={`Level ${level}`}
          />
        ))}
      </Plot>
      <output data-chart-reading class="flex items-center justify-center gap-1.5">
        <span class="size-2 rounded-full" style={{ backgroundColor: tone(index / levels.length) }} />
        Level {levels[index]}
      </output>
    </>
  );
}

function Wave({ values, rate, peak }: { values: readonly number[]; rate: number; peak: number }) {
  const y = (value: number) => 86 - (68 * value) / peak;
  // Each time bucket covers a disjoint sample range, including the final sample.
  // A vertical span preserves both extrema even if a peak lasts only one sample.
  const count = Math.min(values.length, 140);
  let d = "";
  if (count === values.length) {
    d = values.map((v, i) => (i ? "L" : "M") + coord(20 + (280 * i) / (count - 1), y(v))).join("");
  } else {
    for (let i = 0; i < count; i++) {
      const start = Math.floor((i * values.length) / count);
      const end = Math.floor(((i + 1) * values.length) / count);
      let min = Infinity;
      let max = -Infinity;
      for (let j = start; j < end; j++) {
        min = Math.min(min, values[j]!);
        max = Math.max(max, values[j]!);
      }
      d += `M${coord(21 + 2 * i, y(min))}V${round(y(max))}`;
    }
  }
  return (
    <>
      <path stroke={grid} opacity="var(--plot-grid, 1)" stroke-dasharray="2 3" d="M20 18h280M20 52h280M20 120h280M20 154h280M90 18v136M160 18v136M230 18v136" />
      <path stroke="currentColor" opacity=".45" d="M20 86h280" />
      <text x="9" y="90">
        0
      </text>
      <path d={d} fill="none" stroke={colors[0]} stroke-width={stroke} stroke-linecap="round" stroke-linejoin="round" />
      <text x="20" y="177" text-anchor="start">
        0 s
      </text>
      <text x="300" y="177" text-anchor="end">
        {Number(((values.length - 1) / rate).toPrecision(5))} s
      </text>
    </>
  );
}

function radial(t: number, r: number) {
  const angle = 2 * Math.PI * t;
  return coord(160 + 64 * r * Math.sin(angle), 94 - 64 * r * Math.cos(angle));
}

function Polar({ values, period, unit, peak }: { values: readonly number[]; period: number; unit: string; peak: number }) {
  const points = values.map((v, i) => radial(i / values.length, v / peak));
  return (
    <>
      <g fill="none" stroke={grid} opacity="var(--plot-grid, 1)">
        {steps.slice(1).map((t) => (
          <circle key={t} cx="160" cy="94" r={64 * t} />
        ))}
        <path stroke-dasharray="2 2" d={Array.from({ length: 12 }, (_, i) => `M160 94L${radial(i / 12, 1)}`).join("")} />
      </g>
      <text x="160" y="15">{`0 / ${period} ${unit}`}</text>
      <text x="245" y="98">
        {period / 4}
      </text>
      <text x="160" y="179">
        {period / 2}
      </text>
      <text x="75" y="98">
        {(period * 3) / 4}
      </text>
      <polygon points={points.join(" ")} fill={colors[1]} fill-opacity="var(--plot-fill, .18)" stroke={colors[1]} stroke-width={stroke} stroke-linejoin="round" />
    </>
  );
}

// The cursor owns selection. Its parent supplies a stable path so moving the marker leaves the data geometry intact.
function Cursor({
  values,
  period,
  unit,
  polar,
  peak,
  label,
  children,
}: {
  values: readonly number[];
  period: number;
  unit: string;
  polar: boolean;
  peak: number;
  label: string;
  children: ComponentChildren;
}) {
  const selected = useSignal(0);
  const i = Math.min(selected.value, values.length - 1);
  const t = i / (values.length - 1);
  const x = 20 + 280 * t;
  const value = values[i]! / peak;
  const at = polar ? radial(i / values.length, value) : coord(x, 86 - 68 * value);
  const reading = `${Number(((i * period) / values.length).toPrecision(6))} ${unit} · ${values[i]}`;
  return (
    <>
      <Plot
        label={label + ". Inspect sample"}
        control={{
          value: i,
          max: values.length - 1,
          reading,
          set: (next) => {
            selected.value = next;
          },
          inspect: (x, y) =>
            polar
              ? Math.round((1 + Math.atan2(x - 160, 94 - y) / (2 * Math.PI)) * values.length) % values.length
              : Math.round(Math.max(0, Math.min(1, (x - 20) / 280)) * (values.length - 1)),
        }}
      >
        {children}
        <path stroke={ink} stroke-dasharray="3 2" d={polar ? `M160 94L${radial(i / values.length, 1)}` : `M${x} 12V160`} />
        <circle transform={`translate(${at})`} r={radius} fill={ink} stroke={paper} stroke-width="2" />
      </Plot>
      <output data-chart-reading class="block text-center font-medium" dir="ltr">
        {reading}
      </output>
    </>
  );
}

function Samples(props: Extract<SpatialChartProps, { type: "waveform" | "polar" }>) {
  const values = read(props.data);
  const polar = props.type === "polar";
  const period = polar ? props.period : values.length / props.sampleRate;
  const unit = polar ? props.unit : "s";
  if (values.length < (polar ? 3 : 2) || !values.every((v) => Number.isFinite(v) && (!polar || v >= 0)) || !Number.isFinite(period) || period <= 0) return <p>No valid samples.</p>;
  const peak = values.reduce((n, v) => Math.max(n, Math.abs(v)), 0) || 1;
  return (
    <Cursor label={props.label} peak={peak} values={values} period={period} unit={unit} polar={polar}>
      {polar ? <Polar peak={peak} values={values} period={period} unit={unit} /> : <Wave peak={peak} values={values} rate={props.sampleRate} />}
    </Cursor>
  );
}

/** Fields use [y][x] order. Polar samples start at zero and omit the repeated period endpoint. */
export function SpatialChart(props: SpatialChartProps) {
  return (
    <figure class="relative w-full min-w-0 text-xs tabular-nums" data-slot="spatial-chart">
      {props.type === "contour" ? <Contours {...props} /> : props.type === "waveform" || props.type === "polar" ? <Samples {...props} /> : <Space {...props} />}
    </figure>
  );
}
