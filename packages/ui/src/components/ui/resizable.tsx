import { useSignal, type Signal } from "@preact/signals";
import { createContext, type JSX } from "preact";
import { useContext, useId, useLayoutEffect, useRef } from "preact/hooks";
import { cn } from "../../lib/utils";

type Orientation = "horizontal" | "vertical";
type Size = number | `${number}%`;
type ContextValue = { orientation: Orientation; sizes: Signal<Readonly<Record<string, number>>> };
const Context = createContext<ContextValue | null>(null);

function useResizeGroup() {
  const group = useContext(Context);
  if (group === null) throw new Error("Use ResizablePanel and ResizableHandle inside ResizablePanelGroup.");
  return group;
}

type DivProps = JSX.IntrinsicElements["div"];
export type ResizablePanelGroupProps = DivProps & {
  orientation?: Orientation;
  sizes?: Signal<Readonly<Record<string, number>>>;
};

export function ResizablePanelGroup({
  class: classAttribute,
  className,
  orientation = "horizontal",
  sizes,
  ...props
}: ResizablePanelGroupProps) {
  const internalSizes = useSignal<Readonly<Record<string, number>>>({});
  return (
    <Context.Provider value={{ orientation, sizes: sizes ?? internalSizes }}>
      <div
        {...props}
        data-slot="resizable-panel-group"
        data-orientation={orientation}
        class={cn(
          "flex size-full min-w-0 overflow-hidden data-[orientation=vertical]:flex-col",
          classAttribute,
          className,
        )}
      />
    </Context.Provider>
  );
}

function percent(size: Size | undefined, fallback: number) {
  const parsed = size === undefined ? fallback : typeof size === "number" ? size : Number.parseFloat(size);
  return Number.isFinite(parsed) ? Math.max(0, Math.min(100, parsed)) : fallback;
}

export type ResizablePanelProps = Omit<DivProps, "style" | "id"> & {
  id?: string;
  defaultSize?: Size;
  minSize?: Size;
  maxSize?: Size;
  style?: JSX.CSSProperties;
};

export function ResizablePanel({
  class: classAttribute,
  className,
  id: suppliedId,
  defaultSize,
  minSize,
  maxSize,
  style,
  ...props
}: ResizablePanelProps) {
  const group = useResizeGroup();
  const generatedId = useId();
  const id = suppliedId ?? generatedId;
  const size = group.sizes.value[id];
  const minimum = percent(minSize, 0);
  const maximum = Math.max(minimum, percent(maxSize, 100));
  const initial =
    defaultSize === undefined ? undefined : Math.max(minimum, Math.min(maximum, percent(defaultSize, minimum)));
  const axis = group.orientation === "horizontal" ? "Width" : "Height";

  return (
    <div
      {...props}
      id={id}
      data-slot="resizable-panel"
      data-min={minimum}
      data-max={maximum}
      class={cn("overflow-hidden", classAttribute, className)}
      style={{
        ...style,
        minWidth: axis === "Width" ? `${minimum}%` : 0,
        minHeight: axis === "Height" ? `${minimum}%` : 0,
        maxWidth: axis === "Width" && maximum < 100 ? `${maximum}%` : undefined,
        maxHeight: axis === "Height" && maximum < 100 ? `${maximum}%` : undefined,
        flex: size === undefined ? (initial === undefined ? "1 1 0" : `0 1 ${initial}%`) : `0 1 ${size}%`,
      }}
    />
  );
}

type Pair = {
  before: HTMLElement;
  after: HTMLElement;
  start: number;
  total: number;
  minimum: number;
  maximum: number;
  pixels: number;
  reverse: boolean;
};

type Drag = { id: number; coordinate: number; pair: Pair };

function measurePair(handle: HTMLElement, orientation: Orientation): Pair | undefined {
  const { previousElementSibling: before, nextElementSibling: after, parentElement } = handle;
  if (parentElement === null || !(before instanceof HTMLElement) || !(after instanceof HTMLElement)) return;
  if (before.dataset["slot"] !== "resizable-panel" || after.dataset["slot"] !== "resizable-panel") return;
  const horizontal = orientation === "horizontal";
  const pixels = horizontal ? parentElement.clientWidth : parentElement.clientHeight;
  if (pixels === 0) return;
  const extent = (panel: HTMLElement) =>
    ((horizontal ? panel.getBoundingClientRect().width : panel.getBoundingClientRect().height) / pixels) * 100;
  const start = extent(before);
  const total = start + extent(after);
  const minimum = Math.max(Number(before.dataset["min"] ?? 0), total - Number(after.dataset["max"] ?? 100));
  const maximum = Math.max(
    minimum,
    Math.min(Number(before.dataset["max"] ?? 100), total - Number(after.dataset["min"] ?? 0)),
  );
  return {
    before,
    after,
    start,
    total,
    minimum,
    maximum,
    pixels,
    reverse: horizontal && getComputedStyle(parentElement).direction === "rtl",
  };
}

export type ResizableHandleProps = DivProps & { withHandle?: boolean; disabled?: boolean; step?: number };

export function ResizableHandle({
  class: classAttribute,
  className,
  withHandle = false,
  disabled = false,
  step = 5,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  onKeyDown,
  onFocus,
  children,
  ...props
}: ResizableHandleProps) {
  const group = useResizeGroup();
  const horizontal = group.orientation === "horizontal";
  const drag = useRef<Drag | null>(null);
  const element = useRef<HTMLDivElement>(null);
  const aria = useSignal<(Pick<Pair, "start" | "minimum" | "maximum"> & { controls: string }) | null>(null);
  const coordinate = (event: PointerEvent) => (horizontal ? event.clientX : event.clientY);

  const record = (pair: Pair, start = pair.start) => {
    aria.value = { start, minimum: pair.minimum, maximum: pair.maximum, controls: pair.before.id };
  };

  useLayoutEffect(() => {
    if (element.current === null) return;
    const pair = measurePair(element.current, group.orientation);
    if (pair !== undefined) record(pair);
  }, [group.orientation]);

  const resize = (pair: Pair, requested: number) => {
    const next = Math.max(pair.minimum, Math.min(pair.maximum, requested));
    if (pair.start === next && group.sizes.peek()[pair.before.id] === undefined) return;
    group.sizes.value = { ...group.sizes.peek(), [pair.before.id]: next, [pair.after.id]: pair.total - next };
    record(pair, next);
  };

  return (
    <div
      {...props}
      role="separator"
      tabIndex={disabled ? -1 : (props.tabIndex ?? 0)}
      aria-orientation={horizontal ? "vertical" : "horizontal"}
      aria-disabled={disabled || undefined}
      aria-valuenow={aria.value === null ? undefined : Math.round(aria.value.start)}
      aria-valuemin={aria.value === null ? undefined : Math.round(aria.value.minimum)}
      aria-valuemax={aria.value === null ? undefined : Math.round(aria.value.maximum)}
      aria-controls={aria.value?.controls}
      data-slot="resizable-handle"
      ref={element}
      class={cn(
        "relative flex shrink-0 touch-none items-center justify-center bg-border select-none outline-none after:absolute focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring",
        horizontal
          ? "w-px cursor-col-resize after:inset-y-0 after:-inset-x-1"
          : "h-px w-full cursor-row-resize after:-inset-y-1 after:inset-x-0",
        disabled && "cursor-default",
        classAttribute,
        className,
      )}
      onFocus={(event) => {
        const pair = measurePair(event.currentTarget, group.orientation);
        if (pair !== undefined) record(pair);
        onFocus?.(event);
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (disabled || event.defaultPrevented || event.button !== 0 || drag.current !== null) return;
        const handle = event.currentTarget;
        const pair = measurePair(handle, group.orientation);
        if (pair === undefined) return;
        event.preventDefault();
        handle.focus();
        drag.current = { id: event.pointerId, coordinate: coordinate(event), pair };
        handle.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        const active = drag.current;
        if (disabled || event.defaultPrevented || active?.id !== event.pointerId) return;
        const delta =
          ((coordinate(event) - active.coordinate) / active.pair.pixels) * 100 * (active.pair.reverse ? -1 : 1);
        resize(active.pair, active.pair.start + delta);
      }}
      onPointerUp={(event) => {
        if (drag.current?.id === event.pointerId) drag.current = null;
        onPointerUp?.(event);
      }}
      onPointerCancel={(event) => {
        if (drag.current?.id === event.pointerId) drag.current = null;
        onPointerCancel?.(event);
      }}
      onLostPointerCapture={(event) => {
        if (drag.current?.id === event.pointerId) drag.current = null;
        onLostPointerCapture?.(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (disabled || event.defaultPrevented) return;
        const pair = measurePair(event.currentTarget, group.orientation);
        if (pair === undefined) return;
        const increase = horizontal ? "ArrowRight" : "ArrowDown";
        const decrease = horizontal ? "ArrowLeft" : "ArrowUp";
        let next: number;
        if (event.key === "Home") next = pair.minimum;
        else if (event.key === "End") next = pair.maximum;
        else if (event.key === increase || event.key === decrease) {
          const direction = (event.key === increase ? 1 : -1) * (pair.reverse ? -1 : 1);
          next = pair.start + direction * step * (event.shiftKey ? 2 : 1);
        } else return;
        event.preventDefault();
        resize(pair, next);
      }}
    >
      {withHandle && (
        <span
          aria-hidden="true"
          class={cn(
            "pointer-events-none relative z-10 rounded-sm border bg-border",
            horizontal ? "h-4 w-3" : "h-3 w-4",
          )}
        />
      )}
      {children}
    </div>
  );
}
