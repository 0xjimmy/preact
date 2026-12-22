import { createContext, type JSX } from "preact";
import { useContext, useEffect, useId, useLayoutEffect, useRef } from "preact/hooks";
import { useAnchoredLayer } from "../../lib/anchored-layer";
import { cn } from "../../lib/utils";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";

type PopoverContextValue = {
  id: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  trigger: { current: HTMLButtonElement | null };
};

const PopoverContext = createContext<PopoverContextValue | null>(null);

function usePopover(): PopoverContextValue {
  const context = useContext(PopoverContext);
  if (context === null) throw new Error("Popover parts must be used inside Popover");
  return context;
}

export type PopoverProps = Omit<JSX.IntrinsicElements["div"], "onToggle"> & {
  open?: Reactive<boolean>;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function Popover({ class: classAttribute, className, open, defaultOpen = false, onOpenChange, children, onKeyDown, ...props }: PopoverProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const setPopoverOpen = (next: boolean) => {
    if (next === isOpen) return;
    setOpen(next);
    onOpenChange?.(next);
  };
  useEffect(() => {
    if (!isOpen) return;
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setPopoverOpen(false);
    };
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [isOpen]);
  return (
    <PopoverContext.Provider value={{ id, open: isOpen, setOpen: setPopoverOpen, trigger }}>
      <div data-slot="popover" {...props} ref={root} data-state={isOpen ? "open" : "closed"}
        className={cn("inline-block", classAttribute, className)}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!event.defaultPrevented && event.key === "Escape" && isOpen) {
            event.preventDefault();
            event.stopPropagation();
            setPopoverOpen(false);
            trigger.current?.focus({ preventScroll: true });
          }
        }}>
        {children}
      </div>
    </PopoverContext.Provider>
  );
}

export function PopoverTrigger({ class: classAttribute, className, onClick, ...props }: JSX.IntrinsicElements["button"]) {
  const { id, trigger, open, setOpen } = usePopover();
  return <button type="button" data-slot="popover-trigger" {...props} ref={trigger} aria-haspopup="dialog" aria-expanded={open}
    aria-controls={id} class={cn("inline-flex cursor-pointer", classAttribute, className)} onClick={(event) => {
      onClick?.(event);
      if (!event.defaultPrevented) setOpen(!open);
    }} />;
}

export type PopoverContentProps = JSX.IntrinsicElements["div"] & {
  align?: "start" | "center" | "end";
  side?: "top" | "bottom" | "left" | "right";
  sideOffset?: number;
  /** Mount the children on first open and preserve their state on close. */
  lazy?: boolean;
};

export function PopoverContent({ class: classAttribute, className, align = "center", side = "bottom", sideOffset = 8, lazy = false, children, ref, ...props }: PopoverContentProps) {
  const { id, open, trigger } = usePopover();
  const panel = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);
  if (!lazy || open) mounted.current = true;
  useAnchoredLayer(panel, () => trigger.current, open, { side, align, offset: sideOffset });
  useLayoutEffect(() => {
    if (open && document.activeElement === trigger.current) panel.current?.focus({ preventScroll: true });
  }, [open]);

  return <div {...props} id={id} data-slot="popover-content" data-anchored-layer="" role="dialog" popover="manual" tabIndex={-1} inert={!open}
    ref={(element) => {
      panel.current = element;
      if (typeof ref === "function") ref(element);
      else if (ref) ref.current = element;
    }}
    class={cn("fixed inset-auto m-0 max-h-[calc(100dvh-1rem)] w-72 max-w-[calc(100vw-1rem)] overflow-auto rounded-lg border bg-popover p-4 text-popover-foreground shadow-md outline-none", classAttribute, className)}>{mounted.current && children}</div>;
}
