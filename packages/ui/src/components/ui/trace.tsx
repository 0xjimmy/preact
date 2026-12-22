import type { ComponentChildren, JSX } from "preact";
import { ChevronRight } from "../../lib/icons";
import { read, type Reactive } from "../../lib/reactive";
import { cn } from "../../lib/utils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger, type CollapsibleProps } from "./collapsible";

type TraceSpanProps = JSX.IntrinsicElements["span"];
export type TraceStatus = "pending" | "running" | "error";

export function Trace({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div {...props} data-slot="trace" class={cn(
    "flex w-full min-w-0 flex-col gap-2",
    "[&>*:has(>[data-slot=trace-line])]:flex [&>*:has(>[data-slot=trace-line])]:w-fit [&>*:has(>[data-slot=trace-line])]:max-w-full [&>*:has(>[data-slot=trace-line])]:items-center",
    classAttribute, className,
  )} />;
}

export type TraceLineProps = TraceSpanProps & { status?: Reactive<TraceStatus | undefined> };

export function TraceLine({ class: classAttribute, className, status, ...props }: TraceLineProps) {
  return <span {...props} data-slot="trace-line" data-status={read(status)} class={cn(
    "group/trace-line flex w-fit min-w-0 max-w-full items-center gap-1.5 text-sm text-muted-foreground transition-colors motion-reduce:transition-none",
    "in-[a:hover,button:hover,summary:hover]:text-foreground data-[status=error]:text-destructive",
    classAttribute, className,
  )} />;
}

export function TraceIcon({ class: classAttribute, className, ...props }: TraceSpanProps) {
  return <span aria-hidden="true" {...props} data-slot="trace-icon" class={cn(
    "inline-flex shrink-0 items-center justify-center group-data-[status=pending]/trace-line:opacity-60 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4", classAttribute, className,
  )} />;
}

export function TraceTitle({ class: classAttribute, className, ...props }: TraceSpanProps) {
  return <span {...props} data-slot="trace-title" class={cn(
    "min-w-0 truncate group-data-[status=running]/trace-line:shimmer", classAttribute, className,
  )} />;
}

export function TraceDescription({ class: classAttribute, className, ...props }: TraceSpanProps) {
  return <span {...props} data-slot="trace-description" class={cn(
    "shrink-0 text-xs text-muted-foreground tabular-nums", classAttribute, className,
  )} />;
}

export function TraceCollapsible({ class: classAttribute, className, ...props }: CollapsibleProps) {
  return <Collapsible {...props} data-slot="trace-collapsible" className={cn("group/trace-collapsible w-full min-w-0", classAttribute, className)} />;
}

export function TraceCollapsibleTrigger({ class: classAttribute, className, children, ...props }: Omit<JSX.IntrinsicElements["summary"], "children"> & { children?: ComponentChildren }) {
  return (
    <CollapsibleTrigger {...props} data-slot="trace-collapsible-trigger" className={cn(
      "flex w-fit min-w-0 max-w-full items-center gap-1 text-start text-muted-foreground outline-ring focus-visible:outline-2 focus-visible:outline-offset-2",
      classAttribute, className,
    )}>
      {children}
      <TraceIcon class="transition-transform group-open/trace-collapsible:rotate-90 motion-reduce:transition-none"><ChevronRight class="size-3" /></TraceIcon>
    </CollapsibleTrigger>
  );
}

export function TraceCollapsibleContent({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return <CollapsibleContent {...props} data-slot="trace-collapsible-content" className={cn(
    "mt-2 min-w-0 border-s ps-3 text-sm break-words text-muted-foreground", classAttribute, className,
  )} />;
}
