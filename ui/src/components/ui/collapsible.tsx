import { createContext } from "preact";
import { type JSX } from "preact";
import { useContext } from "preact/hooks";
import { cn } from "../../lib/utils";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";

type CollapsibleContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  disabled: boolean;
};

const CollapsibleContext = createContext<CollapsibleContextValue | null>(null);

export type CollapsibleProps = Omit<JSX.IntrinsicElements["details"], "open" | "onToggle"> & {
  open?: Reactive<boolean>;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
};

export function Collapsible({ class: classAttribute, className, open, defaultOpen = false, onOpenChange, disabled = false, children, ...props }: CollapsibleProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen);
  return (
    <CollapsibleContext.Provider value={{ open: isOpen, setOpen: (next) => { setOpen(next); onOpenChange?.(next); }, disabled }}>
      <details
        open={isOpen}
        data-slot="collapsible"
        data-collapsible=""
        class={cn("group/collapsible", classAttribute, className)}
        onToggle={(event) => {
          if (disabled) {
            event.currentTarget.open = isOpen;
            return;
          }
          const next = event.currentTarget.open;
          if (next !== isOpen) {
            setOpen(next);
            onOpenChange?.(next);
          }
        }}
        {...props}
      >
        {children}
      </details>
    </CollapsibleContext.Provider>
  );
}

export function CollapsibleTrigger({ class: classAttribute, className, onClick, onKeyDown, ...props }: JSX.IntrinsicElements["summary"]) {
  const context = useContext(CollapsibleContext);
  return <summary data-slot="collapsible-trigger" aria-disabled={context?.disabled || undefined} className={cn("list-none cursor-pointer [&::-webkit-details-marker]:hidden", context?.disabled && "pointer-events-none opacity-50", classAttribute, className)} onClick={(event) => { if (context?.disabled) event.preventDefault(); if (typeof onClick === "function") onClick(event); }} onKeyDown={(event) => { if (context?.disabled && (event.key === "Enter" || event.key === " ")) event.preventDefault(); if (typeof onKeyDown === "function") onKeyDown(event); }} {...props} />;
}

export function CollapsibleContent({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div data-slot="collapsible-content" data-collapsible-content="" class={cn("overflow-hidden", classAttribute, className)} {...props} />;
}
