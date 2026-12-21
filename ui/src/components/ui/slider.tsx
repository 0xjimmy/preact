import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";

export type SliderProps = Omit<JSX.IntrinsicElements["input"], "type" | "value" | "onChange"> & {
  value?: Reactive<number>;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
};

export function Slider({ class: classProp, className, value, defaultValue = 0, onValueChange, ...props }: SliderProps) {
  const [current, setCurrent] = useControllable(value, defaultValue);
  return (
    <input
      type="range"
      data-slot="slider"
      value={current}
      className={cn(
        "h-1.5 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-background [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-background [&::-moz-range-thumb]:shadow-sm",
        classProp, className,
      )}
      onInput={(event) => {
        const next = event.currentTarget.valueAsNumber;
        setCurrent(next);
        onValueChange?.(next);
      }}
      {...props}
    />
  );
}

export type SliderRangeValue = readonly [number, number];

export type RangeSliderProps = Omit<JSX.IntrinsicElements["div"], "onChange"> & {
  min?: number;
  max?: number;
  step?: number;
  value?: Reactive<SliderRangeValue>;
  defaultValue?: SliderRangeValue;
  onValueChange?: (value: SliderRangeValue) => void;
  lowerLabel?: string;
  upperLabel?: string;
  lowerName?: string;
  upperName?: string;
  disabled?: boolean;
};

export function RangeSlider({ class: classes, className, min = 0, max = 100, step = 1, value,
  defaultValue = [min, max], onValueChange, lowerLabel = "Minimum", upperLabel = "Maximum", lowerName, upperName,
  disabled = false, onPointerDown, ...props }: RangeSliderProps) {
  const [current, setValue] = useControllable(value, defaultValue);
  const bounds = Math.max(1, max - min);
  const lower = Math.max(min, Math.min(max, current[0]));
  const upper = Math.max(lower, Math.min(max, current[1]));
  const percent = (number: number) => ((number - min) / bounds) * 100;
  function set(which: "lower" | "upper", number: number) {
    const next: SliderRangeValue = which === "lower" ? [Math.max(min, Math.min(upper, number)), upper] : [lower, Math.max(lower, Math.min(max, number))];
    setValue(next);
    onValueChange?.(next);
  }
  const thumb = "absolute inset-x-0 top-1/2 -translate-y-1/2 bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto";
  return (
    <div {...props} data-slot="range-slider" role="group" aria-label={props["aria-label"] ?? "Range"}
      aria-disabled={disabled || undefined}
      class={cn("relative flex h-7 w-full cursor-pointer items-center", disabled && "cursor-not-allowed opacity-50", classes, className)}
      onPointerDown={(event) => {
        if (typeof onPointerDown === "function") onPointerDown(event);
        if (disabled || event.defaultPrevented || event.button !== 0 || event.target instanceof HTMLInputElement) return;
        const root = event.currentTarget;
        const rect = root.getBoundingClientRect();
        if (!rect.width) return;
        const fraction = getComputedStyle(root).direction === "rtl" ? (rect.right - event.clientX) / rect.width : (event.clientX - rect.left) / rect.width;
        const increment = step > 0 ? step : 1;
        const next = min + Math.round((fraction * (max - min)) / increment) * increment;
        const which = Math.abs(next - lower) < Math.abs(upper - next) ? "lower" : "upper";
        set(which, next);
        root.querySelector<HTMLInputElement>(`[data-thumb="${which}"]`)?.focus();
      }}>
      <div aria-hidden="true" class="pointer-events-none relative mx-2 h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <span class="absolute inset-y-0 rounded-full bg-primary" style={{ insetInlineStart: `${percent(lower)}%`, insetInlineEnd: `${100 - percent(upper)}%` }} />
      </div>
      <Slider data-thumb="lower" class={thumb} name={lowerName} aria-label={lowerLabel} aria-valuemax={upper} min={min} max={max} step={step} value={lower} disabled={disabled}
        onValueChange={(next) => set("lower", next)} />
      <Slider data-thumb="upper" class={thumb} name={upperName} aria-label={upperLabel} aria-valuemin={lower} min={min} max={max} step={step} value={upper} disabled={disabled}
        onValueChange={(next) => set("upper", next)} />
    </div>
  );
}
