import { useSignal } from "@preact/signals";
import { createContext, type ComponentChildren, type JSX } from "preact";
import { useContext, useId } from "preact/hooks";
import { cn } from "../../lib/utils";

const HoverCardContext = createContext<{ id: string; openDelay: number; closeDelay: number } | null>(null);

function fitToViewport(element: HTMLSpanElement) {
  const content = element.querySelector<HTMLElement>("[data-slot=hover-card-content]");
  if (content === null) return;
  content.style.removeProperty("--hover-card-adjust");
  const rect = content.getBoundingClientRect();
  const gutter = 8;
  const right = document.documentElement.clientWidth - gutter;
  const adjustment = rect.right > right ? right - rect.right : rect.left < gutter ? gutter - rect.left : 0;
  if (adjustment !== 0) content.style.setProperty("--hover-card-adjust", `${adjustment}px`);
}

export function HoverCard({ children, openDelay = 700, closeDelay = 300 }: { children?: ComponentChildren; openDelay?: number; closeDelay?: number }) {
  const id = useId();
  const dismissed = useSignal(false);
  return (
    <HoverCardContext.Provider value={{ id, openDelay, closeDelay }}>
      <span
        data-slot="hover-card"
        data-dismissed={dismissed.value || undefined}
        class="group/hover-card relative inline-flex"
        onPointerEnter={(event) => { dismissed.value = false; fitToViewport(event.currentTarget); }}
        onFocusIn={(event) => {
          if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
          dismissed.value = false;
          fitToViewport(event.currentTarget);
        }}
        onClickCapture={(event) => {
          if (event.target instanceof Element && event.target.closest("[data-slot=hover-card-trigger]") !== null) dismissed.value = false;
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          dismissed.value = true;
          event.currentTarget.querySelector<HTMLElement>("[data-slot=hover-card-trigger]")?.focus();
        }}
      >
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

const SIDE_POSITION = {
  top: "bottom-full before:inset-x-0 before:top-full before:h-2",
  right: "left-full before:inset-y-0 before:right-full before:w-2",
  bottom: "top-full before:inset-x-0 before:bottom-full before:h-2",
  left: "right-full before:inset-y-0 before:left-full before:w-2",
} as const;
const HORIZONTAL_ALIGN = { start: "start-0", center: "left-1/2 -translate-x-1/2", end: "end-0" } as const;
const VERTICAL_ALIGN = { start: "top-0", center: "top-1/2 -translate-y-1/2", end: "bottom-0" } as const;

export function HoverCardContent({ class: classAttribute, className, side = "bottom", align = "center", style, ...props }: HoverCardContentProps) {
  const context = useContext(HoverCardContext);
  const alignment = side === "left" || side === "right" ? VERTICAL_ALIGN[align] : HORIZONTAL_ALIGN[align];
  const gap = { top: "margin-bottom", bottom: "margin-top", left: "margin-right", right: "margin-left" }[side];
  const css = `${gap}:0.5rem;--hover-card-open-delay:${context?.openDelay ?? 0}ms;--hover-card-close-delay:${context?.closeDelay ?? 0}ms;`;
  const styles = typeof style === "string"
    ? css + style
    : {
      [gap]: "0.5rem",
      "--hover-card-open-delay": `${context?.openDelay ?? 0}ms`,
      "--hover-card-close-delay": `${context?.closeDelay ?? 0}ms`,
      ...style,
    };
  const attributes = {
    id: context?.id,
    "data-slot": "hover-card-content",
    class: cn(
      "invisible absolute z-50 block w-64 max-w-[calc(100vw-1rem)] rounded-md border bg-popover p-4 text-popover-foreground opacity-0 shadow-md [transform:translateX(var(--hover-card-adjust,0px))]",
      "before:absolute before:content-[''] transition-[visibility,opacity] [transition-delay:var(--hover-card-close-delay)] motion-reduce:transition-none",
      "group-hover/hover-card:visible group-hover/hover-card:opacity-100 group-hover/hover-card:[transition-delay:var(--hover-card-open-delay)]",
      "group-focus-within/hover-card:visible group-focus-within/hover-card:opacity-100 group-focus-within/hover-card:delay-0",
      "group-data-[dismissed=true]/hover-card:invisible! group-data-[dismissed=true]/hover-card:opacity-0! group-data-[dismissed=true]/hover-card:transition-none!",
      SIDE_POSITION[side], alignment, classAttribute, className,
    ),
    style: styles,
  };
  if (props.as === "span") {
    const { as: _, ...span } = props;
    return <span {...attributes} {...span} />;
  }
  const { as: _, ...div } = props;
  return <div {...attributes} {...div} />;
}
