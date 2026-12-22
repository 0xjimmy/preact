import type { JSX } from "preact";
import { cn } from "../../lib/utils";

export function Label({ class: classProp, className, ...props }: JSX.IntrinsicElements["label"]) {
  return <label data-slot="label" className={cn("flex items-center gap-2 text-sm font-medium leading-none select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50", classProp, className)} {...props} />;
}
