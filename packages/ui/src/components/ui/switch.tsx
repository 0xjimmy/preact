import type { JSX } from "preact";
import type { ReadonlySignal } from "@preact/signals";
import { isWritableSignal } from "../../lib/writable-signal";
import { cn } from "../../lib/utils";

export type SwitchProps = Omit<Extract<JSX.IntrinsicElements["input"], { type: "checkbox" }>, "type" | "checked" | "size"> & {
  checked?: boolean | ReadonlySignal<boolean>;
  onCheckedChange?: (checked: boolean) => void;
  size?: "default" | "sm";
};

export function Switch({ class: classProp, className, size = "default", checked, onCheckedChange, onChange, ...props }: SwitchProps) {
  return (
    <input
      type="checkbox"
      role="switch"
      data-slot="switch"
      data-size={size}
      checked={checked}
      aria-checked={checked}
      className={cn(
        "peer inline-flex shrink-0 cursor-pointer appearance-none items-center rounded-full border border-transparent bg-input outline-none motion-safe:transition-colors checked:bg-primary focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:not-checked:bg-input/80",
        "before:pointer-events-none before:block before:rounded-full before:bg-background motion-safe:before:transition-transform checked:before:translate-x-[calc(100%-2px)] rtl:checked:before:-translate-x-[calc(100%-2px)] dark:before:bg-foreground dark:checked:before:bg-primary-foreground",
        size === "sm" ? "h-3.5 w-6 before:size-3" : "h-[1.15rem] w-8 before:size-4",
        classProp,
        className,
      )}
      onChange={
        checked === undefined && !onCheckedChange
          ? onChange
          : (event) => {
              const next = event.currentTarget.checked;
              if (isWritableSignal(checked)) checked.value = next;
              onCheckedChange?.(next);
              onChange?.(event);
              if (checked !== undefined) event.currentTarget.checked = checked.valueOf();
            }
      }
      {...props}
    />
  );
}
