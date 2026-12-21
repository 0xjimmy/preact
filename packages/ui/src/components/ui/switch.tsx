import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";

export type SwitchProps = Omit<JSX.IntrinsicElements["input"], "type" | "checked" | "onChange" | "size"> & {
  checked?: Reactive<boolean>;
  defaultChecked?: boolean;
  size?: "default" | "sm";
  onCheckedChange?: (checked: boolean) => void;
};

export function Switch({ class: classProp, className, checked, defaultChecked = false, size = "default", onCheckedChange, ...props }: SwitchProps) {
  const [isChecked, setChecked] = useControllable(checked, defaultChecked);
  return (
    <input
      type="checkbox"
      role="switch"
      data-slot="switch"
      data-size={size}
      checked={isChecked}
      aria-checked={isChecked}
      className={cn(
        "peer inline-flex shrink-0 cursor-pointer appearance-none items-center rounded-full border border-transparent bg-input outline-none motion-safe:transition-colors checked:bg-primary focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:not-checked:bg-input/80",
        "before:pointer-events-none before:block before:rounded-full before:bg-background motion-safe:before:transition-transform checked:before:translate-x-[calc(100%-2px)] rtl:checked:before:-translate-x-[calc(100%-2px)] dark:before:bg-foreground dark:checked:before:bg-primary-foreground",
        size === "sm" ? "h-3.5 w-6 before:size-3" : "h-[1.15rem] w-8 before:size-4",
        classProp, className,
      )}
      onChange={(event) => {
        setChecked(event.currentTarget.checked);
        onCheckedChange?.(event.currentTarget.checked);
      }}
      {...props}
    />
  );
}
