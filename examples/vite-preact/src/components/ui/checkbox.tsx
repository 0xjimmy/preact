import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";
import { Check } from "../../lib/icons";

export type CheckboxProps = Omit<JSX.IntrinsicElements["input"], "type" | "checked" | "onChange"> & {
  checked?: Reactive<boolean>;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

export function Checkbox({ className, checked, defaultChecked = false, onCheckedChange, ...props }: CheckboxProps) {
  const [isChecked, setChecked] = useControllable(checked, defaultChecked);
  return (
    <span data-slot="checkbox" className="relative inline-flex">
      <input
        type="checkbox"
        checked={isChecked}
        className={cn(
          "peer size-4 shrink-0 appearance-none rounded-[4px] border border-input shadow-xs transition-[color,box-shadow] outline-none checked:border-primary checked:bg-primary focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:ring-destructive/40",
          className,
        )}
        onChange={(event) => {
          setChecked(event.currentTarget.checked);
          onCheckedChange?.(event.currentTarget.checked);
        }}
        {...props}
      />
      <Check className="pointer-events-none absolute left-0 top-0 size-4 text-primary-foreground opacity-0 peer-checked:opacity-100" />
    </span>
  );
}
