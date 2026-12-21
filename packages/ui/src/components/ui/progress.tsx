import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { read, type Reactive } from "../../lib/reactive";

export type ProgressProps = Omit<JSX.IntrinsicElements["div"], "children" | "class" | "className"> & {
  class?: string;
  className?: string;
  value?: Reactive<number | null | undefined>;
  max?: number;
  indicatorClassName?: string;
};

export function Progress({ class: classAttribute, className, value = 0, max = 100, indicatorClassName, "aria-label": ariaLabel = "Progress", ...props }: ProgressProps) {
  const current = read(value) ?? 0;
  const percent = max <= 0 ? 0 : Math.min(100, Math.max(0, (current / max) * 100));
  return (
    <div
      data-slot="progress"
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={current}
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-primary/20", classAttribute, className)}
      {...props}
    >
      <div data-slot="progress-indicator" className={cn("h-full w-full flex-1 bg-primary transition-transform", indicatorClassName)} style={{ transform: `translateX(-${100 - percent}%)` }} />
    </div>
  );
}
