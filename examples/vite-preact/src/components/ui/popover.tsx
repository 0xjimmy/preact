import { createContext } from "preact";
import { type JSX } from "preact";
import { useContext, useEffect, useRef } from "preact/hooks";
import { cn } from "../../lib/utils";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";

type PopoverContextValue = { open: boolean; setOpen: (open: boolean) => void };

const PopoverContext = createContext<PopoverContextValue | null>(null);

function usePopover(): PopoverContextValue {
  const context = useContext(PopoverContext);
  if (context === null) throw new Error("Popover parts must be used inside Popover");
  return context;
}

export type PopoverProps = Omit<JSX.IntrinsicElements["details"], "open" | "onToggle"> & {
  open?: Reactive<boolean>;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/** Lightweight popover built on `<details>` with no positioning library. */
export function Popover({ className, open, defaultOpen = false, onOpenChange, children, ...props }: PopoverProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen);
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (element !== null) element.open = isOpen;
  }, [isOpen]);
  return (
    <PopoverContext.Provider value={{ open: isOpen, setOpen: (next) => { setOpen(next); onOpenChange?.(next); } }}>
      <details
        ref={ref}
        data-slot="popover"
        className={cn("group/popover relative inline-block", className)}
        onToggle={(event) => {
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
    </PopoverContext.Provider>
  );
}

export function PopoverTrigger({ className, ...props }: JSX.IntrinsicElements["summary"]) {
  return <summary data-slot="popover-trigger" className={cn("inline-flex list-none cursor-pointer [&::-webkit-details-marker]:hidden", className)} {...props} />;
}

export type PopoverContentProps = JSX.IntrinsicElements["div"] & {
  align?: "start" | "center" | "end";
  side?: "top" | "bottom" | "left" | "right";
};

const ALIGN = { start: "left-0", center: "left-1/2 -translate-x-1/2", end: "right-0" } as const;

export function PopoverContent({ className, align = "center", side = "bottom", ...props }: PopoverContentProps) {
  const { open } = usePopover();
  if (!open) return null;
  return (
    <div
      data-slot="popover-content"
      className={cn("absolute z-50 mt-2 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none", side === "top" ? "bottom-full mb-2 mt-0" : undefined, side === "left" ? "right-full mr-2" : undefined, side === "right" ? "left-full ml-2" : undefined, ALIGN[align], className)}
      {...props}
    />
  );
}
