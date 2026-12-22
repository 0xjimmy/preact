import { useSignal, type Signal, type ReadonlySignal } from "@preact/signals";
import { createContext, type ComponentChildren, type JSX, type RefObject } from "preact";
import { useContext, useId, useLayoutEffect, useRef } from "preact/hooks";
import { cn } from "../../lib/utils";
import { Button, type ButtonProps } from "./button";

type SwipeDirection = "down" | "up" | "left" | "right";
type DrawerState = {
  trigger: RefObject<HTMLButtonElement>;
  titleId: string;
  descriptionId: string;
  open: boolean | Signal<boolean>;
  setOpen: (next: boolean) => void;
  modal: boolean;
  dismissible: boolean;
  showSwipeHandle: boolean;
  direction: SwipeDirection;
  points: readonly number[];
  activeIndex: number;
  setSnapIndex: (index: number) => void;
  offset: Signal<number>;
  swiping: Signal<boolean>;
};
const Context = createContext<DrawerState | null>(null);

function useDrawer() {
  const drawer = useContext(Context);
  if (drawer === null) throw new Error("Use Drawer parts inside Drawer.");
  return drawer;
}

export type DrawerProps = {
  children?: ComponentChildren;
  open?: boolean | Signal<boolean>;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
  dismissible?: boolean;
  showSwipeHandle?: boolean;
  swipeDirection?: SwipeDirection;
  snapPoints?: readonly number[];
  activeSnapPoint?: number | ReadonlySignal<number>;
  onSnapPointChange?: (point: number) => void;
};

export function Drawer({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  modal = true,
  dismissible = true,
  showSwipeHandle = false,
  swipeDirection = "down",
  snapPoints = [],
  activeSnapPoint,
  onSnapPointChange,
}: DrawerProps) {
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const internal = useSignal(defaultOpen);
  const snapIndex = useSignal(0);
  const offset = useSignal(0);
  const swiping = useSignal(false);
  const state = open ?? internal;
  const points = Array.from(new Set(snapPoints.filter((point) => point > 0 && point <= 1))).sort(
    (left, right) => left - right,
  );
  const externalPoint = typeof activeSnapPoint === "number" ? activeSnapPoint : activeSnapPoint?.value;
  const activeIndex = Math.max(
    0,
    Math.min(points.length - 1, externalPoint === undefined ? snapIndex.value : points.indexOf(externalPoint)),
  );

  const setOpen = (next: boolean) => {
    if (state.valueOf() === next) return;
    if (typeof state !== "boolean") state.value = next;
    onOpenChange?.(next);
  };
  const setSnapIndex = (index: number) => {
    const next = points[index];
    if (next === undefined || activeIndex === index) return;
    if (activeSnapPoint === undefined) snapIndex.value = index;
    onSnapPointChange?.(next);
  };

  return (
    <Context.Provider
      value={{
        trigger,
        titleId,
        descriptionId,
        open: state,
        setOpen,
        modal,
        dismissible,
        showSwipeHandle,
        direction: swipeDirection,
        points,
        activeIndex,
        setSnapIndex,
        offset,
        swiping,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function DrawerTrigger({ onClick, ...props }: ButtonProps) {
  const drawer = useDrawer();
  return (
    <Button
      {...props}
      type="button"
      data-slot="drawer-trigger"
      aria-haspopup="dialog"
      aria-expanded={drawer.open}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          drawer.trigger.current = event.currentTarget;
          drawer.setOpen(true);
        }
      }}
    />
  );
}

export function DrawerClose({ onClick, ...props }: ButtonProps) {
  const drawer = useDrawer();
  return (
    <Button
      type="button"
      variant="outline"
      {...props}
      data-slot="drawer-close"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) drawer.setOpen(false);
      }}
    />
  );
}

const edge = {
  down: "inset-x-2 top-auto bottom-2 mx-auto max-h-[calc(100dvh-4rem)] w-[calc(100%-1rem)] max-w-2xl flex-col",
  up: "inset-x-2 top-2 bottom-auto mx-auto max-h-[calc(100dvh-4rem)] w-[calc(100%-1rem)] max-w-2xl flex-col-reverse",
  left: "inset-y-2 left-2 right-auto h-[calc(100dvh-1rem)] max-h-none w-[min(24rem,calc(100%-1rem))] flex-row-reverse",
  right: "inset-y-2 right-2 left-auto h-[calc(100dvh-1rem)] max-h-none w-[min(24rem,calc(100%-1rem))] flex-row",
};

export type DrawerContentProps = Omit<JSX.IntrinsicElements["dialog"], "open" | "style"> & {
  style?: JSX.CSSProperties;
};

export function DrawerContent({
  class: classAttribute,
  className,
  style,
  children,
  onClose,
  onCancel,
  onClick,
  onKeyDown,
  ...props
}: DrawerContentProps) {
  const drawer = useDrawer();
  const horizontal = drawer.direction === "left" || drawer.direction === "right";
  const sign = drawer.direction === "left" || drawer.direction === "up" ? -1 : 1;
  const point = drawer.points[drawer.activeIndex];
  const movement = Math.max(0, drawer.offset.value) * sign;
  const { open, modal, trigger } = drawer;
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const sync = (next: boolean) => {
      if (next === node.open) return;
      if (next) {
        if (modal) node.showModal();
        else {
          node.show();
          node.showPopover();
        }
      } else {
        if (node.matches(":popover-open")) node.hidePopover();
        node.close();
        trigger.current?.focus();
      }
    };
    if (typeof open === "boolean") return sync(open);
    return open.subscribe(sync);
  }, [open, modal, trigger]);

  return (
    <dialog
      {...props}
      ref={dialog}
      popover={modal ? undefined : "manual"}
      data-slot="drawer-content"
      data-direction={drawer.direction}
      data-swiping={drawer.swiping.value || undefined}
      aria-modal={modal || undefined}
      aria-labelledby={props["aria-labelledby"] ?? drawer.titleId}
      aria-describedby={props["aria-describedby"] ?? drawer.descriptionId}
      class={cn(
        "fixed m-0 overflow-hidden rounded-[24px] border bg-popover p-0 text-popover-foreground shadow-xl outline-none open:flex",
        edge[drawer.direction],
        classAttribute,
        className,
      )}
      style={{
        ...style,
        ...(point === undefined ? {} : horizontal ? { width: `${point * 100}dvw` } : { height: `${point * 100}dvh` }),
        transform:
          movement === 0 ? style?.transform : horizontal ? `translateX(${movement}px)` : `translateY(${movement}px)`,
      }}
      onClose={(event) => {
        if (!event.currentTarget.open) {
          if (event.currentTarget.matches(":popover-open")) event.currentTarget.hidePopover();
          drawer.setOpen(false);
        }
        onClose?.(event);
      }}
      onCancel={(event) => {
        onCancel?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        if (drawer.dismissible) drawer.setOpen(false);
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!modal || !drawer.dismissible || event.defaultPrevented || event.currentTarget !== event.target) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        )
          drawer.setOpen(false);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!modal && drawer.dismissible && !event.defaultPrevented && event.key === "Escape") {
          event.preventDefault();
          drawer.setOpen(false);
        }
      }}
    >
      {drawer.showSwipeHandle && <DrawerSwipeHandle />}
      <div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-auto overscroll-contain">{children}</div>
    </dialog>
  );
}

export function DrawerSwipeHandle({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["button"]) {
  const drawer = useDrawer();
  const drag = useRef<{ id: number; start: number } | null>(null);
  const horizontal = drawer.direction === "left" || drawer.direction === "right";
  const reverse = drawer.direction === "left" || drawer.direction === "up";
  const coordinate = (event: PointerEvent) => (horizontal ? event.clientX : event.clientY);
  const finish = () => {
    drag.current = null;
    drawer.offset.value = 0;
    drawer.swiping.value = false;
  };
  const towardClose = horizontal ? (reverse ? "ArrowLeft" : "ArrowRight") : reverse ? "ArrowUp" : "ArrowDown";
  const towardExpand = horizontal ? (reverse ? "ArrowRight" : "ArrowLeft") : reverse ? "ArrowDown" : "ArrowUp";
  const shrink = () => {
    if (drawer.activeIndex > 0) drawer.setSnapIndex(drawer.activeIndex - 1);
    else if (drawer.dismissible) drawer.setOpen(false);
  };
  return (
    <button
      {...props}
      type="button"
      data-slot="drawer-swipe-handle"
      aria-label={props["aria-label"] ?? "Resize or dismiss drawer"}
      class={cn(
        "m-0 flex shrink-0 touch-none cursor-grab items-center justify-center border-0 bg-transparent outline-none select-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        horizontal ? "w-4" : "h-4 w-full",
        classAttribute,
        className,
      )}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        if (drag.current !== null || event.button !== 0 || event.defaultPrevented) return;
        drag.current = { id: event.pointerId, start: coordinate(event) };
        event.currentTarget.setPointerCapture(event.pointerId);
        drawer.swiping.value = true;
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event);
        if (drag.current?.id !== event.pointerId || event.defaultPrevented) return;
        drawer.offset.value = (coordinate(event) - drag.current.start) * (reverse ? -1 : 1);
      }}
      onPointerUp={(event) => {
        props.onPointerUp?.(event);
        if (drag.current?.id !== event.pointerId) return;
        const distance = drawer.offset.peek();
        finish();
        if (event.defaultPrevented) return;
        if (distance > 52) shrink();
        else if (distance < -44) drawer.setSnapIndex(drawer.activeIndex + 1);
      }}
      onPointerCancel={(event) => {
        finish();
        props.onPointerCancel?.(event);
      }}
      onLostPointerCapture={(event) => {
        finish();
        props.onLostPointerCapture?.(event);
      }}
      onClick={(event) => {
        props.onClick?.(event);
        if (event.defaultPrevented || event.detail !== 0) return;
        if (drawer.points.length > 1) drawer.setSnapIndex((drawer.activeIndex + 1) % drawer.points.length);
        else if (drawer.dismissible) drawer.setOpen(false);
      }}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (event.key === towardClose) {
          event.preventDefault();
          shrink();
        } else if (event.key === towardExpand) {
          event.preventDefault();
          drawer.setSnapIndex(drawer.activeIndex + 1);
        }
      }}
    >
      <span
        aria-hidden="true"
        class={cn("rounded-full bg-muted-foreground/35", horizontal ? "h-20 w-1" : "h-1 w-20")}
      />
    </button>
  );
}

export function DrawerHeader({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return (
    <div
      {...props}
      data-slot="drawer-header"
      class={cn("flex shrink-0 flex-col gap-1 p-4 pb-0 text-center sm:text-start", classAttribute, className)}
    />
  );
}

export function DrawerFooter({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return (
    <div
      {...props}
      data-slot="drawer-footer"
      class={cn(
        "mt-auto flex shrink-0 flex-col gap-2 p-4 pt-0 [[data-slot=drawer-header]+&]:pt-4",
        classAttribute,
        className,
      )}
    />
  );
}

export function DrawerTitle({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["h2"]) {
  const drawer = useDrawer();
  return (
    <h2
      {...props}
      id={props.id ?? drawer.titleId}
      data-slot="drawer-title"
      class={cn("text-base font-medium", classAttribute, className)}
    />
  );
}

export function DrawerDescription({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["p"]) {
  const drawer = useDrawer();
  return (
    <p
      {...props}
      id={props.id ?? drawer.descriptionId}
      data-slot="drawer-description"
      class={cn("text-sm text-balance text-muted-foreground", classAttribute, className)}
    />
  );
}
