import { labelInk } from "./labels";
import { plotFocus, plotOutline } from "./focus";
import { batch, useComputed, useSignal, type Signal } from "@preact/signals";
import { useMemo, useRef } from "preact/hooks";
import { useMarkSelection } from "./mark-selection";

/** Longitude east, latitude north, in degrees. Keep longitudes continuous across a coastline. */
type Point = readonly [number, number];
type Land = { id: string; outline: readonly Point[] };
type Reading = { id: string; label: string; value: number };
type Site = { at: Point; tag?: string; tagSide?: "east" | "west" };
type Route = Reading & { from: Site; to: Site };
type Direction = Reading & { bearing: number };

/** Use unique reading IDs and nonnegative values. Bearings run clockwise from north. */
export type GeographySpec = { unit: string } & (
  | { kind: "choropleth"; land: readonly Land[]; rows: readonly (Reading & Site)[]; domain: readonly [number, number] }
  | { kind: "symbol"; land: readonly Land[]; rows: readonly (Reading & Site)[] }
  | { kind: "route"; land: readonly Land[]; rows: readonly Route[] }
  | { kind: "rose"; rows: readonly Direction[]; sectorDegrees: number }
  | { kind: "vector"; rows: readonly (Direction & Site)[] }
  | { kind: "globe"; land: readonly Land[]; rows: readonly Route[]; longitude?: number }
);
export type GeographyChartProps = { label: string; spec: GeographySpec; selection?: Signal<string> };

const rad = Math.PI / 180;
const ink = "var(--foreground)";
const paper = "var(--background)";
const accent = "var(--chart-1)";
const secondary = "var(--chart-2)";
const muted = "var(--muted-foreground)";
const stroke = "var(--plot-stroke, 2)";
const fade = "opacity var(--plot-duration, 180ms) ease";
const round = (n: number) => Math.round(n * 100) / 100;

function polar(x: number, y: number, radius: number, bearing: number): Point {
  return [round(x + radius * Math.sin(bearing * rad)), round(y - radius * Math.cos(bearing * rad))];
}

// Fit an equirectangular map at the mean latitude. Keep the same scale on both axes.
function fit(points: readonly Point[], padding: number): (p: Point) => Point {
  if (!points.length)
    return fit(
      [
        [-180, -90],
        [180, 90],
      ],
      padding,
    );
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const west = Math.min(...xs),
    east = Math.max(...xs),
    north = Math.max(...ys),
    south = Math.min(...ys);
  const mid = (north + south) / 2;
  const aspect = Math.cos(mid * rad);
  const scale = Math.min((300 - 2 * padding) / ((east - west) * aspect || 1), (180 - 2 * padding) / (north - south || 1));
  return ([lon, lat]: Point): Point => [round(150 + (lon - (west + east) / 2) * scale * aspect), round(90 + (mid - lat) * scale)];
}

type Inspect = { active: string; select: (id: string) => void };
type Flat = Extract<GeographySpec, { kind: "choropleth" | "symbol" | "route" }>;

function endpoints(rows: readonly Route[]) {
  const sites = new Map<string, Site>();
  for (const row of rows) for (const site of [row.from, row.to]) sites.set(site.at.join(), site);
  return [...sites];
}

function Tag({ site, project, offset = 0, fill = ink }: { fill?: string; site: Site; project: (p: Point) => Point; offset?: number }) {
  if (!site.tag) return null;
  const [x, y] = project(site.at);
  return (
    <text
      x={site.tagSide ? x + (site.tagSide === "east" ? 1 : -1) * (offset || 12) : x}
      y={site.tagSide ? y : y + (y > 150 ? -offset : offset)}
      text-anchor={site.tagSide ? (site.tagSide === "east" ? "start" : "end") : "middle"}
      dominant-baseline="central"
      font-size="12"
      font-weight="600"
      fill={fill}
      pointer-events="none"
    >
      {site.tag}
    </text>
  );
}

function FlatMap({ spec, active, select }: { spec: Flat } & Inspect) {
  const { land } = spec;
  const { project, shapes } = useMemo(() => {
    const project = fit(
      land.flatMap((region) => region.outline),
      10,
    );
    return { project, shapes: land.filter((region) => region.outline.length >= 3).map((region) => ({ id: region.id, d: `M${region.outline.map(project).join("L")}Z` })) };
  }, [land]);
  const max = Math.max(0, ...spec.rows.map((row) => row.value));
  return (
    <>
      {shapes.map(({ id, d }) => {
        const reading = spec.kind === "choropleth" && spec.rows.find((row) => row.id === id);
        if (!reading || spec.kind !== "choropleth") return <path key={id} d={d} stroke={muted} stroke-width=".7" fill={muted} fill-opacity="var(--plot-fill, .18)" />;
        const [low, high] = spec.domain;
        const t = Math.max(0, Math.min(1, (reading.value - low) / (high - low || 1)));
        return (
          <path
            key={id}
            d={d}
            fill={accent}
            fill-opacity={0.12 + 0.88 * t}
            stroke={active === id ? ink : paper}
            stroke-width={active === id ? stroke : 1}
            style={{ cursor: "pointer" }}
            data-geo-id={id}
            onClick={() => select(id)}
          >
            <desc>
              {reading.label} · {reading.value} {spec.unit}
            </desc>
          </path>
        );
      })}
      {spec.kind === "choropleth" && (
        <>
          {spec.rows.map((row) => {
            const [low, high] = spec.domain;
            const fraction = Math.max(0, Math.min(1, (row.value - low) / (high - low || 1)));
            const fill = row.tagSide ? ink : labelInk(`color-mix(in srgb, ${accent} ${12 + fraction * 88}%, ${paper})`);
            return <Tag key={row.id} site={row} project={project} fill={fill} />;
          })}
          <g transform="translate(5 161)" font-size="12" fill={ink}>
            {Array.from({ length: 10 }, (_, i) => (
              <rect key={i} x={i * 8} width="8" height="6" fill={accent} fill-opacity={0.12 + (0.88 * i) / 9} />
            ))}
            <text y="18">{spec.domain[0]}</text>
            <text x="80" y="18" text-anchor="end">
              {spec.domain[1]}
              {spec.unit}
            </text>
          </g>
        </>
      )}
      {spec.kind === "symbol" &&
        spec.rows.map((row) => {
          const [cx, cy] = project(row.at);
          const r = round(Math.sqrt(Math.max(0, row.value) / (max || 1)) * 14);
          return (
            <g key={row.id} data-geo-id={row.id} onClick={() => select(row.id)} style={{ cursor: "pointer" }}>
              <desc>
                {row.label} · {row.value} {spec.unit}
              </desc>
              <circle cx={cx} cy={cy} r={r} fill={secondary} fill-opacity=".78" stroke={active === row.id ? ink : paper} stroke-width={active === row.id ? stroke : 1} />
              <Tag site={row} project={project} offset={r + 9} />
            </g>
          );
        })}
      {spec.kind === "route" &&
        spec.rows.map((row) => {
          const [x, y] = project(row.from.at),
            [u, v] = project(row.to.at);
          const dx = u - x,
            dy = v - y;
          const cx = (x + u) / 2 + dy * 0.16,
            cy = (y + v) / 2 - dx * 0.16;
          const color = active === row.id ? accent : secondary;
          // At t = 1/2 the tangent of a quadratic Bézier is parallel to its chord.
          return (
            <g key={row.id} data-geo-id={row.id} onClick={() => select(row.id)} style={{ cursor: "pointer", transition: fade }} opacity={active === row.id ? 1 : 0.72}>
              <desc>
                {row.label} · {row.value} {spec.unit}
              </desc>
              <path
                d={`M${x},${y}Q${round(cx)},${round(cy)} ${u},${v}`}
                fill="none"
                stroke={color}
                stroke-width={`calc(${stroke} * ${round(0.6 + (row.value / (max || 1)) * 1.6)})`}
              />
              <path
                transform={`translate(${round((x + 2 * cx + u) / 4)} ${round((y + 2 * cy + v) / 4)}) rotate(${round(Math.atan2(dy, dx) / rad)})`}
                d="M7 0L-5 -6V6Z"
                fill={color}
              />
            </g>
          );
        })}
      {spec.kind === "symbol" && max > 0 && (
        <g transform="translate(20 145)" fill={muted} font-size="12">
          <circle r="14" fill="none" stroke={secondary} />
          <circle cy="7" r="7" fill={secondary} fill-opacity=".78" />
          <text x="19" y="-4">
            {max}
          </text>
          <text x="19" y="11">
            {max / 4}
          </text>
        </g>
      )}
      {spec.kind === "route" &&
        endpoints(spec.rows).map(([key, site]) => {
          const [cx, cy] = project(site.at);
          return (
            <g key={key}>
              <circle cx={cx} cy={cy} r="3.5" fill={ink} stroke={paper} />
              <Tag site={site} project={project} offset={11} />
            </g>
          );
        })}
    </>
  );
}

function Rose({ spec, active, select }: { spec: Extract<GeographySpec, { kind: "rose" }> } & Inspect) {
  const max = Math.max(0, ...spec.rows.map((row) => row.value)) || 1;
  const half = Math.min(179, spec.sectorDegrees * 0.46);
  return (
    <>
      <g fill="none" stroke="var(--border)" opacity="var(--plot-grid, 1)">
        {[18, 36, 54, 72].map((r) => (
          <circle key={r} cx="150" cy="90" r={r} />
        ))}
        <path d="M78 90H222M150 18V162M99 39L201 141M99 141L201 39" />
      </g>
      {spec.rows.map((row) => {
        const r = round((72 * row.value) / max);
        const a = polar(150, 90, r, row.bearing - half),
          b = polar(150, 90, r, row.bearing + half);
        return (
          <path
            key={row.id}
            d={`M150 90L${a}A${r} ${r} 0 ${half > 90 ? 1 : 0} 1 ${b}Z`}
            fill={active === row.id ? accent : secondary}
            opacity={active === row.id ? 1 : 0.77}
            style={{ cursor: "pointer", transition: fade }}
            data-geo-id={row.id}
            onClick={() => select(row.id)}
          >
            <desc>
              {row.label} · {row.value} {spec.unit}
            </desc>
          </path>
        );
      })}
      {["N", "NE", "E", "SE", "S", "SW", "W", "NW"].map((label, i) => {
        const [x, y] = polar(150, 90, 82, i * 45);
        return (
          <text key={label} x={x} y={y} dominant-baseline="central" text-anchor="middle" fill={ink} font-size="13">
            {label}
          </text>
        );
      })}
      <text x="295" y="174" text-anchor="end" font-size="12" fill={muted}>
        {max}
        {spec.unit} max
      </text>
    </>
  );
}

function Field({ spec, active, select }: { spec: Extract<GeographySpec, { kind: "vector" }> } & Inspect) {
  const project = fit(
    spec.rows.map((row) => row.at),
    22,
  );
  const max = Math.max(0, ...spec.rows.map((row) => row.value)) || 1;
  return (
    <>
      <g opacity="var(--plot-grid, 1)" stroke="var(--border)">
        {Array.from(new Set(spec.rows.map((row) => project(row.at)[0]))).map((x) => (
          <path key={x} d={`M${x} 10V170`} />
        ))}
        {Array.from(new Set(spec.rows.map((row) => project(row.at)[1]))).map((y) => (
          <path key={y} d={`M10 ${y}H290`} />
        ))}
      </g>
      {spec.rows.map((row) => {
        const [x, y] = project(row.at);
        const length = round((25 * row.value) / max);
        const color = active === row.id ? accent : secondary;
        return (
          <g key={row.id} transform={`translate(${x} ${y}) rotate(${row.bearing})`} data-geo-id={row.id} onClick={() => select(row.id)} style={{ cursor: "pointer" }} fill={color}>
            <desc>
              {row.label} · {row.bearing}° · {row.value} {spec.unit}
            </desc>
            <circle r="14" fill={active === row.id ? color : "transparent"} fill-opacity="var(--plot-fill, .18)" />
            {length > 0 ? (
              <path d={`M0 ${length / 2}V${-length / 2}m-4 5 4 -5 4 5`} fill="none" stroke={color} stroke-width={stroke} stroke-linejoin="round" stroke-linecap="round" />
            ) : (
              <circle r="2" />
            )}
          </g>
        );
      })}
    </>
  );
}

const wrap = (degrees: number) => ((((degrees + 180) % 360) + 360) % 360) - 180;
const radius = 86;

function sphere([lon, lat]: Point): Point {
  return [round(150 + radius * Math.cos(lat * rad) * Math.sin(lon * rad)), round(90 - radius * Math.sin(lat * rad))];
}

// Clip closed rings in longitude before projection. A cut along ±90° follows the limb.
function clip(ring: readonly Point[], edge: number) {
  const result: Point[] = [];
  let prev = ring.at(-1);
  if (!prev) return result;
  for (const next of ring) {
    const inside = next[0] * Math.sign(edge) <= 90;
    const wasInside = prev[0] * Math.sign(edge) <= 90;
    if (inside !== wasInside) {
      const t = (edge - prev[0]) / (next[0] - prev[0]);
      result.push([edge, prev[1] + t * (next[1] - prev[1])]);
    }
    if (inside) result.push(next);
    prev = next;
  }
  return result;
}

function coastline(outline: readonly Point[], center: number) {
  let d = "";
  for (const shift of [-360, 0, 360]) {
    const ring = clip(
      clip(
        outline.map(([lon, lat]) => [lon - center + shift, lat]),
        -90,
      ),
      90,
    );
    let prev = ring.at(-1);
    if (!prev) continue;
    d += `M${sphere(prev)}`;
    for (const next of ring) {
      const n = Math.ceil(Math.max(Math.abs(next[0] - prev[0]), Math.abs(next[1] - prev[1])) / 5);
      for (let i = 1; i <= n; i++) {
        d += `L${sphere([prev[0] + ((next[0] - prev[0]) * i) / n, prev[1] + ((next[1] - prev[1]) * i) / n])}`;
      }
      prev = next;
    }
    d += "Z";
  }
  return d;
}

// A normalized chord traces the shorter great circle. Work in camera coordinates.
function greatCircle(from: Point, to: Point, center: number) {
  const xyz = ([lon, lat]: Point) => [Math.cos(lat * rad) * Math.sin((lon - center) * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos((lon - center) * rad)] as const;
  const [x, y, z] = xyz(from),
    [u, v, w] = xyz(to);
  let d = "";
  for (let i = 0; i <= 64; i++) {
    const t = i / 64;
    const a = x + (u - x) * t,
      b = y + (v - y) * t,
      c = z + (w - z) * t;
    const norm = Math.hypot(a, b, c);
    if (norm < 1e-9) return "";
    if (c >= 0) d += `${d ? "L" : "M"}${round(150 + (radius * a) / norm)},${round(90 - (radius * b) / norm)}`;
  }
  return d;
}

type GlobeSpec = Extract<GeographySpec, { kind: "globe" }>;
function mark(target: EventTarget | null) {
  return target instanceof Element ? target.closest("[data-geo-id]")?.getAttribute("data-geo-id") : null;
}
function Globe({ spec, active, longitude, label, select }: { spec: GlobeSpec; longitude: Signal<number>; label: string } & Inspect) {
  const drag = useRef<{ x: number; center: number; moved: boolean; route: string | null | undefined } | null>(null);
  const center = longitude.value;
  const coast = useMemo(() => spec.land.map((region) => ({ id: region.id, d: coastline(region.outline, center) })), [spec.land, center]);
  return (
    <svg
      {...plotFocus}
      class={"w-full rounded-sm " + plotOutline}
      height="180"
      viewBox="0 0 300 180"
      role="slider"
      tabIndex={0}
      aria-label={label + ". Central longitude"}
      aria-valuemin={-180}
      aria-valuemax={180}
      aria-valuenow={center}
      aria-valuetext={formatMeridian(center)}
      onKeyDown={(event) => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        const step = event.shiftKey ? 15 : 1;
        let next: number;
        switch (event.key) {
          case "Home":
            next = -180;
            break;
          case "End":
            next = 180;
            break;
          case "PageUp":
            next = center + 30;
            break;
          case "PageDown":
            next = center - 30;
            break;
          case "ArrowRight":
          case "ArrowUp":
            next = center + step;
            break;
          case "ArrowLeft":
          case "ArrowDown":
            next = center - step;
            break;
          default:
            return;
        }
        event.preventDefault();
        longitude.value = Math.max(-180, Math.min(180, next));
      }}
      direction="ltr"
      style={{ cursor: "grab", touchAction: "pan-y" }}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, center, moved: false, route: mark(event.target) };
      }}
      onPointerMove={(event) => {
        if (!event.isPrimary || !drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const dx = event.clientX - drag.current.x;
        if (Math.abs(dx) > 3) drag.current.moved = true;
        if (drag.current.moved) longitude.value = wrap(Math.round(drag.current.center - dx));
      }}
      onPointerUp={(event) => {
        if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        if (!drag.current.moved) {
          if (drag.current.route) select(drag.current.route);
          else {
            const rect = event.currentTarget.getBoundingClientRect();
            longitude.value = wrap(drag.current.center + (event.clientX < rect.left + rect.width / 2 ? -15 : 15));
          }
        }
        drag.current = null;
      }}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
    >
      <circle cx="150" cy="90" r={radius} stroke={muted} fill={accent} fill-opacity="var(--plot-fill, .18)" />
      <g stroke={muted} stroke-width=".6" fill="none" opacity="var(--plot-grid, 1)">
        {[-60, -30, 0, 30, 60].map((lat) => (
          <path key={lat} d={`M${sphere([-90, lat])}L${sphere([90, lat])}`} stroke-opacity=".48" />
        ))}
        {[0, 30, 60, 90, 120, 150].map((lon) => {
          const angle = wrap(lon - center + 90);
          const delta = angle < 0 ? angle + 90 : angle - 90;
          const rx = round(radius * Math.abs(Math.sin(delta * rad)));
          return <path key={lon} d={`M150 4A${rx} 86 0 0 ${delta > 0 ? 1 : 0} 150 176`} stroke-opacity=".48" />;
        })}
      </g>
      {coast.map(({ id, d }) => (
        <path key={id} d={d} fill={paper} stroke={secondary} stroke-width=".8" stroke-linejoin="round" />
      ))}
      {spec.rows.map((route) => {
        const d = greatCircle(route.from.at, route.to.at, center);
        return (
          d && (
            <path
              key={route.id}
              data-geo-id={route.id}
              d={d}
              stroke={active === route.id ? accent : secondary}
              fill="none"
              stroke-width={stroke}
              opacity={active === route.id ? 1 : 0.72}
              style={{ transition: fade }}
            >
              <desc>
                {route.label} · {route.value} {spec.unit}
              </desc>
            </path>
          )
        );
      })}
      {endpoints(spec.rows).map(([key, site]) => {
        const lon = wrap(site.at[0] - center);
        if (Math.abs(lon) > 90) return null;
        const [cx, cy] = sphere([lon, site.at[1]]);
        return (
          <circle key={key} cx={cx} cy={cy} r="3.5" fill={ink} stroke={paper}>
            <desc>{site.tag}</desc>
          </circle>
        );
      })}
    </svg>
  );
}

function formatMeridian(lon: number) {
  return `${Math.abs(lon)}°${lon < 0 ? "W" : lon > 0 ? "E" : ""}`;
}

export function GeographyChart({ spec, label, selection }: GeographyChartProps) {
  const inspect = useMarkSelection("", selection);
  const longitude = useSignal(wrap(spec.kind === "globe" ? (spec.longitude ?? 0) : 0));
  const meridian = useComputed(() => formatMeridian(longitude.value));
  const reading = spec.rows.find((row) => row.id === inspect.active.value) ?? spec.rows[0];
  const current = inspect.active.value ? (reading?.id ?? "") : "";
  const active = inspect.outline ? current : "";
  const select = (id: string, fromList = false) =>
    batch(() => {
      if (fromList) inspect.choose(id);
      else inspect.toggle(id);
      if (spec.kind === "globe" && id && inspect.active.peek() === id) {
        const route = spec.rows.find((row) => row.id === id);
        if (route) longitude.value = wrap(Math.round(route.from.at[0] + wrap(route.to.at[0] - route.from.at[0]) / 2));
      }
    });
  if (!reading) return <p class="text-sm text-muted-foreground">{label} · No readings</p>;
  return (
    <figure
      class="grid w-full min-w-0 gap-1"
      onKeyDown={inspect.escape}
      onPointerOver={(event) => {
        if (event.buttons) return;
        const id = mark(event.target);
        if (id) inspect.enter(id, event);
        else inspect.leave();
      }}
      onPointerLeave={inspect.leave}
      onPointerCancel={inspect.leave}
    >
      {spec.kind === "globe" ? (
        <Globe spec={spec} active={active} longitude={longitude} label={label} select={select} />
      ) : (
        <svg class="w-full" height="188" viewBox="0 0 300 180" role="img" tabIndex={-1} aria-label={label} direction="ltr">
          {spec.kind === "rose" ? (
            <Rose spec={spec} active={active} select={select} />
          ) : spec.kind === "vector" ? (
            <Field spec={spec} active={active} select={select} />
          ) : (
            <FlatMap spec={spec} active={active} select={select} />
          )}
        </svg>
      )}
      <figcaption class="min-w-0">
        <div data-chart-reading class={spec.kind === "globe" ? "mb-1 text-center text-xs tabular-nums" : "sr-only"}>
          {current && (
            <span class="sr-only">
              {reading.label} · {"bearing" in reading ? `${reading.bearing}° · ` : ""}
              {reading.value} {spec.unit}
              {spec.kind === "globe" ? " · " : ""}
            </span>
          )}
          {spec.kind === "globe" && <span dir="ltr">Longitude {meridian}</span>}
        </div>
        <select
          class="h-8 w-full min-w-0 rounded-md border bg-background px-2 text-xs text-foreground"
          aria-label={`Inspect ${label}`}
          value={current}
          onBlur={inspect.leave}
          onChange={(event) => select(event.currentTarget.value, true)}
        >
          <option value="">Show all</option>
          {spec.rows.map((row) => (
            <option key={row.id} value={row.id}>
              {row.label} · {"bearing" in row ? `${row.bearing}° · ` : ""}
              {row.value} {spec.unit}
            </option>
          ))}
        </select>
      </figcaption>
    </figure>
  );
}
