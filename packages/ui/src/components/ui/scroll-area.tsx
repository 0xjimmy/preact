import type { JSX } from "preact";
import { cn } from "../../lib/utils";

type Direction = "vertical" | "horizontal" | "both";

export type ScrollAreaProps = JSX.IntrinsicElements["div"] & { orientation?: Direction };

export function ScrollArea({ class: classAttribute, className, orientation = "vertical", tabIndex = 0, ...props }: ScrollAreaProps) {
  return (
    <div role={props["aria-label"] || props["aria-labelledby"] ? "region" : undefined} {...props} tabIndex={tabIndex} data-slot="scroll-area" data-orientation={orientation}
      class={cn(
        "min-w-0 rounded-lg overscroll-contain outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin]",
        orientation === "vertical" && "overflow-x-hidden overflow-y-auto has-[>[data-orientation=horizontal]]:overflow-x-auto",
        orientation === "horizontal" && "overflow-x-auto overflow-y-hidden",
        orientation === "both" && "overflow-auto",
        classAttribute, className,
      )}
    />
  );
}

export type ScrollBarProps = { orientation?: Exclude<Direction, "both"> };

/** Opt into horizontal scrolling while retaining the native scrollbar. */
export function ScrollBar({ orientation = "vertical" }: ScrollBarProps) {
  return <span hidden aria-hidden="true" data-slot="scroll-area-scrollbar" data-orientation={orientation} />;
}
