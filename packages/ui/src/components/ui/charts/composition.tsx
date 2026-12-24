import { ink, markMotion, muted, paper, radius, seriesColor } from "./style";
import { labelInk } from "./labels";
import { plotFocus, plotImage, plotOutline } from "./focus";
import { useMarkSelection } from "./mark-selection";
import { batch, computed, useSignal } from "@preact/signals";
import { useMemo, useRef } from "preact/hooks";
import { read, type Reactive } from "../../../lib/reactive";

/** Use unique IDs. A branch takes its weight from its leaves. */
export type CompositionPart = { readonly id: string; readonly label: string } & (
  { readonly value: number; readonly children?: never } | { readonly children: readonly CompositionPart[]; readonly value?: never }
);

export type CompositionChartProps = { label: string; data: Reactive<readonly CompositionPart[]> } & (
  { type: "donut"; innerRadius?: number } | { type: "pie" | "split" | "waffle" | "treemap" | "sunburst" }
);

type Part = { id: string; label: string; value: number; children: Part[] };

const total = (parts: Part[]) => parts.reduce((sum, part) => sum + part.value, 0);
const percent = (share: number) => `${Number((share * 100).toFixed(1))}%`;

function weigh(rows: readonly CompositionPart[]): Part[] {
  return rows.map(({ id, label, value, children }) => {
    const parts = children ? weigh(children) : [];
    return { id, label, children: parts, value: value === undefined ? total(parts) : Number.isFinite(value) ? Math.max(0, value) : 0 };
  });
}

function shares(parts: Part[]) {
  const sum = total(parts);
  let start = 0;
  return parts.map((part) => {
    const share = sum ? part.value / sum : 0;
    const slice = { part, start, share };
    start += share;
    return slice;
  });
}

// Give unassigned squares to the largest fractions. Ties follow input order.
function squares(slices: ReturnType<typeof shares>) {
  const counts = slices.map(({ share }) => Math.floor(share * 100));
  const left = 100 - counts.reduce((sum, n) => sum + n, 0);
  const priority = slices.map(({ share }, index) => ({ index, fraction: share * 100 - counts[index]! }));
  for (const { index } of priority.sort((a, b) => b.fraction - a.fraction).slice(0, left)) counts[index]!++;
  let offset = 0;
  return counts.map((count) => Array.from({ length: count }, () => offset++));
}

function point(turn: number, r: number) {
  const angle = turn * 2 * Math.PI;
  return [100 + Math.sin(angle) * r, 100 - Math.cos(angle) * r] as const;
}

// Two arcs also describe a complete circle when only one part has weight.
function sector(start: number, share: number, inner: number, outer: number) {
  const end = start + share;
  const mid = start + share / 2;
  const arc = (r: number, sweep: number, turn: number) => `A${r} ${r} 0 0 ${sweep} ${point(turn, r)}`;
  return `M${point(start, outer)}${arc(outer, 1, mid)}${arc(outer, 1, end)}L${point(end, inner)}${inner ? arc(inner, 0, mid) + arc(inner, 0, start) : ""}Z`;
}

type Tile = { x: number; y: number; width: number; height: number };

// Bisect the longest side near half the weight to avoid long, thin tiles.
function tiles(parts: Part[], box: Tile): Tile[] {
  if (parts.length <= 1) return parts.length ? [box] : [];
  const sum = total(parts);
  let cut = 1;
  let weight = parts[0]!.value;
  while (cut < parts.length - 1 && Math.abs(weight + parts[cut]!.value - sum / 2) < Math.abs(weight - sum / 2)) {
    weight += parts[cut++]!.value;
  }
  const portion = sum ? weight / sum : 0;
  const first = { ...box };
  const rest = { ...box };
  if (box.width > box.height) {
    first.width *= portion;
    rest.x += first.width;
    rest.width -= first.width;
  } else {
    first.height *= portion;
    rest.y += first.height;
    rest.height -= first.height;
  }
  return [...tiles(parts.slice(0, cut), first), ...tiles(parts.slice(cut), rest)];
}

function marks(type: CompositionChartProps["type"], parts: Part[], inner: number) {
  const slices = shares(parts);
  const cells = type === "waffle" ? squares(slices) : [];
  const boxes = type === "treemap" ? tiles(parts, { x: 3, y: 3, width: 314, height: 134 }) : [];
  return slices.map(({ part, start, share }, i) => {
    if (!share) return null;
    if (type === "waffle") {
      return cells[i]!.map((n) => <rect key={n} x={3 + (n % 10) * 19.6} y={179.4 - Math.floor(n / 10) * 19.6} width={17.6} height={17.6} rx={radius} />);
    }
    if (type === "split") {
      return <rect class={markMotion} x={3 + 314 * start} y={7} width={314 * share} height={26} rx={radius} />;
    }
    if (type === "treemap") {
      const box = boxes[i]!;
      const children = tiles(part.children, box);
      return (
        <>
          <rect class={markMotion} {...box} rx={radius} />
          {children.map((tile, j) => {
            const child = part.children[j]!;
            return (
              <rect key={child.id} class={markMotion} {...tile} rx={radius} fill={paper} fill-opacity={j % 2 ? "var(--plot-fill, .18)" : 0}>
                <desc>
                  {child.label} · {child.value}
                </desc>
              </rect>
            );
          })}
          {!children.length && box.width > 66 && box.height > 30 && (
            <text fill={labelInk(seriesColor(i))} stroke="none" x={box.x + box.width / 2} y={box.y + box.height / 2} dominant-baseline="central">
              {percent(share)}
            </text>
          )}
        </>
      );
    }
    const sun = type === "sunburst" && part.children.length > 0;
    const [x, y] = type === "pie" ? point(start + share / 2, 61) : [];
    return (
      <>
        <path class={markMotion} d={sector(start, share, inner, sun ? 61 : 96)} />
        {sun &&
          shares(part.children).map(
            ({ part: child, start: offset, share: fraction }, j) =>
              fraction > 0 && (
                <path key={child.id} class={markMotion} d={sector(start + share * offset, share * fraction, 61, 96)} fill-opacity={j % 2 ? 0.55 : 0.8}>
                  <desc>
                    {child.label} · {child.value}
                  </desc>
                </path>
              ),
          )}
        {type === "pie" && share >= 0.14 && (
          <text fill={labelInk(seriesColor(i))} stroke="none" x={x} y={y} dominant-baseline="central">
            {percent(share)}
          </text>
        )}
      </>
    );
  });
}

export function CompositionChart(props: CompositionChartProps) {
  const inspect = useMarkSelection(null);
  const { label, data, type } = props;
  const hierarchical = type === "treemap" || type === "sunburst";
  const wide = type === "treemap" || type === "split";
  const inner = type === "donut" ? Math.max(0, Math.min(92, Number.isFinite(props.innerRadius) ? props.innerRadius! : 64)) : type === "sunburst" ? 27 : 0;
  const rows = read(data);
  const root = useMemo(() => weigh(rows), [rows]);
  const path = useSignal<string[]>([]);
  const figure = useRef<HTMLElement>(null);
  const trail: Part[] = [];
  let parts = root;
  if (hierarchical) {
    for (const id of path.value) {
      const parent = parts.find((part) => part.id === id);
      if (!parent?.children.length || !parent.value) break;
      trail.push(parent);
      parts = parent.children;
    }
  }
  const sum = total(parts);
  const shapes = useMemo(() => (sum && Number.isFinite(sum) ? marks(type, parts, inner) : []), [type, parts, inner, sum]);
  const { active, pin, outline } = inspect;
  const bindings = useMemo(() => {
    const selected = computed(() => parts.find((part) => part.id === active.value));
    return {
      value: computed(() => selected.value?.value ?? sum),
      share: computed(() => (selected.value ? percent(selected.value.value / sum) : "Total")),
      parts: parts.map((part) => ({ active: computed(() => (selected.value === part ? "" : undefined)), pressed: computed(() => pin.value === part.id) })),
    };
  }, [parts, active, pin, sum]);
  if (!sum || !Number.isFinite(sum)) return <p role="status">{label} · No positive values</p>;

  function navigate(ids: string[]) {
    // Keep keyboard focus in this chart when the branch buttons are replaced.
    figure.current?.focus({ preventScroll: true });
    batch(() => {
      path.value = ids;
      inspect.choose(null);
    });
  }

  function activate(part: Part) {
    if (hierarchical && part.children.length) navigate([...trail.map((branch) => branch.id), part.id]);
    else inspect.toggle(part.id);
  }

  return (
    <figure
      ref={figure}
      {...inspect.previewEvents}
      onKeyDown={inspect.escape}
      tabIndex={-1}
      aria-label={label}
      data-slot="composition-chart"
      {...plotFocus}
      class={"flex w-full min-w-0 flex-col justify-center gap-2 text-xs tabular-nums " + plotOutline}
    >
      {hierarchical && (
        <nav aria-label="Chart path" class="flex flex-wrap items-center gap-2">
          <button type="button" class="min-h-6 font-medium enabled:underline" disabled={!trail.length} onClick={() => navigate([])}>
            All
          </button>
          {trail.map((branch, i) => (
            <button
              type="button"
              key={branch.id}
              class="min-h-6 truncate font-medium enabled:underline"
              disabled={i === trail.length - 1}
              onClick={() => navigate(trail.slice(0, i + 1).map((part) => part.id))}
            >
              / {branch.label}
            </button>
          ))}
          <span class="ms-auto text-muted-foreground">{sum} total</span>
        </nav>
      )}
      <div class={wide ? "grid gap-3" : "grid grid-cols-[minmax(0,1.3fr)_minmax(7rem,1fr)] items-center gap-2"}>
        <svg
          {...plotImage(outline ? "[&>g[data-active]]:stroke-foreground [&>g[data-active]]:[stroke-width:var(--plot-stroke,2)]" : "")}
          aria-label={label}
          height={type === "split" ? 40 : type === "treemap" ? 144 : 188}
          viewBox={type === "split" ? "0 0 320 40" : type === "treemap" ? "0 0 320 140" : "0 0 200 200"}
          preserveAspectRatio={type === "split" ? "none" : "xMidYMid meet"}
          text-anchor="middle"
          direction="ltr"
          font-size="15"
          font-weight="600"
        >
          {parts.map((part, i) => (
            <g
              key={part.id}
              fill={seriesColor(i)}
              stroke={paper}
              stroke-width={type === "waffle" ? 0 : 2}
              stroke-linejoin="round"
              data-active={bindings.parts[i]!.active}
              class="cursor-pointer motion-safe:transition-[stroke] motion-safe:duration-[var(--plot-duration,180ms)] [&_text]:pointer-events-none"
              data-chart-mark={part.id}
              onClick={() => activate(part)}
            >
              <desc>
                {part.label} · {part.value} · {percent(part.value / sum)}
              </desc>
              {shapes[i]}
            </g>
          ))}
          {type === "donut" && inner >= 44 && (
            <g fill={ink} pointer-events="none">
              <text x="100" y="100" font-size="24">
                {bindings.value}
              </text>
              <text x="100" y="122" font-weight="400" fill={muted}>
                {bindings.share}
              </text>
            </g>
          )}
        </svg>
        <ul class={wide ? "grid grid-cols-2 gap-x-3 gap-y-1" : "grid gap-1"}>
          {parts.map((part, i) => {
            const drill = hierarchical && part.children.length > 0;
            return (
              <li key={part.id} class="min-w-0">
                <button
                  type="button"
                  disabled={part.value === 0}
                  aria-pressed={drill || !inspect.selection ? undefined : bindings.parts[i]!.pressed}
                  class="grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-x-1.5 rounded-md p-1.5 text-start enabled:cursor-pointer data-[active]:bg-muted focus-visible:outline-2 disabled:opacity-50 motion-safe:transition-colors motion-safe:duration-[var(--plot-duration,180ms)]"
                  data-active={bindings.parts[i]!.active}
                  onClick={() => activate(part)}
                  data-chart-mark={part.id}
                  onFocus={(event) => {
                    if (event.currentTarget.matches(":focus-visible")) inspect.preview.value = part.id;
                  }}
                  onBlur={inspect.leave}
                >
                  <span class="size-2 rounded-full" style={{ background: seriesColor(i) }} />
                  <span class="truncate font-medium">
                    {part.label}
                    {drill && <span aria-hidden="true"> +</span>}
                  </span>
                  <span class="col-start-2 text-muted-foreground">
                    {part.value} · {percent(part.value / sum)}
                  </span>
                  {drill && <span class="sr-only">Open group</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </figure>
  );
}
