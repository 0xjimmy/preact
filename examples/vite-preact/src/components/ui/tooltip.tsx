import { createContext, type ComponentChildren } from "preact";
import { type JSX } from "preact";
import { useContext, useId } from "preact/hooks";
import { cn } from "../../lib/utils";

const TooltipContext = createContext<{ id: string } | null>(null);

export function TooltipProvider({ children }: { children?: ComponentChildren; delayDuration?: number }) {
  return <>{children}</>;
}

export function Tooltip({ children }: { children?: ComponentChildren; defaultOpen?: boolean; open?: boolean; onOpenChange?: (open: boolean) => void }) {
  const id = useId();
  return (
    <TooltipContext.Provider value={{ id }}>
      <span data-slot="tooltip" className="group/tooltip relative inline-flex">
        {children}
      </span>
    </TooltipContext.Provider>
  );
}

export type TooltipTriggerProps = JSX.IntrinsicElements["button"] & { asChild?: boolean };

export function TooltipTrigger({ className, asChild: _asChild = false, ...props }: TooltipTriggerProps) {
  const context = useContext(TooltipContext);
  return <button type="button" data-slot="tooltip-trigger" aria-describedby={context?.id} className={cn("inline-flex", className)} {...props} />;
}

export type TooltipContentProps = JSX.IntrinsicElements["span"] & {
  side?: "top" | "right" | "bottom" | "left";
  sideOffset?: number;
};

const SIDE_CLASSES = {
  top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
  right: "left-full top-1/2 ml-2 -translate-y-1/2",
  bottom: "top-full left-1/2 mt-2 -translate-x-1/2",
  left: "right-full top-1/2 mr-2 -translate-y-1/2",
} as const;

export function TooltipContent({ className, side = "top", sideOffset: _sideOffset = 0, ...props }: TooltipContentProps) {
  const context = useContext(TooltipContext);
  return (
    <span
      id={context?.id}
      role="tooltip"
      data-slot="tooltip-content"
      className={cn(
        "pointer-events-none absolute z-50 w-fit max-w-xs rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground opacity-0 shadow-md transition-opacity group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100",
        SIDE_CLASSES[side],
        className,
      )}
      {...props}
    />
  );
}
