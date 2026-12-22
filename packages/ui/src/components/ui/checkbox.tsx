import type { ReadonlySignal } from "@preact/signals";
import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { isWritableSignal } from "../../lib/writable-signal";

export type CheckboxProps = Omit<Extract<JSX.IntrinsicElements["input"], { type: "checkbox" }>, "type" | "checked"> & {
  checked?: boolean | ReadonlySignal<boolean>;
  onCheckedChange?: (checked: boolean) => void;
};

export function Checkbox({ class: classes, className, checked, onCheckedChange, onChange, ...props }: CheckboxProps) {
  return (
    <input
      {...props}
      type="checkbox"
      data-slot="checkbox"
      class={cn("peer", classes, className)}
      checked={checked}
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
    />
  );
}
