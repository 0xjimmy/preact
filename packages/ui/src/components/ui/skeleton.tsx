import type { JSX } from "preact";
import { cn } from "../../lib/utils";

export function Skeleton({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div data-slot="skeleton" className={cn("animate-pulse rounded-md bg-accent", classAttribute, className)} {...props} />;
}

export { AspectRatio } from "./aspect-ratio";
export { Kbd, KbdGroup } from "./kbd";
export { Spinner } from "./spinner";
