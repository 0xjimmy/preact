import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { variants, type VariantProps } from "../../lib/variants";

export const markerVariants = variants(
  "group/marker flex min-h-4 w-full items-center gap-2 text-start text-sm text-muted-foreground [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "",
        border: "border-b border-border pb-2",
        separator: "before:me-1 before:h-px before:min-w-0 before:flex-1 before:bg-border after:ms-1 after:h-px after:min-w-0 after:flex-1 after:bg-border",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export type MarkerProps = VariantProps<typeof markerVariants> & (
  | (JSX.IntrinsicElements["div"] & { as?: "div" })
  | (JSX.IntrinsicElements["a"] & { as: "a"; href: string })
  | (JSX.IntrinsicElements["button"] & { as: "button" })
);

export function Marker({ class: classAttribute, className, variant, ...props }: MarkerProps) {
  const attributes = {
    "data-slot": "marker",
    "data-variant": variant ?? "default",
    class: cn(markerVariants({ variant }), classAttribute, className),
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

export function MarkerIcon({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["span"]) {
  return <span {...props} data-slot="marker-icon" aria-hidden="true" class={cn("size-4 shrink-0", classAttribute, className)} />;
}

export function MarkerContent({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["span"]) {
  return (
    <span
      {...props}
      data-slot="marker-content"
      class={cn("min-w-0 wrap-break-word group-data-[variant=separator]/marker:text-center *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground", classAttribute, className)}
    />
  );
}
