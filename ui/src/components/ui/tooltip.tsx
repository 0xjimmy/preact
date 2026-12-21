import { useComputed, useSignal, useSignalEffect } from "@preact/signals";
import { createContext, isValidElement, type ComponentChildren, type JSX } from "preact";
import { useContext, useEffect, useId, useRef } from "preact/hooks";
import { useAnchoredLayer } from "../../lib/anchored-layer";
import { read, type Reactive } from "../../lib/reactive";
import { Slot } from "../../lib/slot";
import { cn } from "../../lib/utils";

const TooltipDelayContext = createContext(500);
const TooltipContext = createContext<{ id: string; open: boolean; root: { current: HTMLSpanElement | null } } | null>(null);

export function TooltipProvider({ children, delayDuration = 500 }: { children?: ComponentChildren; delayDuration?: number }) {
  return <TooltipDelayContext.Provider value={delayDuration}>{children}</TooltipDelayContext.Provider>;
}

export function Tooltip({ children, defaultOpen = false, open, onOpenChange }: {
  children?: ComponentChildren;
  defaultOpen?: boolean;
  open?: Reactive<boolean>;
  onOpenChange?: (open: boolean) => void;
}) {
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const delay = useContext(TooltipDelayContext);
  const internal = useSignal(defaultOpen);
  const visible = useComputed(() => read(open ?? internal));
  const timer = useRef<number | undefined>(undefined);
  const clear = () => {
    if (timer.current === undefined) return;
    window.clearTimeout(timer.current);
    timer.current = undefined;
  };
  const set = (next: boolean) => {
    clear();
    if (visible.peek() === next) return;
    if (open === undefined) internal.value = next;
    onOpenChange?.(next);
  };

  useEffect(() => clear, []);
  useSignalEffect(() => {
    if (!visible.value) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      set(false);
    };
    document.addEventListener("keydown", escape, true);
    return () => document.removeEventListener("keydown", escape, true);
  });

  return (
    <TooltipContext.Provider value={{ id, open: visible.value, root }}>
      <span ref={root} data-slot="tooltip" data-open={visible.value || undefined} class="relative inline-flex"
        onPointerEnter={(event) => {
          if (event.pointerType === "touch" || visible.peek()) return;
          clear();
          if (delay === 0) set(true);
          else timer.current = window.setTimeout(() => set(true), delay);
        }}
        onPointerLeave={(event) => {
          clear();
          if (!event.currentTarget.matches(":focus-within")) set(false);
        }}
        onFocusIn={() => set(true)}
        onFocusOut={(event) => {
          if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) set(false);
        }}
        onClickCapture={() => set(false)}
      >
        {children}
      </span>
    </TooltipContext.Provider>
  );
}

export type TooltipTriggerProps = JSX.IntrinsicElements["button"] & { asChild?: boolean };

export function TooltipTrigger({ class: classAttribute, className, asChild = false, children, ...props }: TooltipTriggerProps) {
  const context = useContext(TooltipContext);
  const child = asChild && isValidElement(children) ? children : undefined;
  const childClass = child !== undefined && "class" in child.props && typeof child.props.class === "string" ? child.props.class : undefined;
  const childClassName = child !== undefined && "className" in child.props && typeof child.props.className === "string" ? child.props.className : undefined;
  const classes = cn("inline-flex", childClass, childClassName, classAttribute, className);
  if (child !== undefined) return <Slot {...props} data-slot="tooltip-trigger" aria-describedby={context?.id} className={classes}>{child}</Slot>;
  return <button type="button" {...props} data-slot="tooltip-trigger" aria-describedby={context?.id} class={classes}>{children}</button>;
}

export type TooltipContentProps = JSX.IntrinsicElements["span"] & {
  side?: "top" | "right" | "bottom" | "left";
  sideOffset?: number;
};

export function TooltipContent({ class: classAttribute, className, side = "top", sideOffset = 4, style, ref, ...props }: TooltipContentProps) {
  const context = useContext(TooltipContext);
  const panel = useRef<HTMLSpanElement>(null);
  const open = context?.open ?? false;
  useAnchoredLayer(panel, () => context?.root.current?.querySelector<HTMLElement>("[data-slot=tooltip-trigger]") ?? context?.root.current ?? null,
    open, { side, offset: sideOffset });
  const gap = `${sideOffset}px`;
  return (
    <span {...props} ref={(element) => {
      panel.current = element;
      if (typeof ref === "function") ref(element);
      else if (ref) ref.current = element;
    }}
      id={context?.id} role="tooltip" data-slot="tooltip-content" data-anchored-layer="" popover="manual" inert={!open}
      class={cn("fixed inset-auto m-0 w-max max-w-[min(20rem,calc(100vw-1rem))] overflow-visible rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground shadow-md", classAttribute, className)}
      style={typeof style === "string" ? `--tooltip-gap:${gap};${style}` : { "--tooltip-gap": gap, ...style }}
    />
  );
}
