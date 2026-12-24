import {
  ArrowRight,
  ComparisonChart,
  CompositionChart,
  DistributionChart,
  FlowChart,
  GeographyChart,
  InspectableSparkline,
  LayerPlot,
  RelationshipChart,
  SpatialChart,
  TargetChart,
  TimeGridChart,
  TrendChart,
} from "@0xjimmy/preact-ui-components";
import type { ComponentChildren } from "preact";
import { families, type FamilySlug } from "./contract";
import { descriptions, Gallery } from "./gallery";
import { GallerySurface } from "./editor";

// Keep the overview independent of the 78 examples, their source strings and playback timers.
const counts = [18, 35, 31, 62, 49, 67, 34, 54, 48, 75, 59, 91];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const prices = [92, 99, 97, 104, 109, 103, 96, 102, 109, 106, 115, 118, 110, 114, 121];
const preview = {
  trends: () => (
    <TrendChart
      label="Visits in June"
      layers={[{ id: "visits", label: "Visits", mark: "area" }]}
      data={counts.map((visits, i) => ({ time: i + 1, label: "Jun " + (i + 1), values: { visits } }))}
    />
  ),
  comparison: () => (
    <ComparisonChart
      label="Daily loans"
      spec={{ mark: "columns", series: [{ id: "loans", label: "Loans", color: "var(--chart-2)" }] }}
      data={days.map((id, i) => ({ id, label: id, values: { loans: counts[i]! } }))}
    />
  ),
  targets: () => (
    <TargetChart type="waterfall" label="Membership" initial={55} unit="members" data={[28, -14, 23, 12, -20].map((value, i) => ({ id: days[i]!, label: days[i]!, value }))} />
  ),
  composition: () => (
    <CompositionChart type="donut" label="Travel to work" data={["Walk", "Bike", "Bus", "Car"].map((id, i) => ({ id, label: id, value: [41, 26, 21, 12][i]! }))} />
  ),
  distributions: () => (
    <DistributionChart
      kind="histogram"
      label="Journey times"
      unit="min"
      bins={[5, 12, 24, 48, 67, 79, 63, 37, 28, 33, 22, 11, 5].map((count, i) => ({ low: i * 5, high: (i + 1) * 5, count }))}
    />
  ),
  relationships: () => (
    <RelationshipChart
      kind="bubble"
      label="Journey distance and time"
      x={["km", 0, 14]}
      y={["min", 0, 100]}
      sizeUnit="riders"
      rows={counts.map((y, i) => ({ id: "Route " + (i + 1), x: i + 1, y, size: 10 + ((i * 39) % 80) }))}
    />
  ),
  "time-grids": () => (
    <TimeGridChart
      label="Hourly visits"
      spec={{
        kind: "heatmap",
        unit: " visits",
        columns: counts.map((_, i) => String(8 + i)),
        rows: days.map((id, i) => ({ id, values: counts.map((n, j) => (n * 7 + i * (j + 5) * 3) % 55) })),
      }}
    />
  ),
  flows: () => (
    <FlowChart
      label="Sessions"
      spec={{
        kind: "sankey",
        stages: [
          ["Search", "Direct"],
          ["Guide", "Shop"],
          ["Buy", "Exit"],
        ],
        links: [
          { source: "Search", target: "Guide", weight: 72 },
          { source: "Search", target: "Shop", weight: 34 },
          { source: "Direct", target: "Guide", weight: 18 },
          { source: "Direct", target: "Shop", weight: 56 },
          { source: "Guide", target: "Buy", weight: 27 },
          { source: "Guide", target: "Exit", weight: 63 },
          { source: "Shop", target: "Buy", weight: 62 },
          { source: "Shop", target: "Exit", weight: 28 },
        ],
      }}
    />
  ),
  geography: () => (
    <GeographyChart
      label="Wind frequency"
      spec={{
        kind: "rose",
        unit: "%",
        sectorDegrees: 45,
        rows: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"].map((id, i) => ({ id, label: "From " + id, bearing: i * 45, value: [14, 23, 9, 5, 12, 21, 6, 10][i]! })),
      }}
    />
  ),
  markets: () => (
    <LayerPlot
      aria-label="Daily prices"
      panes={[
        {
          id: "price",
          height: 120,
          layers: [
            {
              id: "Price",
              mark: "candles",
              data: prices.slice(1).map((close, i) => {
                const open = prices[i]!;
                return [i + 1, open, Math.max(open, close) + 3, Math.min(open, close) - 3, close] as const;
              }),
            },
          ],
        },
      ]}
    />
  ),
  interaction: () => (
    <LayerPlot
      aria-label="Requests and limit"
      panes={[
        {
          id: "traffic",
          height: 120,
          layers: [
            { id: "Requests", mark: "line", data: counts.map((n, i) => [i + 1, n] as const) },
            { id: "Limit", mark: "rule", value: 60, color: "var(--chart-2)" },
          ],
        },
      ]}
    />
  ),
  spatial: () => <SpatialChart type="polar" period={24} unit="h" label="Daily activity" data={counts} />,
  sparklines: () => <InspectableSparkline aria-label="Daily orders" variant="area" values={counts} format={(n, i) => `Jun ${i + 1} · ${n} orders`} />,
} satisfies Record<FamilySlug, () => ComponentChildren>;

export function ChartOverview() {
  return (
    <Gallery>
      <nav aria-label="Chart families" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {families.map(([id, name]) => {
          const Plot = preview[id];
          return (
            <article key={id} data-chart-family={id} class="group relative flex min-w-0 flex-col rounded-xl border bg-card p-5 shadow-xs hover:border-foreground/40">
              <h2 class="mt-4 text-base font-semibold tracking-tight">
                <a href={"/charts/" + id} class="flex items-center justify-between gap-2 after:absolute after:inset-0 focus-visible:ring-2">
                  {name}
                  <ArrowRight aria-hidden="true" class="size-4 text-muted-foreground group-hover:text-foreground rtl:rotate-180" />
                </a>
              </h2>
              <p class="mt-1 text-sm text-pretty text-muted-foreground">{descriptions[id]}</p>
              {/* Keep plot controls outside the link. A pointer click on the graph also opens its family. */}
              <div
                class="relative order-first grid h-44 cursor-pointer items-center select-none [&_figure>svg]:max-h-40 [&_[data-chart-selection]]:invisible has-[:focus-visible]:[&_[data-chart-selection]]:visible [&_[data-chart-hover=true]:hover_[data-chart-selection]]:visible [&_figcaption]:hidden [&_[data-chart-reading]]:sr-only [&_[data-slot=inspectable-sparkline]_svg]:h-20"
                onClick={(event) => {
                  if (!event.detail || event.defaultPrevented || (event.target as Element).closest("button,select")) return;
                  const link = event.currentTarget.parentElement!.querySelector("a")!;
                  if (event.metaKey || event.ctrlKey || event.shiftKey) window.open(link.href, "_blank", "noopener");
                  else link.click();
                }}
              >
                <GallerySurface preview>
                  <Plot />
                </GallerySurface>
              </div>
            </article>
          );
        })}
      </nav>
    </Gallery>
  );
}
