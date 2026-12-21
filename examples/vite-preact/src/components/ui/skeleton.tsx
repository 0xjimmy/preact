import type { JSX } from "preact";
import { cn } from "../../lib/utils";

export function Skeleton({ className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div data-slot="skeleton" className={cn("animate-pulse rounded-md bg-accent", className)} {...props} />;
}

export function Spinner({ className, ...props }: JSX.IntrinsicElements["svg"]) {
  return (
    <svg
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={cn("size-4 animate-spin", className)}
      {...props}
    >
      <path d="M21 12a9 9 0 1 1-6.2-8.6" strokeLinecap="round" />
    </svg>
  );
}

export function AspectRatio({
  ratio = 1,
  className,
  style,
  ...props
}: JSX.IntrinsicElements["div"] & { ratio?: number }) {
  return (
    <div
      data-slot="aspect-ratio"
      style={{ aspectRatio: String(ratio), ...(typeof style === "object" && style !== null ? style : {}) }}
      className={cn("relative w-full", className)}
      {...props}
    />
  );
}

export function Kbd({ className, ...props }: JSX.IntrinsicElements["kbd"]) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-sm bg-muted px-1 font-sans text-xs font-medium text-foreground/80 select-none [&_svg:not([class*='size-'])]:size-3",
        className,
      )}
      {...props}
    />
  );
}
