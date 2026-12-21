import type { JSX } from "preact";
import { cn } from "../../lib/utils";

export function AspectRatio({
  ratio = 1,
  class: classAttribute,
  className,
  style,
  ...props
}: JSX.IntrinsicElements["div"] & { ratio?: number }) {
  return (
    <div
      data-slot="aspect-ratio"
      style={typeof style === "string" ? `aspect-ratio:${ratio};${style}` : { aspectRatio: String(ratio), ...style }}
      className={cn("relative w-full", classAttribute, className)}
      {...props}
    />
  );
}
