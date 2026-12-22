import type { ReadonlySignal } from "@preact/signals";
import { createContext, type JSX } from "preact";
import { useContext, useRef } from "preact/hooks";
import { isWritableSignal } from "../../lib/writable-signal";
import { cn } from "../../lib/utils";

const DisabledContext = createContext(false);

export type CollapsibleProps = Omit<JSX.IntrinsicElements["details"], "open" | "onToggle"> & {
  open?: boolean | ReadonlySignal<boolean>;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
};

export function Collapsible({ class: classAttribute, className, open, defaultOpen = false, onOpenChange, disabled = false, children, ...props }: CollapsibleProps) {
  // Native details owns the open state. Remember it for disabled and initial toggle events.
  const lastOpen = useRef(defaultOpen);
  return (
    <DisabledContext.Provider value={disabled}>
      <details
        open={open ?? lastOpen.current}
        data-slot="collapsible"
        data-collapsible=""
        class={cn("group/collapsible", classAttribute, className)}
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
        {...props}
      >
        {children}
      </details>
    </DisabledContext.Provider>
  );
}

export function CollapsibleTrigger({ class: classAttribute, className, onClick, onKeyDown, ...props }: JSX.IntrinsicElements["summary"]) {
  const disabled = useContext(DisabledContext);
  return (
    <summary
      data-slot="collapsible-trigger"
      aria-disabled={disabled || undefined}
      className={cn("list-none cursor-pointer [&::-webkit-details-marker]:hidden", disabled && "pointer-events-none opacity-50", classAttribute, className)}
      onClick={disabled ? event => { event.preventDefault(); onClick?.(event); } : onClick}
      onKeyDown={disabled ? event => {
        if (event.key === "Enter" || event.key === " ") event.preventDefault();
        onKeyDown?.(event);
      } : onKeyDown}
      {...props}
    />
  );
}

export function CollapsibleContent({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div data-slot="collapsible-content" data-collapsible-content="" class={cn("overflow-hidden", classAttribute, className)} {...props} />;
}
