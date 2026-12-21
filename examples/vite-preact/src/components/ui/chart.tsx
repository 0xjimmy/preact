import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { read, type Reactive } from "../../lib/reactive";

export type ChartDatum = Record<string, string | number>;

export type ChartSeries = {
  key: string;
  label?: string;
  color?: string;
};

export type ChartProps = Omit<JSX.IntrinsicElements["figure"], "data"> & {
  data: Reactive<readonly ChartDatum[]>;
  xKey: string;
  series: readonly ChartSeries[];
  type?: "line" | "area" | "bar";
  height?: number;
  showLegend?: boolean;
  showGrid?: boolean;
};

const PALETTE = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"] as const;
const WIDTH = 600;
const PAD = { top: 16, right: 16, bottom: 28, left: 36 } as const;

/**
 * Small dependency-free SVG chart. Uses signals for data so charts update
 * without re-rendering the whole page.
 */
export function Chart({ data, xKey, series, type = "line", height = 240, showLegend = true, showGrid = true, className, ...props }: ChartProps) {
  const rows = read(data);
  const values = rows.flatMap((row) => series.map((entry) => Number(row[entry.key] ?? 0)));
  const max = Math.max(1, ...values);
  const min = Math.min(0, ...values);
  const range = max - min || 1;
  const innerWidth = WIDTH - PAD.left - PAD.right;
  const innerHeight = height - PAD.top - PAD.bottom;
  const x = (index: number) => PAD.left + (rows.length <= 1 ? innerWidth / 2 : (index / (rows.length - 1)) * innerWidth);
  const y = (value: number) => PAD.top + innerHeight - ((value - min) / range) * innerHeight;
  const baseline = y(Math.max(min, 0));
  const ticks = [0, 0.25, 0.5, 0.75, 1] as const;

  return (
    <figure data-slot="chart" className={cn("flex w-full flex-col gap-3", className)} {...props}>
      <svg role="img" aria-label={`${series.map((entry) => entry.label ?? entry.key).join(", ")} chart`} viewBox={`0 0 ${WIDTH} ${height}`} className="h-auto w-full overflow-visible">
        {showGrid &&
          ticks.map((tick) => {
            const value = min + tick * range;
            return (
              <g key={tick}>
                <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(value)} y2={y(value)} stroke="var(--border)" strokeDasharray="3 3" />
                <text x={PAD.left - 8} y={y(value)} textAnchor="end" dominantBaseline="middle" className="fill-muted-foreground text-[10px]">
                  {Math.round(value)}
                </text>
              </g>
            );
          })}
        {type === "bar"
          ? rows.map((row, index) =>
              series.map((entry, seriesIndex) => {
                const value = Number(row[entry.key] ?? 0);
                const barWidth = innerWidth / Math.max(1, rows.length) / series.length;
                return (
                  <rect
                    key={`${entry.key}-${index}`}
                    x={PAD.left + (index * innerWidth) / Math.max(1, rows.length) + seriesIndex * barWidth + 1}
                    y={y(Math.max(value, 0))}
                    width={Math.max(1, barWidth - 2)}
                    height={Math.max(0, baseline - y(Math.max(value, 0)))}
                    rx={2}
                    fill={entry.color ?? PALETTE[seriesIndex % PALETTE.length]}
                  />
                );
              }),
            )
          : series.map((entry, seriesIndex) => {
              const points = rows.map((row, index) => `${x(index)},${y(Number(row[entry.key] ?? 0))}`).join(" ");
              const color = entry.color ?? PALETTE[seriesIndex % PALETTE.length];
              return (
                <g key={entry.key}>
                  {type === "area" && <polygon points={`${PAD.left},${baseline} ${points} ${WIDTH - PAD.right},${baseline}`} fill={color} opacity={0.15} />}
                  <polyline points={points} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                  {rows.map((row, index) => (
                    <circle key={index} cx={x(index)} cy={y(Number(row[entry.key] ?? 0))} r={2.5} fill={color} />
                  ))}
                </g>
              );
            })}
        {rows.map((row, index) => {
          const label = row[xKey];
          if (label === undefined) return null;
          const skip = rows.length > 8 && index % Math.ceil(rows.length / 8) !== 0;
          if (skip) return null;
          return (
            <text key={index} x={x(index)} y={height - 8} textAnchor="middle" className="fill-muted-foreground text-[10px]">
              {String(label)}
            </text>
          );
        })}
      </svg>
      {showLegend && (
        <figcaption className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {series.map((entry, index) => (
            <span key={entry.key} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2 rounded-full" style={{ background: entry.color ?? PALETTE[index % PALETTE.length] }} />
              {entry.label ?? entry.key}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  );
}
