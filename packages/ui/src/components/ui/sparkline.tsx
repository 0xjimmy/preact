import type { JSX } from "preact";
import { lineSegments } from "../../lib/line-segments";
import { read, type Reactive } from "../../lib/reactive";
import { cn } from "../../lib/utils";

export type SparklineProps = Omit<JSX.IntrinsicElements["svg"], "values" | "class" | "className"> & {
  values: Reactive<readonly (number | null)[]>;
  "aria-label": string;
  class?: string;
  className?: string;
};

export function Sparkline({ values, class: classes, className, ...props }: SparklineProps) {
  const samples = read(values);
  const numbers = samples.filter((value): value is number => Number.isFinite(value));
  const min = Math.min(...numbers);
  const max = Math.max(...numbers);
  const runs = lineSegments(
    samples,
    (index) => (samples.length === 1 ? 50 : 2 + (96 * index) / (samples.length - 1)),
    (value) => (max === min ? 12 : 22 - (20 * (value - min)) / (max - min)),
  );
  return (
    <svg data-slot="sparkline" role="img" viewBox="0 0 100 24" preserveAspectRatio="none" class={cn("h-6 w-24 max-w-full rtl:-scale-x-100", classes, className)} {...props}>
      {runs.map((run, index) =>
        run.length === 1 ? (
          <circle key={index} cx={run[0]!.x} cy={run[0]!.y} r="1.75" fill="currentColor" />
        ) : (
          <polyline
            key={index}
            points={run.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ),
      )}
    </svg>
  );
}
