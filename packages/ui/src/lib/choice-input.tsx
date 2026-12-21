import type { JSX } from "preact";
import { Check } from "./icons";
import { cn } from "./utils";

type ChoiceInputProps = Omit<JSX.IntrinsicElements["input"], "type"> & { type: "checkbox" | "radio" };

export function ChoiceInput({ type, class: classAttribute, className, ...props }: ChoiceInputProps) {
  const radio = type === "radio";
  return (
    <span data-slot={type} class="relative inline-grid shrink-0 place-items-center align-middle">
      <input {...props} type={type} className={cn(
        "peer size-4 cursor-pointer appearance-none border border-input bg-background shadow-xs outline-none transition-[background-color,border-color,box-shadow] checked:border-primary checked:bg-primary focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive dark:bg-input/30 dark:checked:bg-primary",
        radio ? "rounded-full" : "rounded-[4px]",
        classAttribute, className,
      )} />
      {radio
        ? <span aria-hidden="true" class="pointer-events-none absolute size-1.5 rounded-full bg-primary-foreground opacity-0 peer-checked:opacity-100 peer-disabled:opacity-0 peer-checked:peer-disabled:opacity-50" />
        : <Check aria-hidden="true" class="pointer-events-none absolute size-3.5 text-primary-foreground opacity-0 peer-checked:opacity-100 peer-disabled:opacity-0 peer-checked:peer-disabled:opacity-50" />}
    </span>
  );
}
