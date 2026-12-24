import { useMarkSelection } from "./mark-selection";
import { read, type Reactive } from "../../../lib/reactive";
import { computed, useSignal, type Signal } from "@preact/signals";
import { useMemo } from "preact/hooks";
import type { ComponentChildren } from "preact";

type Axis = readonly [unit: string, minimum: number, maximum: number];
type Point = { id: string; x: number; y: number };
type XY = { x: Axis; y: Axis } & (
  { kind: "scatter" | "connected" | "hex"; rows: Reactive<readonly Point[]> } | { kind: "bubble"; rows: Reactive<readonly (Point & { size: number })[]>; sizeUnit: string }
);
type Profiles = {
  kind: "radar" | "parallel";
  /** Supply one 0–100 score per axis, in display order. */
  axes: readonly string[];
  rows: Reactive<readonly { id: string; scores: readonly number[] }[]>;
  /** Profile IDs excluded from inspection and display. */
  hidden?: Signal<readonly string[]>;
};

export type RelationshipChartProps = { label: string; selection?: Signal<string> } & (XY | Profiles);

const motion = "motion-safe:transition-[transform,cx,cy,r,fill-opacity,d] motion-safe:duration-[var(--plot-duration,180ms)]";
const stroke = "var(--plot-stroke, 2)";
const ink = "var(--foreground)";
const paper = "var(--background)";
const primary = "var(--chart-1)";
const color = (index: number) => `var(--chart-${(index % 5) + 1})`;
type Mark = { id: string; reading: string; drawing: ComponentChildren; scores?: readonly number[] };
type Position = { x: number; y: number };

function arrow(start: Position, end: Position) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (Math.hypot(dx, dy) < 14) return null;
  return <path transform={`translate(${start.x + dx * 0.55} ${start.y + dy * 0.55}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`} d="M-4 -4L4 0L-4 4Z" fill={ink} />;
}

// Point-up hexagons tile the plane. The nearest centre lies on one of the two adjacent rows.
function hexagons(points: readonly Position[], location: (x: number, y: number) => string) {
  const r = 9;
  const width = Math.sqrt(3) * r;
  const pitch = r * 1.5;
  const bins = new Map<string, Position & { id: string; count: number }>();
  for (const { x, y } of points) {
    const row = Math.floor(y / pitch);
    const cell = (j: number) => {
      const offset = (j % 2) / 2;
      const i = Math.round(x / width - offset);
      return { id: `${i}·${j}`, x: (i + offset) * width, y: j * pitch, count: 0 };
    };
    const distance = (p: Position) => (x - p.x) ** 2 + (y - p.y) ** 2;
    const a = cell(row);
    const b = cell(row + 1);
    const best = distance(a) <= distance(b) ? a : b;
    const bin = bins.get(best.id) ?? best;
    bin.count++;
    bins.set(bin.id, bin);
  }
  const cells = [...bins.values()].sort((a, b) => b.count - a.count);
  const peak = cells[0]?.count ?? 1;
  const vertices = Array.from({ length: 6 }, (_, i) => `${r * Math.sin((i * Math.PI) / 3)},${r * Math.cos((i * Math.PI) / 3)}`).join(" ");
  const marks = cells.map(({ id, x, y, count }) => ({
    id,
    reading: `${count} of ${points.length} near ${location(x, y)}`,
    drawing: <polygon class={motion} transform={`translate(${x} ${y})`} points={vertices} fill={primary} fill-opacity={0.16 + (0.84 * count) / peak} stroke-width="1.8" />,
  }));
  const key = (
    <g transform="translate(212 10)">
      <text x="0" y="4">
        1
      </text>
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={i} x={12 + i * 12} y="-5" width="11" height="10" fill={primary} fill-opacity={0.16 + (0.84 * (1 + ((peak - 1) * i) / 4)) / peak} />
      ))}
      <text x="84" y="4">
        {peak}
      </text>
    </g>
  );
  return { marks, key };
}

function cartesian(spec: XY) {
  const rows = read(spec.rows);
  const [xu, x0, x1] = spec.x;
  const [yu, y0, y1] = spec.y;
  if (
    !(x0 < x1 && y0 < y1) ||
    rows.some((p) => !(p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1)) ||
    (spec.kind === "bubble" && read(spec.rows).some((p) => !Number.isFinite(p.size) || p.size < 0))
  )
    return { marks: [], grid: null };
  const x = (v: number) => 42 + ((v - x0) / (x1 - x0)) * 246;
  const y = (v: number) => 132 - ((v - y0) / (y1 - y0)) * 98;
  const points = rows.map((p) => ({ x: x(p.x), y: y(p.y) }));
  const grid = (
    <>
      {Array.from({ length: 5 }, (_, i) => {
        const a = x0 + ((x1 - x0) * i) / 4;
        const b = y0 + ((y1 - y0) * i) / 4;
        return (
          <g key={i}>
            <path d={`M${x(a)} 34V132M42 ${y(b)}H288`} stroke="var(--border)" opacity="var(--plot-grid, 1)" />
            <text x={x(a)} y="161">
              {Number(a.toPrecision(4))}
            </text>
            <text x="21" y={y(b) + 4} text-anchor="end">
              {Number(b.toPrecision(4))}
            </text>
          </g>
        );
      })}
      <text x="5" y="14" text-anchor="start">
        {yu}
      </text>
      <text x="319" y="161" text-anchor="end">
        {xu}
      </text>
    </>
  );
  if (spec.kind === "hex") {
    const { marks, key } = hexagons(points, (cx, cy) => {
      const a = x0 + ((cx - 42) / 246) * (x1 - x0);
      const b = y0 + ((132 - cy) / 98) * (y1 - y0);
      return `${Number(a.toPrecision(3))} ${xu}, ${Number(b.toPrecision(3))} ${yu}`;
    });
    return {
      grid: (
        <>
          {grid}
          {key}
        </>
      ),
      marks,
    };
  }
  const largest = spec.kind === "bubble" ? Math.max(0, ...read(spec.rows).map((p) => p.size)) : 0;
  const path = spec.kind === "connected" && (
    <>
      <polyline points={points.map((p) => `${p.x},${p.y}`).join(" ")} stroke={primary} stroke-width={stroke} fill="none" stroke-linejoin="round" />
      {points.slice(1).map((end, i) => (
        <g key={rows[i + 1]!.id}>{arrow(points[i]!, end)}</g>
      ))}
    </>
  );
  const key = spec.kind === "bubble" && largest > 0 && (
    <g transform="translate(192 15)">
      <circle r="13" fill="none" stroke="var(--muted-foreground)" />
      <text x="20" y="4" text-anchor="start">
        {largest} {spec.sizeUnit}
      </text>
    </g>
  );
  const marks = rows.map((p, i) => {
    const pos = points[i]!;
    const size = "size" in p ? Number(p.size) : 0;
    const bubble = spec.kind === "bubble";
    const radius = bubble ? 13 * Math.sqrt(size / (largest || 1)) : 4.5;
    const reading = `${p.x} ${xu} · ${p.y} ${yu}` + (bubble ? ` · ${size} ${spec.sizeUnit}` : "");
    return {
      id: p.id,
      reading,
      drawing: (
        <g class={spec.kind === "connected" ? undefined : motion} transform={`translate(${pos.x} ${pos.y})`}>
          <circle class={motion} r={radius} fill={bubble ? color(i) : primary} fill-opacity={bubble ? 0.72 : 1} stroke-width="1.8" />
          <circle r={Math.max(7, radius)} fill="transparent" stroke="none" />
          {spec.kind === "connected" && (i === 0 || i === points.length - 1) && (
            <text y={pos.y > 70 ? 17 : -10} stroke="none" fill={ink}>
              {p.id}
            </text>
          )}
        </g>
      ),
    };
  });
  return {
    marks,
    grid: (
      <>
        {grid}
        {key}
        {path}
      </>
    ),
  };
}

function profiles(spec: Profiles) {
  const rows = read(spec.rows);
  const count = spec.axes.length;
  const radar = spec.kind === "radar";
  if (count < (radar ? 3 : 2) || rows.some((row) => row.scores.length !== count || row.scores.some((score) => !(score >= 0 && score <= 100)))) return { marks: [], grid: null };
  const position = (i: number, score: number) => {
    const angle = (2 * Math.PI * i) / count;
    return radar ? { x: 160 + score * 0.61 * Math.sin(angle), y: 84 - score * 0.61 * Math.cos(angle) } : { x: 37 + (i * 250) / (count - 1), y: 135 - 1.2 * score };
  };
  const line = (scores: readonly number[]) =>
    scores
      .map((s, i) => {
        const p = position(i, s);
        return `${p.x},${p.y}`;
      })
      .join(" ");
  const grid = (
    <>
      {[0, 25, 50, 75, 100].map((score) => (
        <g key={score}>
          <polyline points={line(spec.axes.map(() => score)) + (radar ? ` 160,${84 - score * 0.61}` : "")} fill="none" stroke="var(--border)" opacity="var(--plot-grid, 1)" />
          {!radar && score % 50 === 0 && (
            <text x="27" y={position(0, score).y + 4} text-anchor="end">
              {score}
            </text>
          )}
        </g>
      ))}
      {spec.axes.map((label, i) => {
        const a = position(i, 0);
        const b = position(i, 100);
        const t = position(i, radar ? 126 : -17);
        return (
          <g key={label}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--muted-foreground)" stroke-opacity=".55" />
            <text x={t.x} y={t.y + 4} text-anchor={radar && Math.abs(t.x - 160) > 1 ? (t.x > 160 ? "start" : "end") : "middle"}>
              {label}
            </text>
          </g>
        );
      })}
    </>
  );
  const marks = rows.map(({ id, scores }, i) => ({
    id,
    scores,
    reading: scores.map((s, j) => `${spec.axes[j]} ${s}`).join(" · "),
    drawing: (
      <g stroke={color(i)} stroke-width={stroke} stroke-linejoin="round">
        <path class={motion} d={`M${line(scores)}${radar ? "Z" : ""}`} fill={radar ? color(i) : "none"} fill-opacity="var(--plot-fill, .18)" pointer-events="stroke" />
        {scores.map((score, j) => {
          const p = position(j, score);
          return <circle class={motion} key={spec.axes[j]} cx={p.x} cy={p.y} r="3.2" fill={paper} />;
        })}
      </g>
    ),
  }));
  return { marks, grid };
}

/** Use increasing domains that cover all points. Order connected rows by time. Bubble area is proportional to nonnegative size. */
export function RelationshipChart(props: RelationshipChartProps) {
  const inspect = useMarkSelection("", props.selection);
  const { active: selected, outline, selection } = inspect;
  const local = useSignal<readonly string[]>([]);
  const hidden = ("axes" in props && props.hidden) || local;
  const omitted = "axes" in props ? hidden.value : [];
  const axis = useSignal(0);
  const min = useSignal("0");
  const max = useSignal("100");
  const { grid, marks }: { grid: ComponentChildren; marks: Mark[] } = useMemo(() => computed(() => ("axes" in props ? profiles(props) : cartesian(props))), [props]).value;
  const controls = useMemo(() => {
    const matches = marks.map((m) =>
      computed(() => {
        if (omitted.includes(m.id)) return false;
        if (props.kind !== "parallel" || !m.scores) return true;
        const score = m.scores[axis.value] ?? 0;
        return score >= Number(min.value || "0") && score <= Number(max.value || "100");
      }),
    );
    const active = computed(() => {
      const index = marks.findIndex((m, i) => m.id === selected.value && matches[i]!.value);
      return marks[index >= 0 ? index : matches.findIndex((m) => m.value)];
    });
    return {
      id: computed(() => active.value?.id ?? ""),
      reading: computed(() => active.value?.reading ?? "No matches"),
      groups: marks.map((m, i) => ({
        hidden: computed(() => !matches[i]!.value),
        style: computed(() => (matches[i]!.value ? "" : "pointer-events:none")),
        outline: computed(() => (outline && active.value === m ? ink : paper)),
        opacity: computed(() => (!matches[i]!.value ? 0.08 : !outline || active.value === m ? 1 : m.scores ? 0.48 : 1)),
      })),
    };
  }, [marks, selected, axis, min, max, props.kind, omitted, outline]);
  if (!marks.length) return <p>{read(props.rows).length ? "Check the chart data and axis limits." : "No observations"}</p>;
  return (
    <figure onKeyDown={inspect.escape} class="w-full" data-slot="relationship-chart">
      <svg
        role="img"
        aria-label={props.label}
        class="w-full"
        viewBox="0 0 320 166"
        style={{ minHeight: 145, maxHeight: props.kind === "parallel" ? 164 : 190 }}
        direction="ltr"
        font-size="12"
        fill="var(--muted-foreground)"
        text-anchor="middle"
      >
        {grid}
        {marks.map((m, i) => {
          const binding = controls.groups[i]!;
          return (
            <g
              key={m.id}
              stroke={binding.outline}
              opacity={binding.opacity}
              display={omitted.includes(m.id) ? "none" : undefined}
              class={selection ? "cursor-pointer" : undefined}
              style={binding.style}
              {...inspect.target(m.id)}
              onClick={() => inspect.toggle(m.id)}
            >
              <desc>
                {m.id} · {m.reading}
              </desc>
              {m.drawing}
            </g>
          );
        })}
      </svg>
      <figcaption class="flex flex-col gap-1 text-xs tabular-nums">
        {"axes" in props && (marks.length > 1 || omitted.length > 0) && (
          <div role="group" aria-label="Visible profiles" class="flex flex-wrap justify-center gap-x-3">
            {marks.map(({ id }, i) => {
              const visible = !omitted.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={visible}
                  class="inline-flex items-center gap-1 py-1"
                  onClick={() => {
                    hidden.value = visible ? [...omitted, id] : omitted.filter((item) => item !== id);
                  }}
                >
                  <span class="size-2 rounded-full" style={{ background: color(i) }} />
                  <span class={visible ? undefined : "line-through"}>{id}</span>
                </button>
              );
            })}
          </div>
        )}
        {props.kind === "parallel" && (
          <div class="flex items-center gap-1">
            <select aria-label="Filter axis" class="rounded-md border bg-background p-1" value={axis} onChange={(e) => (axis.value = Number(e.currentTarget.value))}>
              {props.axes.map((label, i) => (
                <option value={i} key={label}>
                  {label}
                </option>
              ))}
            </select>
            <input type="number" aria-label="Minimum score" class="w-14 rounded-md border p-1" min="0" max="100" value={min} onInput={(e) => (min.value = e.currentTarget.value)} />
            <span>–</span>
            <input type="number" aria-label="Maximum score" class="w-14 rounded-md border p-1" min="0" max="100" value={max} onInput={(e) => (max.value = e.currentTarget.value)} />
          </div>
        )}
        <div class="flex items-center gap-2">
          <select
            onBlur={inspect.leave}
            aria-label={`Inspect ${props.label}`}
            class="max-w-2/5 rounded-md border bg-background p-1"
            value={controls.id}
            onChange={(e) => inspect.choose(e.currentTarget.value)}
          >
            {marks.map((m, i) => (
              <option key={m.id} value={m.id} disabled={controls.groups[i]!.hidden}>
                {m.id}
              </option>
            ))}
          </select>
          <output>{controls.reading}</output>
        </div>
      </figcaption>
    </figure>
  );
}
