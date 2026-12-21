import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";

export type SwitchProps = Omit<JSX.IntrinsicElements["input"], "type" | "checked" | "onChange"> & {
  checked?: Reactive<boolean>;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

export function Switch({ className, checked, defaultChecked = false, onCheckedChange, ...props }: SwitchProps) {
  const [isChecked, setChecked] = useControllable(checked, defaultChecked);
  return (
    <input
      type="checkbox"
      role="switch"
      data-slot="switch"
      checked={isChecked}
      aria-checked={isChecked}
      className={cn(
        "peer inline-flex h-[1.15rem] w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full border border-transparent shadow-xs transition-all outline-none checked:bg-primary focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:checked:bg-primary dark:bg-input",
        "before:pointer-events-none before:block before:size-4 before:translate-x-0 before:rounded-full before:bg-background before:shadow-sm before:transition-transform checked:before:translate-x-[calc(100%-2px)] dark:before:bg-foreground",
        className,
      )}
      onChange={(event) => {
        setChecked(event.currentTarget.checked);
        onCheckedChange?.(event.currentTarget.checked);
      }}
      {...props}
    />
  );
}
