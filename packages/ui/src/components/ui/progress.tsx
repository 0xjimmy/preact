import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { computed, type ReadonlySignal } from "@preact/signals";
import { useMemo } from "preact/hooks";

export type ProgressProps = Omit<JSX.IntrinsicElements["div"], "children" | "class" | "className"> & {
  class?: string;
  className?: string;
  value?: number | null | undefined | ReadonlySignal<number | null | undefined>;
  max?: number;
  indicatorClassName?: string;
};

export function Progress({ class: classAttribute, className, value = 0, max = 100, indicatorClassName, "aria-label": ariaLabel = "Progress", ...props }: ProgressProps) {
  const { current, style } = useMemo(() => {
    function fill(amount: number) {
      const percent = max <= 0 ? 0 : Math.min(100, Math.max(0, amount / max * 100));
      return `transform: translateX(-${100 - percent}%)`;
    }
    if (value == null || typeof value === "number") return { current: value ?? 0, style: fill(value ?? 0) };
    const current = computed(() => value.value ?? 0);
    return { current, style: computed(() => fill(current.value)) };
  }, [value, max]);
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
      <div data-slot="progress-indicator" className={cn("h-full w-full flex-1 bg-primary motion-safe:transition-transform", indicatorClassName)} style={style} />
    </div>
  );
}
