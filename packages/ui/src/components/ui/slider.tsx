import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { computed, useSignal, type ReadonlySignal } from "@preact/signals";
import { useMemo } from "preact/hooks";
import { isWritableSignal } from "../../lib/writable-signal";

export type SliderProps = Omit<JSX.IntrinsicElements["input"], "type" | "value" | "onChange"> & {
  value?: number | ReadonlySignal<number>;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
};

export function Slider({
  class: classProp,
  className,
  value,
  defaultValue = 0,
  onValueChange,
  onInput,
  ...props
}: SliderProps) {
  return (
    <input
      type="range"
      {...props}
      data-slot="slider"
      defaultValue={value === undefined ? defaultValue : undefined}
      value={value}
      className={cn(
        "h-1.5 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-background [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-background [&::-moz-range-thumb]:shadow-sm",
        classProp,
        className,
      )}
      onInput={
        value === undefined && !onValueChange
          ? onInput
          : (event) => {
              const input = event.currentTarget;
              const next = input.valueAsNumber;
              if (isWritableSignal(value)) value.value = next;
              onValueChange?.(next);
              onInput?.(event);
              if (value !== undefined && next !== value.valueOf()) input.valueAsNumber = value.valueOf();
            }
      }
    />
  );
}

export type SliderRangeValue = readonly [number, number];

export type RangeSliderProps = Omit<JSX.IntrinsicElements["div"], "onChange"> & {
  min?: number;
  max?: number;
  step?: number;
  value?: SliderRangeValue | ReadonlySignal<SliderRangeValue>;
  defaultValue?: SliderRangeValue;
  onValueChange?: (value: SliderRangeValue) => void;
  lowerLabel?: string;
  upperLabel?: string;
  lowerName?: string;
  upperName?: string;
  disabled?: boolean;
};

export function RangeSlider({
  class: classes,
  className,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue = [min, max],
  onValueChange,
  lowerLabel = "Minimum",
  upperLabel = "Maximum",
  lowerName,
  upperName,
  disabled = false,
  onPointerDown,
  ...props
}: RangeSliderProps) {
  const internal = useSignal(defaultValue);
  const range = value ?? internal;
  const { lower, upper, fill } = useMemo(() => {
    const source = "value" in range ? range : { value: range };
    const lower = computed(() => Math.max(min, Math.min(max, source.value[0])));
    const upper = computed(() => Math.max(lower.value, Math.min(max, source.value[1])));
    const percent = (n: number) => (max > min ? ((n - min) / (max - min)) * 100 : 0);
    const fill = computed(() => `inset-inline: ${percent(lower.value)}% ${100 - percent(upper.value)}%`);
    return { lower, upper, fill };
  }, [range, min, max]);

  function set(which: "lower" | "upper", number: number) {
    const low = lower.peek(),
      high = upper.peek();
    const next: SliderRangeValue =
      which === "lower" ? [Math.max(min, Math.min(high, number)), high] : [low, Math.max(low, Math.min(max, number))];
    if (isWritableSignal(range)) range.value = next;
    onValueChange?.(next);
  }
  const thumb =
    "absolute inset-x-0 top-1/2 -translate-y-1/2 bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto";
  return (
    <div
      {...props}
      data-slot="range-slider"
      role="group"
      aria-label={props["aria-label"] ?? "Range"}
      aria-disabled={disabled || undefined}
      class={cn(
        "relative flex h-7 w-full cursor-pointer items-center",
        disabled && "cursor-not-allowed opacity-50",
        classes,
        className,
      )}
      onPointerDown={(event) => {
        if (typeof onPointerDown === "function") onPointerDown(event);
        if (disabled || event.defaultPrevented || event.button !== 0 || event.target instanceof HTMLInputElement)
          return;
        const root = event.currentTarget;
        const rect = root.getBoundingClientRect();
        if (!rect.width) return;
        const fraction =
          getComputedStyle(root).direction === "rtl"
            ? (rect.right - event.clientX) / rect.width
            : (event.clientX - rect.left) / rect.width;
        const increment = step > 0 ? step : 1;
        const next = min + Math.round((fraction * (max - min)) / increment) * increment;
        const which = Math.abs(next - lower.peek()) < Math.abs(upper.peek() - next) ? "lower" : "upper";
        set(which, next);
        root.querySelector<HTMLInputElement>(`[data-thumb="${which}"]`)?.focus();
      }}
    >
      <div
        aria-hidden="true"
        class="pointer-events-none relative mx-2 h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
      >
        <span class="absolute inset-y-0 rounded-full bg-primary" style={fill} />
      </div>
      <Slider
        data-thumb="lower"
        class={thumb}
        name={lowerName}
        aria-label={lowerLabel}
        aria-valuemax={upper}
        min={min}
        max={max}
        step={step}
        value={lower}
        disabled={disabled}
        onValueChange={(next) => set("lower", next)}
      />
      <Slider
        data-thumb="upper"
        class={thumb}
        name={upperName}
        aria-label={upperLabel}
        aria-valuemin={lower}
        min={min}
        max={max}
        step={step}
        value={upper}
        disabled={disabled}
        onValueChange={(next) => set("upper", next)}
      />
    </div>
  );
}
