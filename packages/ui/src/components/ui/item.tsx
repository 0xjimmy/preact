import type { JSX } from "preact";
import { Slot } from "../../lib/slot";
import { cn } from "../../lib/utils";
import { variants, type VariantProps } from "../../lib/variants";
import { Separator } from "./separator";

type DivProps = JSX.IntrinsicElements["div"];

const itemVariants = variants(
  "group/item flex w-full flex-wrap items-center rounded-lg border text-sm outline-none motion-safe:transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [&:is(a,button)]:hover:bg-muted",
  {
    variants: {
      variant: { default: "border-transparent", outline: "border-border", muted: "border-transparent bg-muted/50" },
      size: { default: "gap-2.5 px-3 py-2.5", sm: "gap-2.5 px-3 py-2.5", xs: "gap-2 px-2.5 py-2" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export type ItemProps = DivProps & VariantProps<typeof itemVariants> & { asChild?: boolean };

export function Item({ class: classAttribute, className, asChild = false, variant = "default", size = "default", ...props }: ItemProps) {
  const Element = asChild ? Slot : "div";
  return <Element {...props} data-slot="item" data-variant={variant} data-size={size} className={cn(itemVariants({ variant, size }), classAttribute, className)} />;
}

export function ItemGroup({ class: classAttribute, className, ...props }: DivProps) {
  return <div {...props} data-slot="item-group" role="list" class={cn("flex w-full flex-col gap-4 has-data-[size=sm]:gap-2.5 has-data-[size=xs]:gap-2", classAttribute, className)} />;
}

export function ItemSeparator({ class: classAttribute, className, ...props }: Omit<Parameters<typeof Separator>[0], "orientation">) {
  return <Separator {...props} data-slot="item-separator" orientation="horizontal" className={cn("my-2", classAttribute, className)} />;
}

const mediaClasses = {
  default: "",
  icon: "[&_svg:not([class*='size-'])]:size-4",
  image: "size-10 overflow-hidden rounded-sm group-data-[size=sm]/item:size-8 group-data-[size=xs]/item:size-6 [&_img]:size-full [&_img]:object-cover",
};

export type ItemMediaProps = DivProps & { variant?: keyof typeof mediaClasses };

export function ItemMedia({ class: classAttribute, className, variant = "default", ...props }: ItemMediaProps) {
  return <div {...props} data-slot="item-media" data-variant={variant} class={cn("flex shrink-0 items-center justify-center gap-2 group-has-data-[slot=item-description]/item:translate-y-0.5 group-has-data-[slot=item-description]/item:self-start [&_svg]:pointer-events-none", mediaClasses[variant], classAttribute, className)} />;
}

export function ItemContent({ class: classAttribute, className, ...props }: DivProps) {
  return <div {...props} data-slot="item-content" class={cn("flex min-w-0 flex-1 flex-col gap-1 group-data-[size=xs]/item:gap-0 [&+[data-slot=item-content]]:flex-none", classAttribute, className)} />;
}

export function ItemTitle({ class: classAttribute, className, ...props }: DivProps) {
  return <div {...props} data-slot="item-title" class={cn("w-fit max-w-full truncate text-sm leading-5 font-medium", classAttribute, className)} />;
}

export function ItemDescription({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["p"]) {
  return <p {...props} data-slot="item-description" class={cn("line-clamp-2 text-start text-sm text-muted-foreground group-data-[size=xs]/item:text-xs [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary", classAttribute, className)} />;
}

export function ItemActions({ class: classAttribute, className, ...props }: DivProps) {
  return <div {...props} data-slot="item-actions" class={cn("flex items-center gap-2", classAttribute, className)} />;
}

export function ItemHeader({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["header"]) {
  return <header {...props} data-slot="item-header" class={cn("flex basis-full items-center justify-between gap-2", classAttribute, className)} />;
}

export function ItemFooter({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["footer"]) {
  return <footer {...props} data-slot="item-footer" class={cn("flex basis-full items-center justify-between gap-2", classAttribute, className)} />;
}
