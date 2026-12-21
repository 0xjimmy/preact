import type { JSX } from "preact";
import { Slot } from "../../lib/slot";
import { cn } from "../../lib/utils";
import { variants, type VariantProps } from "../../lib/variants";
import { Separator } from "./separator";

export const buttonGroupVariants = variants(
  "inline-flex min-w-0 w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal: "[&>[data-slot]:has(~[data-slot])]:rounded-e-none [&>[data-slot]~[data-slot]]:rounded-s-none [&>[data-slot]~[data-slot]]:border-s-0",
        vertical: "flex-col [&>[data-slot]:has(~[data-slot])]:rounded-b-none [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot]~[data-slot]]:border-t-0",
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
);

export type ButtonGroupProps = JSX.IntrinsicElements["div"] & VariantProps<typeof buttonGroupVariants>;

export function ButtonGroup({ class: classAttribute, className, orientation = "horizontal", ...props }: ButtonGroupProps) {
  return <div {...props} role="group" data-slot="button-group" data-orientation={orientation} class={cn(buttonGroupVariants({ orientation }), classAttribute, className)} />;
}

export function ButtonGroupText({ class: classAttribute, className, asChild = false, ...props }: JSX.IntrinsicElements["div"] & { asChild?: boolean }) {
  const Element = asChild ? Slot : "div";
  return <Element {...props} data-slot="button-group-text" className={cn("flex items-center gap-2 rounded-lg border bg-muted px-2.5 text-sm font-medium [&_svg]:pointer-events-none [&_svg]:size-4", classAttribute, className)} />;
}

export function ButtonGroupSeparator({ class: classAttribute, className, orientation = "vertical", ...props }: Parameters<typeof Separator>[0]) {
  return <Separator {...props} data-slot="button-group-separator" orientation={orientation} className={cn("relative self-stretch bg-input data-[orientation=horizontal]:mx-px data-[orientation=horizontal]:w-auto data-[orientation=vertical]:my-px data-[orientation=vertical]:h-auto", classAttribute, className)} />;
}
