import { batch, useSignal, useSignalEffect, type Signal } from "@preact/signals";
import { createContext, type ComponentChildren, type JSX } from "preact";
import { useCallback, useContext, useLayoutEffect, useRef } from "preact/hooks";
import { ChevronDown } from "../../lib/icons";
import { cn } from "../../lib/utils";
import { Button, type ButtonProps } from "./button";

export type MessageScrollerDirection = "start" | "end";
export type MessageScrollerScrollOptions = {
  behavior?: ScrollBehavior;
  align?: "start" | "center" | "end" | "nearest";
  scrollMargin?: number;
};
export type MessageScrollerScrollable = { start: boolean; end: boolean };
export type MessageScrollerVisibility = { currentAnchorId: string | null; visibleMessageIds: readonly string[] };

type MessageScrollerCommands = {
  scrollToStart: (options?: MessageScrollerScrollOptions) => boolean;
  scrollToEnd: (options?: MessageScrollerScrollOptions) => boolean;
  scrollToMessage: (id: string, options?: MessageScrollerScrollOptions) => boolean;
};

type ScrollerContext = MessageScrollerCommands & {
  viewport: Signal<HTMLDivElement | null>;
  content: Signal<HTMLDivElement | null>;
  spacer: Signal<HTMLDivElement | null>;
  pending: Signal<boolean>;
  scrollable: Signal<MessageScrollerScrollable>;
  visibility: Signal<MessageScrollerVisibility>;
  visibilityConsumers: Signal<number>;
};

const Context = createContext<ScrollerContext | null>(null);
function useScroller() {
  const value = useContext(Context);
  if (value === null) throw new Error("Render scroll controls inside MessageScrollerProvider.");
  return value;
}

export function useMessageScroller(): MessageScrollerCommands {
  const { scrollToStart, scrollToEnd, scrollToMessage } = useScroller();
  return { scrollToStart, scrollToEnd, scrollToMessage };
}

export function useMessageScrollerScrollable() {
  return useScroller().scrollable.value;
}

export function useMessageScrollerVisibility() {
  const { visibility, visibilityConsumers } = useScroller();
  useLayoutEffect(() => {
    visibilityConsumers.value += 1;
    return () => { visibilityConsumers.value -= 1; };
  }, [visibilityConsumers]);
  return visibility.value;
}

export type MessageScrollerProviderProps = {
  children?: ComponentChildren;
  autoScroll?: boolean;
  defaultScrollPosition?: MessageScrollerDirection | "last-anchor";
  scrollEdgeThreshold?: number;
  scrollPreviousItemPeek?: number;
  scrollMargin?: number;
};

function behaviorFor(value: ScrollBehavior | undefined): ScrollBehavior {
  if (value === "smooth" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "smooth";
  return "instant";
}

function offset(element: HTMLElement, viewport: HTMLElement): number {
  return viewport.scrollTop + element.getBoundingClientRect().top - viewport.getBoundingClientRect().top - viewport.clientTop;
}

function lastAnchor(rows: readonly HTMLElement[], start = 0): HTMLElement | undefined {
  for (let index = rows.length - 1; index >= start; index -= 1) {
    const row = rows[index];
    if (row?.hasAttribute("data-scroll-anchor")) return row;
  }
  return undefined;
}

type Bookmark = { node: HTMLElement; position: number };
type Target = { id: string; options: MessageScrollerScrollOptions };
type Reader = {
  rows: HTMLElement[];
  bookmark: Bookmark | null;
  pinned: boolean;
  anchored: HTMLElement | null;
  initialized: boolean;
  settling: boolean;
  target: Target | null;
};

export function MessageScrollerProvider({
  children, autoScroll = true, defaultScrollPosition = "start",
  scrollEdgeThreshold = 8, scrollPreviousItemPeek = 64, scrollMargin = 0,
}: MessageScrollerProviderProps) {
  const viewport = useSignal<HTMLDivElement | null>(null);
  const content = useSignal<HTMLDivElement | null>(null);
  const spacer = useSignal<HTMLDivElement | null>(null);
  const pending = useSignal(defaultScrollPosition !== "start");
  const scrollable = useSignal<MessageScrollerScrollable>({ start: false, end: false });
  const visibility = useSignal<MessageScrollerVisibility>({ currentAnchorId: null, visibleMessageIds: [] });
  const visibilityConsumers = useSignal(0);
  const reader = useRef<Reader>({ rows: [], bookmark: null, pinned: false, anchored: null, initialized: false, settling: false, target: null });
  const config = useRef({ autoScroll, defaultScrollPosition, scrollEdgeThreshold, scrollPreviousItemPeek, scrollMargin });
  config.current = { autoScroll, defaultScrollPosition, scrollEdgeThreshold, scrollPreviousItemPeek, scrollMargin };

  const clearSpacer = () => {
    const tail = spacer.peek();
    if (tail) tail.style.height = "0px";
  };
  const scrollToEdge = (edge: MessageScrollerDirection, options?: MessageScrollerScrollOptions) => {
    const view = viewport.peek();
    if (!view) return false;
    const state = reader.current;
    state.anchored = null;
    state.pinned = edge === "end";
    clearSpacer();
    const behavior = behaviorFor(options?.behavior);
    state.settling = behavior === "smooth";
    view.scrollTo({ top: edge === "end" ? view.scrollHeight : 0, behavior });
    return true;
  };
  const scrollToMessage = (id: string, options: MessageScrollerScrollOptions = {}) => {
    const view = viewport.peek();
    const state = reader.current;
    const row = state.rows.find((node) => node.dataset["messageId"] === id);
    if (!view || !row) {
      if (state.rows.length !== 0) return false;
      state.target = { id, options };
      return true;
    }
    state.anchored = null;
    state.pinned = false;
    clearSpacer();
    const top = offset(row, view);
    const margin = options.scrollMargin ?? config.current.scrollMargin;
    const height = row.getBoundingClientRect().height;
    let target = top - margin;
    if (options.align === "center") target = top - (view.clientHeight - height) / 2;
    if (options.align === "end") target = top + height - view.clientHeight + margin;
    if (options.align === "nearest") {
      if (top >= view.scrollTop + margin && top + height <= view.scrollTop + view.clientHeight - margin) return true;
      if (top > view.scrollTop) target = top + height - view.clientHeight + margin;
    }
    const behavior = behaviorFor(options.behavior);
    state.settling = behavior === "smooth";
    view.scrollTo({ top: target, behavior });
    return true;
  };

  useSignalEffect(() => {
    const view = viewport.value;
    const body = content.value;
    const tail = spacer.value;
    if (!view || !body || !tail) return;
    const state = reader.current;
    state.rows = [];
    state.bookmark = null;
    state.initialized = false;
    state.anchored = null;
    state.pinned = false;
    state.settling = false;
    pending.value = config.current.defaultScrollPosition !== "start";
    let frame = 0;
    let layoutFrame = 0;
    let rowsDirty = true;

    const measure = () => {
      const edge = config.current.scrollEdgeThreshold;
      const top = view.scrollTop;
      const bottom = top + view.clientHeight;
      const end = view.scrollHeight - bottom > edge;
      const start = top > edge;
      const previous = scrollable.peek();
      if (previous.start !== start || previous.end !== end) scrollable.value = { start, end };
      const track = visibilityConsumers.peek() > 0;
      const preserve = view.dataset["preservePrepend"] !== "false";
      if (!track && !preserve) return;

      const frameTop = view.getBoundingClientRect().top + view.clientTop;
      const frameBottom = frameTop + view.clientHeight;
      let lo = 0;
      let hi = state.rows.length;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        const row = state.rows[mid];
        if (row && row.getBoundingClientRect().bottom <= frameTop) lo = mid + 1;
        else hi = mid;
      }
      const first = state.rows[lo];
      state.bookmark = first ? { node: first, position: first.getBoundingClientRect().top - frameTop } : null;
      if (!track) return;

      const ids: string[] = [];
      for (let i = lo; i < state.rows.length; i += 1) {
        const row = state.rows[i];
        if (!row || row.getBoundingClientRect().top >= frameBottom) break;
        if (row.dataset["messageId"]) ids.push(row.dataset["messageId"]);
      }
      let anchorId: string | null = null;
      for (let i = Math.min(lo, state.rows.length - 1); i >= 0; i -= 1) {
        const row = state.rows[i];
        if (row?.hasAttribute("data-scroll-anchor")) { anchorId = row.dataset["messageId"] ?? null; break; }
      }
      const prior = visibility.peek();
      if (prior.currentAnchorId !== anchorId || prior.visibleMessageIds.length !== ids.length ||
        ids.some((id, index) => prior.visibleMessageIds[index] !== id)) {
        visibility.value = { currentAnchorId: anchorId, visibleMessageIds: ids };
      }
    };

    const pinAnchor = (row: HTMLElement) => {
      const top = offset(row, view) - config.current.scrollMargin - config.current.scrollPreviousItemPeek;
      const beforeTail = offset(tail, view);
      const minimum = view.clientHeight + Math.max(0, top) - beforeTail;
      const height = Math.max(0, Math.ceil(minimum));
      tail.style.height = `${height}px`;
      if (height === 0) { state.anchored = null; state.pinned = true; }
      view.scrollTo({ top, behavior: "instant" });
    };

    const layout = () => {
      const previous = state.rows;
      const rows = rowsDirty ? [...body.querySelectorAll<HTMLElement>(":scope > [data-slot=message-scroller-item]")] : previous;
      rowsDirty = false;
      const bookmark = state.bookmark;
      state.rows = rows;
      const first = previous[0];
      const last = previous.at(-1);
      const lastIndex = last ? rows.indexOf(last) : -1;
      const newAnchor = lastIndex >= 0 ? lastAnchor(rows, lastIndex + 1) : undefined;
      if (!state.initialized && rows.length) {
        state.initialized = true;
        const position = config.current.defaultScrollPosition;
        const anchor = position === "last-anchor" ? lastAnchor(rows) : undefined;
        if (anchor) { state.anchored = anchor; pinAnchor(anchor); }
        else if (position !== "start") { state.pinned = true; view.scrollTo({ top: view.scrollHeight, behavior: "instant" }); }
        else state.pinned = view.scrollHeight - view.clientHeight <= config.current.scrollEdgeThreshold;
        pending.value = false;
      } else if (newAnchor && (state.pinned || state.anchored)) {
        state.anchored = newAnchor;
        pinAnchor(newAnchor);
      } else if (state.anchored && rows.includes(state.anchored)) {
        pinAnchor(state.anchored);
      } else if (config.current.autoScroll && state.pinned && !state.settling) {
        view.scrollTo({ top: view.scrollHeight, behavior: "instant" });
      } else if (view.dataset["preservePrepend"] !== "false" && first && first !== rows[0] && bookmark && rows.includes(bookmark.node)) {
        view.scrollTo({ top: offset(bookmark.node, view) - bookmark.position, behavior: "instant" });
      }
      if (state.target && state.rows.length) {
        const target = state.target;
        state.target = null;
        scrollToMessage(target.id, target.options);
      }
      batch(measure);
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!state.anchored && !state.settling) state.pinned = view.scrollHeight - view.clientHeight - view.scrollTop <= config.current.scrollEdgeThreshold;
        batch(measure);
      });
    };
    const endScroll = () => { state.settling = false; onScroll(); };
    const userScroll = () => {
      state.settling = false;
      state.pinned = view.scrollHeight - view.clientHeight - view.scrollTop <= config.current.scrollEdgeThreshold;
      state.anchored = null;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.target === view && ["ArrowDown", "ArrowUp", "Home", "End", "PageDown", "PageUp", " "].includes(event.key)) userScroll();
    };
    const onPointer = (event: PointerEvent) => { if (event.target === view) userScroll(); };
    const scheduleLayout = () => {
      if (layoutFrame !== 0) return;
      layoutFrame = requestAnimationFrame(() => { layoutFrame = 0; layout(); });
    };
    const resize = new ResizeObserver(scheduleLayout);
    const mutation = new MutationObserver(() => { rowsDirty = true; scheduleLayout(); });
    resize.observe(view);
    resize.observe(body);
    mutation.observe(body, { childList: true });
    view.addEventListener("scroll", onScroll, { passive: true });
    view.addEventListener("scrollend", endScroll);
    view.addEventListener("wheel", userScroll, { passive: true });
    view.addEventListener("touchmove", userScroll, { passive: true });
    view.addEventListener("pointerdown", onPointer);
    view.addEventListener("keydown", onKey);
    layout();
    const stopVisibility = visibilityConsumers.subscribe((count) => { if (count > 0) measure(); });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(layoutFrame);
      stopVisibility();
      resize.disconnect();
      mutation.disconnect();
      view.removeEventListener("scroll", onScroll);
      view.removeEventListener("scrollend", endScroll);
      view.removeEventListener("wheel", userScroll);
      view.removeEventListener("touchmove", userScroll);
      view.removeEventListener("pointerdown", onPointer);
      view.removeEventListener("keydown", onKey);
    };
  });

  return <Context.Provider value={{ viewport, content, spacer, pending, scrollable, visibility, visibilityConsumers, scrollToStart: (options) => scrollToEdge("start", options), scrollToEnd: (options) => scrollToEdge("end", options), scrollToMessage }}>{children}</Context.Provider>;
}

export function MessageScroller({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  const { scrollable } = useScroller();
  const { start, end } = scrollable.value;
  const direction = start ? end ? "both" : "start" : end ? "end" : undefined;
  return <div {...props} data-slot="message-scroller" data-scrollable={direction} class={cn("relative flex size-full min-h-0 flex-col overflow-hidden", classAttribute, className)} />;
}

export function MessageScrollerViewport({
  class: classAttribute, className, preserveScrollOnPrepend = true, ...props
}: JSX.IntrinsicElements["div"] & { preserveScrollOnPrepend?: boolean }) {
  const { viewport, pending } = useScroller();
  const bindViewport = useCallback((node: HTMLDivElement | null) => { viewport.value = node; }, [viewport]);
  return <div
    tabIndex={0} {...props} ref={bindViewport} data-slot="message-scroller-viewport"
    data-pending-scroll={pending.value ? "" : undefined} data-preserve-prepend={preserveScrollOnPrepend}
    class={cn("size-full overflow-y-auto overscroll-contain [scrollbar-gutter:stable] scroll-fade-b data-[pending-scroll]:invisible", preserveScrollOnPrepend && "[overflow-anchor:none]", classAttribute, className)}
  />;
}

export function MessageScrollerContent({
  class: classAttribute, className, children, ...props
}: JSX.IntrinsicElements["div"]) {
  const { content, spacer } = useScroller();
  const bindContent = useCallback((node: HTMLDivElement | null) => { content.value = node; }, [content]);
  const bindSpacer = useCallback((node: HTMLDivElement | null) => { spacer.value = node; }, [spacer]);
  return <div {...props} ref={bindContent} data-slot="message-scroller-content" class={cn("relative flex min-h-full flex-col", classAttribute, className)}>
    {children}<div ref={bindSpacer} aria-hidden="true" class="pointer-events-none shrink-0" />
  </div>;
}

export function MessageScrollerItem({
  messageId, scrollAnchor = false, class: classAttribute, className, ...props
}: JSX.IntrinsicElements["div"] & { messageId?: string; scrollAnchor?: boolean }) {
  return <div {...props} data-slot="message-scroller-item" data-message-id={messageId} data-scroll-anchor={scrollAnchor ? "" : undefined} class={cn("min-w-0 shrink-0", classAttribute, className)} />;
}

export function MessageScrollerButton({
  direction = "end", behavior = "smooth", size = "icon-sm", variant = "secondary",
  onClick, children, class: classAttribute, className, ...props
}: ButtonProps & { direction?: MessageScrollerDirection; behavior?: ScrollBehavior }) {
  const { scrollable, scrollToStart, scrollToEnd } = useScroller();
  const active = scrollable.value[direction];
  return <Button
    {...props} aria-label={props["aria-label"] ?? (direction === "end" ? "Scroll to end" : "Scroll to start")}
    data-slot="message-scroller-button" data-direction={direction} data-active={active}
    aria-hidden={!active || undefined} tabIndex={active ? props.tabIndex : -1} disabled={!active || props.disabled}
    type="button" size={size} variant={variant}
    className={cn("absolute left-1/2 z-10 -translate-x-1/2 rounded-full shadow-sm motion-safe:transition-opacity data-[active=false]:pointer-events-none data-[active=false]:opacity-0", direction === "end" ? "bottom-3" : "top-3", classAttribute, className)}
    onClick={(event) => {
      if (typeof onClick === "function") onClick(event);
      if (event.defaultPrevented) return;
      if (direction === "end") scrollToEnd({ behavior });
      else scrollToStart({ behavior });
    }}
  >{children ?? <ChevronDown class={direction === "start" ? "rotate-180" : undefined} />}</Button>;
}
