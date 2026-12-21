import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import type { Reactive } from "../../lib/reactive";
import { Button, type ButtonProps } from "./button";

export type AttachmentState = "idle" | "uploading" | "processing" | "error" | "done";
export type AttachmentSize = "default" | "sm" | "xs";
export type AttachmentOrientation = "horizontal" | "vertical";

export type AttachmentProps = JSX.IntrinsicElements["div"] & {
  state?: Reactive<AttachmentState>;
  size?: AttachmentSize;
  orientation?: AttachmentOrientation;
};

const sizes: Record<AttachmentSize, string> = {
  default: "gap-2 rounded-2xl p-2 text-sm",
  sm: "gap-2.5 rounded-2xl p-1.5 text-xs",
  xs: "gap-1.5 rounded-xl p-1 text-xs",
};

export function Attachment({
  class: classAttribute, className, state = "done", size = "default", orientation = "horizontal", ...props
}: AttachmentProps) {
  return (
    <div
      {...props}
      data-slot="attachment"
      data-state={state}
      data-size={size}
      data-orientation={orientation}
      class={cn(
        "group/attachment relative flex w-fit max-w-full shrink-0 border bg-card text-card-foreground transition-colors has-[>[data-slot=attachment-trigger]]:hover:bg-muted/50 focus-within:ring-1 focus-within:ring-ring/30 data-[state=error]:border-destructive/30 data-[state=idle]:border-dashed",
        orientation === "vertical" ? "w-24 flex-col has-[>[data-slot=attachment-content]]:w-30" : "min-w-40 items-center",
        sizes[size], classAttribute, className,
      )}
    />
  );
}

export function AttachmentMedia({
  class: classAttribute, className, variant = "icon", ...props
}: JSX.IntrinsicElements["div"] & { variant?: "icon" | "image" }) {
  return (
    <div
      {...props}
      data-slot="attachment-media"
      data-variant={variant}
      class={cn(
        "flex aspect-square w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-foreground group-data-[size=sm]/attachment:w-8 group-data-[size=xs]/attachment:w-7 group-data-[orientation=vertical]/attachment:w-full group-data-[orientation=vertical]/attachment:[&_svg]:size-6 group-data-[state=error]/attachment:bg-destructive/10 group-data-[state=error]/attachment:text-destructive [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        variant === "image" && "opacity-60 group-data-[state=done]/attachment:opacity-100 group-data-[state=idle]/attachment:opacity-100 *:[img]:aspect-square *:[img]:w-full *:[img]:object-cover",
        classAttribute, className,
      )}
    />
  );
}

export function AttachmentContent({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div {...props} data-slot="attachment-content" class={cn("min-w-0 flex-1 leading-tight group-data-[orientation=vertical]/attachment:px-1", classAttribute, className)} />;
}

export function AttachmentTitle({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["span"]) {
  return <span {...props} data-slot="attachment-title" class={cn("block truncate font-medium group-data-[state=processing]/attachment:shimmer group-data-[state=uploading]/attachment:shimmer", classAttribute, className)} />;
}

export function AttachmentDescription({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["span"]) {
  return <span {...props} data-slot="attachment-description" class={cn("mt-0.5 block truncate text-xs text-muted-foreground group-data-[state=error]/attachment:text-destructive", classAttribute, className)} />;
}

export function AttachmentActions({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div {...props} data-slot="attachment-actions" class={cn("relative z-20 flex shrink-0 items-center group-data-[orientation=vertical]/attachment:absolute group-data-[orientation=vertical]/attachment:end-3 group-data-[orientation=vertical]/attachment:top-3", classAttribute, className)} />;
}

export function AttachmentAction({ size = "icon-xs", variant = "ghost", ...props }: ButtonProps) {
  return <Button type="button" {...props} data-slot="attachment-action" size={size} variant={variant} />;
}

export type AttachmentTriggerProps =
  | (JSX.IntrinsicElements["button"] & { as?: "button" })
  | (JSX.IntrinsicElements["a"] & { as: "a"; href: string });

export function AttachmentTrigger({ class: classAttribute, className, ...props }: AttachmentTriggerProps) {
  const attributes = {
    "data-slot": "attachment-trigger",
    class: cn("absolute inset-0 z-10 rounded-[inherit] focus-visible:outline-2 focus-visible:outline-ring", classAttribute, className),
  };

  if (props.as === "a") {
    const { as: _, ...anchor } = props;
    return <a {...anchor} {...attributes} />;
  }

  const { as: _, ...button } = props;
  return <button type="button" {...button} {...attributes} />;
}

export function AttachmentGroup({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return (
    <div
      role="group"
      {...props}
      data-slot="attachment-group"
      class={["flex min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-px-1 py-1 scroll-fade-x scrollbar-none [&>[data-slot=attachment]]:snap-start", classAttribute, className].filter(Boolean).join(" ")}
    />
  );
}
