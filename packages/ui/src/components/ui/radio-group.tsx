import { createContext } from "preact";
import { type JSX } from "preact";
import { useContext, useId } from "preact/hooks";
import { cn } from "../../lib/utils";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";
import { ChoiceInput } from "../../lib/choice-input";

type RadioGroupContextValue = {
  value: string;
  setValue: (value: string) => void;
  name: string;
};

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export type RadioGroupProps = Omit<JSX.IntrinsicElements["div"], "onChange"> & {
  value?: Reactive<string>;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
};

export function RadioGroup({ class: classProp, className, value, defaultValue = "", onValueChange, name, ...props }: RadioGroupProps) {
  const groupId = useId();
  const [current, setCurrent] = useControllable(value, defaultValue);
  return (
    <RadioGroupContext.Provider
      value={{
        value: current,
        setValue: (next) => {
          setCurrent(next);
          onValueChange?.(next);
        },
        name: name ?? groupId,
      }}
    >
      <div role="radiogroup" data-slot="radio-group" className={cn("grid gap-2", classProp, className)} {...props} />
    </RadioGroupContext.Provider>
  );
}

export type RadioGroupItemProps = Omit<JSX.IntrinsicElements["input"], "type" | "checked" | "onChange" | "name" | "value"> & {
  value: string;
  id?: string;
};

export function RadioGroupItem({ class: classProp, className, value, id, ...props }: RadioGroupItemProps) {
  const context = useContext(RadioGroupContext);
  if (context === null) throw new Error("RadioGroupItem must be used inside RadioGroup");
  const inputId = id ?? `${context.name}-${value}`;
  return <ChoiceInput {...props} type="radio" id={inputId} name={context.name} value={value}
    checked={context.value === value} onChange={() => context.setValue(value)}
    class={classProp} className={className} />;
}
