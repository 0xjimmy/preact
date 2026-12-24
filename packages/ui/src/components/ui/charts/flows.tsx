import { useMarkSelection } from "./mark-selection";
import { computed, type Signal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import { useMemo } from "preact/hooks";
import { read, type Reactive } from "../../../lib/reactive";

type Edge = { source: string; target: string };
type Transfer = Edge & { weight: number };
type Position = { id: string; x: number; y: number };
type Span = { id: string; parent?: string; start: number; end: number; critical?: boolean };

/** Use unique names for nodes and one link per pair. Order stages and spans in reading order. */
export type FlowSpec =
  | { kind: "funnel"; stages: readonly { id: string; count: number }[] }
  | { kind: "sankey"; stages: readonly (readonly string[])[]; links: readonly Transfer[] }
  | { kind: "chord"; groups: readonly string[]; links: readonly Transfer[] }
  | { kind: "network" | "branch"; /** Relative positions in [0,1]. */ nodes: readonly Position[]; links: readonly Edge[] }
  | { kind: "trace"; unit: string; spans: readonly Span[] };

export type FlowChartProps = {
  spec: Reactive<FlowSpec>;
  label: string;
  /** Null shows the complete graph. Use a node, stage or span ID to isolate it. */
  focus?: Signal<string | null>;
};

type Mark = { id: string; detail: string; shape: ComponentChildren };
type Line = Edge & { shape: ComponentChildren };
type Scene = { nodes: Mark[]; links: Line[]; guides?: ComponentChildren };
const colour = (index: number) => `var(--chart-${(index % 5) + 1})`;
const ink = "var(--foreground)";
const bg = "var(--background)";
const muted = "var(--muted-foreground)";
const stroke = "var(--plot-stroke, 2)";
const radius = "var(--plot-radius, 4)";
const short = (name: string, limit = 8) => (name.length > limit ? name.slice(0, limit - 1) + "…" : name);

function funnel({ stages }: Extract<FlowSpec, { kind: "funnel" }>): Scene {
  const max = Math.max(1, ...stages.map((stage) => stage.count));
  const pitch = 184 / Math.max(stages.length, 1);
  const nodes = stages.map(({ id, count }, i) => {
    const width = (162 * Math.max(0, count)) / max;
    const previous = stages[i - 1]?.count;
    const delta = previous === undefined ? "" : `${count > previous ? "+" : "−"}${Math.abs(previous - count)}`;
    return {
      id,
      detail: `${id} · ${count}${delta ? " (" + delta + ")" : ""}`,
      shape: (
        <g transform={`translate(0 ${4 + i * pitch})`}>
          <rect width="340" height={pitch} fill="transparent" />
          <rect x={161 - width / 2} y={2} width={width} height={Math.max(0, pitch - 4)} rx={radius} fill={colour(i)} />
          <text x="73" y={pitch / 2 + 4} text-anchor="end">
            {short(id, 9)}
          </text>
          <text x="285" y={pitch / 2 + 4} text-anchor="end" font-weight="600">
            {count}
          </text>
          <text x="338" y={pitch / 2 + 4} text-anchor="end" fill={muted}>
            {delta || "—"}
          </text>
        </g>
      ),
    };
  });
  return { nodes, links: [] };
}

function trace({ spans, unit }: Extract<FlowSpec, { kind: "trace" }>): Scene {
  if (!spans.length) return { nodes: [], links: [] };
  const min = Math.min(...spans.map((s) => s.start));
  const max = Math.max(...spans.map((s) => s.end));
  const x = (at: number) => 102 + (220 * (at - min)) / (max - min || 1);
  const pitch = 164 / Math.max(spans.length, 1);
  const guides = (
    <g fill={muted}>
      {[0, 0.5, 1].map((t) => (
        <g key={t} transform={`translate(${102 + 220 * t} 0)`}>
          <path d="M0 23v162" stroke="var(--border)" opacity="var(--plot-grid, 1)" stroke-dasharray="3 3" />
          <text y="15" text-anchor={t === 1 ? "end" : "middle"}>
            {Number((min + t * (max - min)).toFixed(2))}
            {unit}
          </text>
        </g>
      ))}
    </g>
  );
  const depth = new Map<string, number>();
  const links: Line[] = [];
  const nodes = spans.map(({ id, parent, start, end, critical }, i) => {
    const level = parent ? (depth.get(parent) ?? 0) + 1 : 0;
    depth.set(id, level);
    const indent = Math.min(30, level * 10);
    const y = 24 + i * pitch;
    if (parent) links.push({ source: parent, target: id, shape: <path d={`M${indent - 5} ${y}v${pitch / 2}h6`} fill="none" stroke={muted} /> });
    return {
      id,
      detail: `${id} · ${end - start}${unit}${critical ? " · Slow path" : ""}`,
      shape: (
        <g>
          <rect y={y} width="340" height={pitch} fill="transparent" />
          <text x={indent + 4} y={y + pitch / 2 + 4}>
            {short(id, Math.floor((96 - indent) / 8))}
          </text>
          <rect
            x={x(start)}
            y={y + pitch * 0.22}
            width={Math.max(0, x(end) - x(start))}
            height={pitch * 0.56}
            rx={radius}
            fill={critical ? colour(1) : colour(2)}
            opacity={critical ? 1 : 0.55}
          />
          {critical && <path d={`M${x(start)} ${y + pitch * 0.83}H${x(end)}`} stroke={ink} stroke-width={stroke} />}
        </g>
      ),
    };
  });
  return { nodes, links, guides };
}

function network(spec: Extract<FlowSpec, { nodes: readonly Position[] }>): Scene {
  const positions = new Map(spec.nodes.map(({ id, x, y }) => [id, { x: 36 + x * 268, y: 15 + y * 142 }]));
  const links: Line[] = [];
  const directed = spec.kind === "branch";
  for (const { source, target } of spec.links) {
    const a = positions.get(source),
      b = positions.get(target);
    if (!a || !b || source === target) continue;
    const middle = (a.x + b.x) / 2;
    const sign = b.x >= a.x ? 1 : -1;
    const d = directed ? `M${a.x} ${a.y}C${middle} ${a.y} ${middle} ${b.y} ${b.x - sign * 12} ${b.y}m${-sign * 5} -4l${sign * 5} 4l${-sign * 5} 4` : `M${a.x} ${a.y}L${b.x} ${b.y}`;
    links.push({ source, target, shape: <path d={d} stroke={muted} stroke-width={stroke} opacity=".72" fill="none" stroke-linecap="round" stroke-linejoin="round" /> });
  }
  const nodes = spec.nodes.map(({ id }, i) => {
    const neighbours = links.flatMap((edge) => (edge.source === id ? [edge.target] : !directed && edge.target === id ? [edge.source] : []));
    const { x, y } = positions.get(id)!;
    return {
      id,
      detail: id + (neighbours.length ? (directed ? " → " : " · ") + neighbours.join(", ") : ""),
      shape: (
        <g transform={`translate(${x} ${y})`}>
          <circle r="14" fill="transparent" />
          <circle r="9" fill={colour(i)} stroke={bg} stroke-width="2" />
          <circle r="3" fill={bg} />
          <text y="24" text-anchor="middle" fill={ink}>
            {short(id, 8)}
          </text>
        </g>
      ),
    };
  });
  return { nodes, links };
}

function sankey({ stages, links }: Extract<FlowSpec, { kind: "sankey" }>): Scene {
  const slots = new Map<string, { stage: number; colour: string; in: number; out: number; x: number }>();
  stages.forEach((stage, i) => stage.forEach((id, j) => slots.set(id, { stage: i, colour: colour(i + j), in: 0, out: 0, x: 6 + (i * 318) / Math.max(1, stages.length - 1) })));
  const transfers = links.filter((link) => {
    const a = slots.get(link.source),
      b = slots.get(link.target);
    if (!a || !b || b.stage <= a.stage || !(link.weight > 0) || !Number.isFinite(link.weight)) return false;
    a.out += link.weight;
    b.in += link.weight;
    return true;
  });
  const totals = new Map(Array.from(slots, ([id, slot]) => [id, Math.max(slot.in, slot.out)]));
  const size = (id: string) => totals.get(id)!;
  const gap = Math.min(18, 90 / Math.max(1, ...stages.map((stage) => stage.length)));
  // Use one scale for every stage, including stages with unused capacity.
  const scale = Math.min(...stages.map((stage) => (174 - (stage.length - 1) * gap) / (stage.reduce((sum, id) => sum + size(id), 0) || 1)));
  const nodes: Mark[] = [];
  for (const stage of stages) {
    const height = stage.reduce((sum, id) => sum + size(id) * scale, 0) + (stage.length - 1) * gap;
    let y = (192 - height) / 2;
    for (const id of stage) {
      const slot = slots.get(id)!;
      const h = size(id) * scale;
      slot.in = slot.out = y;
      const end = slot.stage === stages.length - 1;
      nodes.push({
        id,
        detail: `${id} · ${size(id)}`,
        shape: (
          <g transform={`translate(${slot.x} ${y})`}>
            <rect width="10" height={h} fill={slot.colour} rx={radius} />
            <text x={end ? -5 : 15} y={h / 2 + 4} text-anchor={end ? "end" : "start"} fill={ink}>
              {short(id)}
            </text>
          </g>
        ),
      });
      y += h + gap;
    }
  }
  const ribbons = transfers.map(({ source, target, weight }) => {
    const a = slots.get(source)!,
      b = slots.get(target)!;
    const x = a.x + 10,
      mid = (x + b.x) / 2,
      h = weight * scale;
    const d = `M${x} ${a.out}C${mid} ${a.out} ${mid} ${b.in} ${b.x} ${b.in}v${h}C${mid} ${b.in + h} ${mid} ${a.out + h} ${x} ${a.out + h}Z`;
    a.out += h;
    b.in += h;
    return {
      source,
      target,
      shape: (
        <path d={d} fill={a.colour} fill-opacity="var(--plot-fill, .18)" stroke={a.colour} stroke-opacity=".6">
          <desc>
            {source} → {target} · {weight}
          </desc>
        </path>
      ),
    };
  });
  return { nodes, links: ribbons };
}

function chord({ groups, links }: Extract<FlowSpec, { kind: "chord" }>): Scene {
  const sectors = new Map(groups.map((id) => [id, { sum: 0, angle: 0 }]));
  const transfers = links.filter(({ source, target, weight }) => {
    const a = sectors.get(source),
      b = sectors.get(target);
    if (!a || !b || source === target || !(weight > 0) || !Number.isFinite(weight)) return false;
    a.sum += weight;
    b.sum += weight;
    return true;
  });
  const gap = Math.min(0.085, Math.PI / Math.max(1, groups.length));
  const scale = (Math.PI * 2 - gap * groups.length) / (2 * transfers.reduce((sum, link) => sum + link.weight, 0) || 1);
  const point = (angle: number, r: number) => `${170 + r * Math.cos(angle)} ${96 + r * Math.sin(angle)}`;
  const arc = (angle: number, r: number, size: number) => `A${r} ${r} 0 ${size > Math.PI ? 1 : 0} 1 ${point(angle + size, r)}`;
  let start = -Math.PI / 2;
  const nodes = groups.map((id, i) => {
    const sector = sectors.get(id)!;
    const size = sector.sum * scale;
    sector.angle = start;
    const mid = start + size / 2;
    const path = `M${point(start, 71)}${arc(start, 71, size)}`;
    start += size + gap;
    return {
      id,
      detail: `${id} · ${sector.sum}`,
      shape: (
        <g>
          <path d={path} fill="none" stroke-width="10" stroke={colour(i)} />
          <text x={170 + 85 * Math.cos(mid)} y={100 + 84 * Math.sin(mid)} text-anchor={Math.abs(Math.cos(mid)) < 0.3 ? "middle" : Math.cos(mid) > 0 ? "start" : "end"} fill={ink}>
            {short(id)}
          </text>
        </g>
      ),
    };
  });
  const ribbons = transfers.map(({ source, target, weight }) => {
    const a = sectors.get(source)!,
      b = sectors.get(target)!;
    const size = weight * scale;
    const d = `M${point(a.angle, 65)}${arc(a.angle, 65, size)}Q170 96 ${point(b.angle, 65)}${arc(b.angle, 65, size)}Q170 96 ${point(a.angle, 65)}Z`;
    a.angle += size;
    b.angle += size;
    return {
      source,
      target,
      shape: (
        <path d={d} fill={colour(groups.indexOf(source))} fill-opacity="var(--plot-fill, .18)" stroke={colour(groups.indexOf(source))} stroke-width=".7">
          <desc>
            {source} ↔ {target} · {weight}
          </desc>
        </path>
      ),
    };
  });
  return { nodes, links: ribbons };
}

function layout(spec: FlowSpec) {
  switch (spec.kind) {
    case "funnel":
      return funnel(spec);
    case "trace":
      return trace(spec);
    case "chord":
      return chord(spec);
    case "sankey":
      return sankey(spec);
    default:
      return network(spec);
  }
}

// Follow ancestors and descendants separately so a shared target never selects a sibling route.
function connected(id: string, links: Line[], recursive: boolean) {
  const visible = new Set([id]);
  const paths = new Set<Line>();
  for (const forward of [true, false]) {
    const seen = new Set([id]);
    for (const node of seen) {
      for (const line of links) {
        if ((forward ? line.source : line.target) !== node) continue;
        const other = forward ? line.target : line.source;
        visible.add(other);
        paths.add(line);
        if (recursive) seen.add(other);
      }
    }
  }
  return { visible, paths };
}

export function FlowChart({ spec, label, focus }: FlowChartProps) {
  const inspect = useMarkSelection(null, focus);
  const input = read(spec);
  const { nodes, links, guides } = useMemo(() => layout(input), [input]);
  const { active, outline } = inspect;
  const bindings = useMemo(() => {
    const current = computed(() => nodes.find((node) => node.id === active.value));
    const route = computed(() => current.value && connected(current.value.id, links, input.kind !== "network" && input.kind !== "chord"));
    return {
      value: computed(() => current.value?.id ?? ""),
      links: links.map((line) => computed(() => (!route.value || route.value.paths.has(line) ? 1 : 0.12))),
      nodes: nodes.map((node) => ({
        opacity: computed(() => (!route.value || route.value.visible.has(node.id) ? 1 : 0.28)),
        weight: computed(() => (outline && current.value === node ? 700 : 400)),
      })),
    };
  }, [active, outline, input, nodes, links]);
  if (!nodes.length) return <p>{label} · No data</p>;
  const motion = "motion-safe:transition-opacity motion-safe:duration-(--plot-duration) cursor-pointer";
  return (
    <figure class="w-full min-w-0 text-center" onKeyDown={inspect.escape}>
      <svg role="img" tabIndex={-1} aria-label={label} class="w-full max-h-52" viewBox="0 0 340 192" direction="ltr" font-size="13" fill={ink}>
        {guides}
        {links.map((line, i) => (
          <g
            key={JSON.stringify([line.source, line.target])}
            class={motion}
            opacity={bindings.links[i]!}
            {...inspect.target(line.source)}
            onClick={() => inspect.toggle(line.source)}
          >
            {line.shape}
          </g>
        ))}
        {nodes.map((node, i) => (
          <g
            key={node.id}
            class={motion}
            opacity={bindings.nodes[i]!.opacity}
            font-weight={bindings.nodes[i]!.weight}
            {...inspect.target(node.id)}
            onClick={() => inspect.toggle(node.id)}
          >
            <desc>{node.detail}</desc>
            {node.shape}
          </g>
        ))}
      </svg>
      <figcaption>
        <select
          aria-label={`Focus on ${label}`}
          class="max-w-full truncate rounded-md border bg-background px-2 py-1 text-xs text-foreground"
          value={bindings.value}
          onBlur={inspect.leave}
          onChange={(event) => inspect.choose(event.currentTarget.value || null)}
        >
          <option value="">Show all</option>
          {nodes.map((node) => (
            <option key={node.id} value={node.id}>
              {node.detail}
            </option>
          ))}
        </select>
      </figcaption>
    </figure>
  );
}
