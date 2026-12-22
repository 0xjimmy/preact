import { useSignal } from "@preact/signals";
import { createContext, type JSX } from "preact";
import { useContext, useLayoutEffect, useRef } from "preact/hooks";
import { cn } from "../../lib/utils";
import { MenuPanel, MenuPartsScope, focusMenuItem } from "./dropdown-menu";

export {
  DropdownMenuCheckboxItem as ContextMenuCheckboxItem,
  DropdownMenuGroup as ContextMenuGroup,
  DropdownMenuItem as ContextMenuItem,
  DropdownMenuLabel as ContextMenuLabel,
  DropdownMenuRadioGroup as ContextMenuRadioGroup,
  DropdownMenuRadioItem as ContextMenuRadioItem,
  DropdownMenuSeparator as ContextMenuSeparator,
  DropdownMenuShortcut as ContextMenuShortcut,
  DropdownMenuSub as ContextMenuSub,
  DropdownMenuSubContent as ContextMenuSubContent,
  DropdownMenuSubTrigger as ContextMenuSubTrigger,
} from "./dropdown-menu";

type Point = { x: number; y: number };
type ContextMenuState = {
  point: Point | null;
  setPoint: (point: Point | null) => void;
  trigger: { current: HTMLDivElement | null };
};
const Context = createContext<ContextMenuState | null>(null);

function useContextMenu() {
  const state = useContext(Context);
  if (!state) throw new Error("Render context menu parts inside ContextMenu.");
  return state;
}

export function ContextMenu({ class: classAttribute, className, children, onKeyDown, ...props }: JSX.IntrinsicElements["div"]) {
  const position = useSignal<Point | null>(null);
  const point = position.value;
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!point) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) position.value = null;
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [point]);

  return (
    <Context.Provider value={{ point, setPoint: (next) => { position.value = next; }, trigger }}>
      <MenuPartsScope open={point !== null} setOpen={(next) => { if (!next) position.value = null; }} root={root} trigger={trigger}>
        <div {...props} ref={root} data-slot="context-menu" class={cn("w-fit max-w-full", classAttribute, className)}
          onKeyDown={(event) => {
            if (typeof onKeyDown === "function") onKeyDown(event);
            if (!point || event.defaultPrevented) return;
            if (event.key === "Escape") {
              event.preventDefault();
              position.value = null;
              trigger.current?.focus({ preventScroll: true });
            } else if (event.key === "Tab") {
              position.value = null;
            }
          }}
        >{children}</div>
      </MenuPartsScope>
    </Context.Provider>
  );
}

export function ContextMenuTrigger({
  class: classAttribute, className, onContextMenu, onKeyDown, ...props
}: JSX.IntrinsicElements["div"]) {
  const { point, setPoint, trigger } = useContextMenu();
  return (
    <div role="group" tabIndex={0} {...props} ref={trigger} data-slot="context-menu-trigger" aria-haspopup="menu" aria-expanded={point !== null}
      class={cn("focus-visible:outline-2 focus-visible:outline-ring", classAttribute, className)}
      onContextMenu={(event) => {
        if (typeof onContextMenu === "function") onContextMenu(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        setPoint({ x: event.clientX, y: event.clientY });
      }}
      onKeyDown={(event) => {
        if (typeof onKeyDown === "function") onKeyDown(event);
        if (event.defaultPrevented || (event.key !== "ContextMenu" && !(event.key === "F10" && event.shiftKey))) return;
        event.preventDefault();
        const bounds = event.currentTarget.getBoundingClientRect();
        setPoint({ x: getComputedStyle(event.currentTarget).direction === "rtl" ? bounds.right : bounds.left, y: bounds.bottom });
      }}
    />
  );
}

type Side = "top" | "right" | "bottom" | "left";
type Alignment = "start" | "center" | "end";

export type ContextMenuContentProps = JSX.IntrinsicElements["div"] & {
  side?: Side;
  sideOffset?: number;
  align?: Alignment;
};

export function ContextMenuContent({
  class: classAttribute, className, side, sideOffset = 4, align = "start", ...props
}: ContextMenuContentProps) {
  const { point, trigger } = useContextMenu();
  const menu = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const panel = menu.current;
    if (!panel) return;
    if (!point) {
      if (panel.matches(":popover-open")) panel.hidePopover();
      return;
    }
    if (!panel.matches(":popover-open")) panel.showPopover();
    const position = () => {
      const { clientWidth, clientHeight } = document.documentElement;
      const { offsetWidth: width, offsetHeight: height } = panel;
      const rtl = trigger.current && getComputedStyle(trigger.current).direction === "rtl";
      const chosen = side ?? (rtl ? "left" : "right");
      const horizontal = chosen === "left" || chosen === "right";
      const factor = align === "center" ? 0.5 : align === "end" ? 1 : 0;
      const inline = rtl ? 1 - factor : factor;
      const left = horizontal ? point.x + (chosen === "right" ? sideOffset : -width - sideOffset) : point.x - width * inline;
      const top = horizontal ? point.y - height * factor : point.y + (chosen === "bottom" ? sideOffset : -height - sideOffset);
      const flippedLeft = chosen === "right" && left + width > clientWidth ? point.x - width - sideOffset :
        chosen === "left" && left < 0 ? point.x + sideOffset : left;
      const flippedTop = chosen === "bottom" && top + height > clientHeight ? point.y - height - sideOffset :
        chosen === "top" && top < 0 ? point.y + sideOffset : top;
      panel.style.left = `${Math.max(4, Math.min(flippedLeft, clientWidth - width - 4))}px`;
      panel.style.top = `${Math.max(4, Math.min(flippedTop, clientHeight - height - 4))}px`;
    };
    position();
    queueMicrotask(() => { if (panel.isConnected) focusMenuItem(panel); });
    window.addEventListener("resize", position);
    const observer = new ResizeObserver(position);
    observer.observe(panel);
    return () => { observer.disconnect(); window.removeEventListener("resize", position); };
  }, [point, side, sideOffset, align, trigger]);
  return (
    <MenuPanel
      {...props} inert={!point} panelRef={menu} data-slot="context-menu-content" sideOffset={0}
      className={cn("w-52", classAttribute, className)}
    />
  );
}
