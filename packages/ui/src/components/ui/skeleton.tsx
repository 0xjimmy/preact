import type { JSX } from "preact";
import { cn } from "../../lib/utils";

export function Skeleton({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div data-slot="skeleton" className={cn("motion-safe:animate-pulse rounded-md bg-accent", classAttribute, className)} {...props} />;
}
