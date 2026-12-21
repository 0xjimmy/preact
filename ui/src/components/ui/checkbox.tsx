import type { JSX } from "preact";
import { ChoiceInput } from "../../lib/choice-input";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";

export type CheckboxProps = Omit<JSX.IntrinsicElements["input"], "type" | "checked" | "onChange"> & {
  checked?: Reactive<boolean>;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

export function Checkbox({ class: classProp, className, checked, defaultChecked = false, onCheckedChange, ...props }: CheckboxProps) {
  const [isChecked, setChecked] = useControllable(checked, defaultChecked);
  return (
    <ChoiceInput {...props} type="checkbox" checked={isChecked} class={classProp} className={className}
      onChange={(event) => {
        const next = event.currentTarget.checked;
        setChecked(next);
        onCheckedChange?.(next);
      }} />
  );
}
