import type { ReadonlySignal } from "@preact/signals";
import { cloneElement, isValidElement, toChildArray, type JSX } from "preact";
import { useRef } from "preact/hooks";
import { isWritableSignal } from "../../lib/writable-signal";
import { cn } from "../../lib/utils";

export type CollapsibleProps = Omit<JSX.IntrinsicElements["details"], "open" | "onToggle"> & {
  open?: boolean | ReadonlySignal<boolean>;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
};

export function Collapsible({ class: classAttribute, className, open, defaultOpen = false, onOpenChange,
  disabled = false, children, onClickCapture, ...props }: CollapsibleProps) {
  const lastOpen = useRef(defaultOpen);
  // A summary must be the first child. Include its accessible state in server HTML.
  if (disabled) {
    const parts = toChildArray(children);
    if (isValidElement(parts[0])) parts[0] = cloneElement(parts[0], { "aria-disabled": true });
    children = parts;
  }
  return (
    <details
      data-slot="collapsible"
      {...props}
      open={open ?? lastOpen.current}
      data-collapsible=""
      data-disabled={disabled || undefined}
      class={cn("group/collapsible data-disabled:[&>summary]:opacity-50 data-disabled:[&>summary]:cursor-not-allowed", classAttribute, className)}
      onClickCapture={disabled ? event => {
        // Pointer, Enter and Space all activate the summary through a click.
        if (event.target instanceof Element && event.target.closest("summary")?.parentElement === event.currentTarget) event.preventDefault();
        onClickCapture?.(event);
      } : onClickCapture}
      onToggle={({ currentTarget }) => {
        const previous = open === undefined ? lastOpen.current : typeof open === "boolean" ? open : open.peek();
        const next = currentTarget.open;
        if (next === previous) return;
        if (disabled) {
          currentTarget.open = previous;
          return;
        }
        if (open === undefined) lastOpen.current = next;
        else if (isWritableSignal(open)) open.value = next;
        else currentTarget.open = previous;
        onOpenChange?.(next);
      }}
    >
      {children}
    </details>
  );
}

export function CollapsibleTrigger({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["summary"]) {
  return <summary data-slot="collapsible-trigger"
    class={cn("list-none cursor-pointer [&::-webkit-details-marker]:hidden", classAttribute, className)} {...props} />;
}

export function CollapsibleContent({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div data-slot="collapsible-content" data-collapsible-content="" class={cn("overflow-hidden", classAttribute, className)} {...props} />;
}
