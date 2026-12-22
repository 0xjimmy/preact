import type { JSX } from "preact";
import { cn } from "../../lib/utils";

export type BubbleVariant = "default" | "secondary" | "muted" | "tinted" | "outline" | "ghost" | "destructive";
export type BubbleAlignment = "start" | "end";

const variants: Record<BubbleVariant, string> = {
  default: "[&>[data-slot=bubble-content]]:bg-primary [&>[data-slot=bubble-content]]:text-primary-foreground [&>[data-slot=bubble-content]:is(a,button):hover]:bg-primary/80",
  secondary: "[&>[data-slot=bubble-content]]:bg-secondary [&>[data-slot=bubble-content]]:text-secondary-foreground [&>[data-slot=bubble-content]:is(a,button):hover]:bg-secondary/80",
  muted: "[&>[data-slot=bubble-content]]:bg-muted [&>[data-slot=bubble-content]:is(a,button):hover]:bg-accent",
  tinted: "[&>[data-slot=bubble-content]]:bg-[color-mix(in_oklch,var(--primary)_15%,var(--background))] [&>[data-slot=bubble-content]]:text-foreground [&>[data-slot=bubble-content]:is(a,button):hover]:bg-[color-mix(in_oklch,var(--primary)_25%,var(--background))]",
  outline: "[&>[data-slot=bubble-content]]:border-border [&>[data-slot=bubble-content]]:bg-background [&>[data-slot=bubble-content]:is(a,button):hover]:bg-muted",
  ghost: "[&>[data-slot=bubble-content]]:rounded-none [&>[data-slot=bubble-content]]:border-0 [&>[data-slot=bubble-content]]:p-0 [&>[data-slot=bubble-content]:is(a,button):hover]:bg-muted",
  destructive: "[&>[data-slot=bubble-content]]:bg-destructive/10 [&>[data-slot=bubble-content]]:text-[color-mix(in_oklch,var(--destructive),var(--foreground)_20%)] [&>[data-slot=bubble-content]:is(a,button):hover]:bg-destructive/20",
};

export function BubbleGroup({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div {...props} data-slot="bubble-group" class={cn("flex w-full min-w-0 flex-col gap-2", classAttribute, className)} />;
}

export type BubbleProps = JSX.IntrinsicElements["div"] & {
  variant?: BubbleVariant;
  align?: BubbleAlignment;
};

export function Bubble({ class: classAttribute, className, variant = "default", align = "start", ...props }: BubbleProps) {
  return (
    <div
      {...props}
      data-slot="bubble"
      data-variant={variant}
      data-align={align}
      class={cn(
        "group/bubble relative flex w-fit min-w-0 flex-col gap-1 data-[align=end]:self-end group-data-[align=end]/message:self-end",
        "has-[>[data-slot=bubble-reactions][data-side=bottom]]:mb-5 has-[>[data-slot=bubble-reactions][data-side=top]]:mt-5",
        variant === "ghost" ? "max-w-full" : "max-w-[80%]",
        variants[variant], classAttribute, className,
      )}
    />
  );
}

export type BubbleContentProps =
  | (JSX.IntrinsicElements["div"] & { as?: "div" })
  | (JSX.IntrinsicElements["a"] & { as: "a"; href: string })
  | (JSX.IntrinsicElements["button"] & { as: "button" });

export function BubbleContent({ class: classAttribute, className, ...props }: BubbleContentProps) {
  const attributes = {
    "data-slot": "bubble-content",
    class: cn(
      "w-fit max-w-full min-w-0 wrap-anywhere rounded-3xl border border-transparent px-3 py-2.5 text-start text-sm leading-relaxed group-data-[align=end]/bubble:self-end",
      props.as !== undefined && props.as !== "div" && "transition-colors focus-visible:outline-2 focus-visible:outline-ring",
      classAttribute, className,
    ),
  };

  if (props.as === "a") {
    const { as: _, ...anchor } = props;
    return <a {...anchor} {...attributes} />;
  }

  if (props.as === "button") {
    const { as: _, ...button } = props;
    return <button type="button" {...button} {...attributes} />;
  }

  const { as: _, ...div } = props;
  return <div {...div} {...attributes} />;
}

export type BubbleReactionsProps = JSX.IntrinsicElements["div"] & {
  side?: "top" | "bottom";
  align?: BubbleAlignment;
};

export function BubbleReactions({ class: classAttribute, className, side = "bottom", align = "end", ...props }: BubbleReactionsProps) {
  return (
    <div
      {...props}
      data-slot="bubble-reactions"
      data-align={align}
      data-side={side}
      class={cn(
        "absolute z-10 flex w-fit shrink-0 items-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-sm ring-3 ring-card has-[button]:p-0",
        side === "top" ? "top-0 -translate-y-3/4" : "bottom-0 translate-y-3/4",
        align === "start" ? "start-3" : "end-3",
        classAttribute, className,
      )}
    />
  );
}
