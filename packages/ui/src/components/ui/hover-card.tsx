import { useSignal } from "@preact/signals";
import { createContext, type ComponentChildren, type JSX, type Ref } from "preact";
import { useContext, useEffect, useId, useRef } from "preact/hooks";
import { useAnchoredLayer } from "../../lib/anchored-layer";
import { cn } from "../../lib/utils";

const HoverCardContext = createContext<{ id: string; open: boolean } | null>(null);

export function HoverCard({ children, openDelay = 700, closeDelay = 300 }: { children?: ComponentChildren; openDelay?: number; closeDelay?: number }) {
  const id = useId();
  const open = useSignal(false);
  const timer = useRef<number | undefined>(undefined);
  function schedule(next: boolean, delay = 0) {
    window.clearTimeout(timer.current);
    if (delay === 0) open.value = next;
    else timer.current = window.setTimeout(() => { open.value = next; }, delay);
  }
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <HoverCardContext.Provider value={{ id, open: open.value }}>
      <span data-slot="hover-card" class="relative inline-flex"
        onPointerEnter={event => {
          if (event.pointerType !== "touch") schedule(true, open.peek() ? 0 : openDelay);
        }}
        onPointerLeave={event => {
          if (!event.currentTarget.matches(":focus-within")) schedule(false, closeDelay);
        }}
        onFocusIn={() => schedule(true)}
        onFocusOut={event => {
          if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) schedule(false);
        }}
        onClickCapture={event => {
          if (event.target instanceof Element && event.target.closest("[data-slot=hover-card-trigger]")) schedule(true);
        }}
        onKeyDown={event => {
          if (event.key !== "Escape" || !open.peek()) return;
          event.preventDefault();
          event.currentTarget.querySelector<HTMLElement>("[data-slot=hover-card-trigger]")?.focus();
          schedule(false);
        }}>
        {children}
      </span>
    </HoverCardContext.Provider>
  );
}

export type HoverCardTriggerProps =
  | (JSX.IntrinsicElements["a"] & { as?: "a" })
  | (JSX.IntrinsicElements["button"] & { as: "button" });

export function HoverCardTrigger({ class: classAttribute, className, ...props }: HoverCardTriggerProps) {
  const context = useContext(HoverCardContext);
  const classes = cn("inline-flex", classAttribute, className);
  if (props.as === "button") {
    const { as: _, ...button } = props;
    return <button type="button" data-slot="hover-card-trigger" aria-controls={context?.id} class={classes} {...button} />;
  }
  const { as: _, ...anchor } = props;
  return <a data-slot="hover-card-trigger" aria-describedby={context?.id} class={classes} {...anchor} />;
}

type HoverCardPosition = {
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
};

export type HoverCardContentProps = HoverCardPosition & (
  | (JSX.IntrinsicElements["div"] & { as?: "div" })
  | (JSX.IntrinsicElements["span"] & { as: "span" })
);

export function HoverCardContent({ class: classAttribute, className, side = "bottom", align = "center", ...props }: HoverCardContentProps) {
  const context = useContext(HoverCardContext);
  const panel = useRef<HTMLDivElement | HTMLSpanElement>(null);
  const open = context?.open ?? false;
  useAnchoredLayer(panel, () => panel.current?.closest("[data-slot=hover-card]") ?? null, open, { side, align, offset: 8 });
  function bind<T extends HTMLElement>(ref: Ref<T> | undefined) {
    return (element: T | null) => {
      panel.current = element;
      if (typeof ref === "function") ref(element);
      else if (ref) ref.current = element;
    };
  }
  const attributes = {
    id: context?.id,
    "data-slot": "hover-card-content",
    "data-anchored-layer": "",
    popover: "manual" as const,
    inert: !open,
    class: cn("fixed inset-auto m-0 w-64 max-w-[calc(100vw-1rem)] rounded-md border bg-popover p-4 text-popover-foreground shadow-md", classAttribute, className),
  };
  if (props.as === "span") {
    const { as: _, ref, ...span } = props;
    return <span {...attributes} ref={bind(ref)} {...span} />;
  }
  const { as: _, ref, ...div } = props;
  return <div {...attributes} ref={bind(ref)} {...div} />;
}
