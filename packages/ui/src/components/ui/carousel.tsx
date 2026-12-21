import { createContext, type JSX, type RefObject } from "preact";
import { useContext, useEffect, useRef } from "preact/hooks";
import { useSignal, type Signal } from "@preact/signals";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "../../lib/icons";
import { cn } from "../../lib/utils";
import { Button, type ButtonProps } from "./button";

type Orientation = "horizontal" | "vertical";
type CarouselState = {
  viewport: RefObject<HTMLDivElement>;
  orientation: Orientation;
  active: Signal<number>;
  count: Signal<number>;
  hasNext: Signal<boolean>;
  loop: boolean;
  go: (step: number) => void;
  update: () => void;
};
const CarouselContext = createContext<CarouselState | null>(null);
const scrollFrames = new WeakMap<HTMLElement, number>();

function cancelScrollAnimation(viewport: HTMLElement) {
  const frame = scrollFrames.get(viewport);
  if (frame !== undefined) cancelAnimationFrame(frame);
  scrollFrames.delete(viewport);
  viewport.removeAttribute("data-animating");
}

function animateScroll(viewport: HTMLElement, orientation: Orientation, delta: number) {
  cancelScrollAnimation(viewport);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(delta) < 1) {
    viewport.scrollBy(orientation === "vertical" ? { top: delta, behavior: "instant" } : { left: delta, behavior: "instant" });
    return;
  }
  const property = orientation === "vertical" ? "scrollTop" : "scrollLeft";
  const start = viewport[property];
  const destination = start + delta;
  const began = performance.now();
  viewport.setAttribute("data-animating", "");
  const step = (now: number) => {
    if (!viewport.isConnected || !viewport.hasAttribute("data-animating")) return;
    const progress = Math.min(1, (now - began) / 420);
    const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
    viewport[property] = start + (destination - start) * eased;
    if (progress < 1) scrollFrames.set(viewport, requestAnimationFrame(step));
    else {
      viewport[property] = destination;
      scrollFrames.delete(viewport);
      void viewport.offsetWidth;
      viewport.removeAttribute("data-animating");
    }
  };
  scrollFrames.set(viewport, requestAnimationFrame(step));
}

function useCarousel() {
  const state = useContext(CarouselContext);
  if (state === null) throw new Error("Carousel parts need a Carousel.");
  return state;
}

type CarouselProps = JSX.IntrinsicElements["section"] & {
  orientation?: Orientation;
  loop?: boolean;
  onIndexChange?: (index: number) => void;
};

function slides(viewport: HTMLElement) {
  return Array.from(viewport.querySelectorAll<HTMLElement>(":scope > [data-slot=carousel-item]"));
}

function offset(viewport: HTMLElement, item: HTMLElement, orientation: Orientation): number {
  const bounds = viewport.getBoundingClientRect();
  const slide = item.getBoundingClientRect();
  if (orientation === "vertical") return slide.top - bounds.top;
  return getComputedStyle(viewport).direction === "rtl" ? slide.right - bounds.right : slide.left - bounds.left;
}

function nearestSlide(viewport: HTMLElement, orientation: Orientation) {
  return slides(viewport).reduce<{ item: HTMLElement; delta: number; distance: number } | undefined>((nearest, item) => {
    const delta = offset(viewport, item, orientation);
    const distance = Math.abs(delta);
    return nearest === undefined || distance < nearest.distance ? { item, delta, distance } : nearest;
  }, undefined);
}

function atLogicalStart(viewport: HTMLElement, orientation: Orientation) {
  const first = slides(viewport)[0];
  return first !== undefined && Math.abs(offset(viewport, first, orientation)) < 2;
}

function atPhysicalEnd(viewport: HTMLElement, orientation: Orientation) {
  const last = slides(viewport).at(-1);
  if (last === undefined) return true;
  const bounds = viewport.getBoundingClientRect();
  const slide = last.getBoundingClientRect();
  const rtl = getComputedStyle(viewport).direction === "rtl";
  return orientation === "vertical" ? slide.bottom <= bounds.bottom + 2
    : rtl ? slide.left >= bounds.left - 2 : slide.right <= bounds.right + 2;
}

function rotateSlides(viewport: HTMLElement, orientation: Orientation, direction: "next" | "previous") {
  const items = slides(viewport);
  if (items.length < 2) return false;
  const anchor = nearestSlide(viewport, orientation)?.item;
  const before = anchor?.getBoundingClientRect();
  if (!anchor || !before) return false;
  viewport.setAttribute("data-reordering", "");
  if (direction === "next") viewport.append(items[0]!);
  else viewport.prepend(items.at(-1)!);
  const after = anchor.getBoundingClientRect();
  const adjustment = orientation === "vertical" ? after.top - before.top : after.left - before.left;
  if (adjustment !== 0) {
    viewport.scrollBy(orientation === "vertical"
      ? { top: adjustment, behavior: "instant" }
      : { left: adjustment, behavior: "instant" });
  }
  void viewport.offsetWidth;
  viewport.removeAttribute("data-reordering");
  return true;
}

export function Carousel({ orientation = "horizontal", loop = false, onIndexChange, onKeyDown, class: classes, className, children, ...props }: CarouselProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const active = useSignal(0);
  const count = useSignal(0);
  const hasNext = useSignal(false);
  const onChange = useRef(onIndexChange);
  const updateRef = useRef<(() => void) | undefined>(undefined);
  const scrollTimer = useRef<number | undefined>(undefined);
  const userScroll = useRef(false);
  const scrollChanged = useRef(false);
  onChange.current = onIndexChange;
  useEffect(() => {
    const element = viewport.current;
    if (element === null) return;
    function update() {
      if (element === null) return;
      const items = slides(element);
      items.forEach((item, index) => {
        if (item.dataset["carouselIndex"] === undefined) item.dataset["carouselIndex"] = String(index);
      });
      count.value = items.length;
      const last = items.at(-1)?.getBoundingClientRect();
      const bounds = element.getBoundingClientRect();
      const rtl = getComputedStyle(element).direction === "rtl";
      hasNext.value = last !== undefined && (orientation === "vertical" ? last.bottom > bounds.bottom + 2 : rtl ? last.left < bounds.left - 2 : last.right > bounds.right + 2);
      let nearest = 0;
      let distance = Number.POSITIVE_INFINITY;
      for (const [index, item] of items.entries()) {
        const delta = Math.abs(offset(element, item, orientation));
        if (delta >= distance) continue;
        nearest = index;
        distance = delta;
      }
      const logicalIndex = Number(items[nearest]?.dataset["carouselIndex"] ?? nearest);
      if (active.peek() !== logicalIndex) {
        active.value = logicalIndex;
        onChange.current?.(logicalIndex);
      }
    }
    updateRef.current = update;
    const sizes = new ResizeObserver(update);
    const children = new MutationObserver(update);
    sizes.observe(element);
    children.observe(element, { childList: true });
    const finishScroll = () => {
      window.clearTimeout(scrollTimer.current);
      if (!loop || element.hasAttribute("data-reordering") || element.hasAttribute("data-dragging") || element.hasAttribute("data-animating")) return;
      if (element.hasAttribute("data-pointer-dragged")) {
        userScroll.current = false;
        scrollChanged.current = false;
        return;
      }
      if (!userScroll.current || !scrollChanged.current) {
        userScroll.current = false;
        scrollChanged.current = false;
        return;
      }
      userScroll.current = false;
      scrollChanged.current = false;
      const items = slides(element);
      const last = items.at(-1);
      if (!last) return;
      const canScroll = orientation === "vertical"
        ? element.scrollHeight > element.clientHeight + 2
        : element.scrollWidth > element.clientWidth + 2;
      const atEnd = atPhysicalEnd(element, orientation);
      if (!canScroll) return;
      if (atEnd) rotateSlides(element, orientation, "next");
      else if (atLogicalStart(element, orientation)) rotateSlides(element, orientation, "previous");
      update();
    };
    const onScroll = () => {
      if (userScroll.current) scrollChanged.current = true;
      update();
      if (!loop || element.hasAttribute("data-reordering") || element.hasAttribute("data-pointer-dragged")) return;
      window.clearTimeout(scrollTimer.current);
      scrollTimer.current = window.setTimeout(finishScroll, 220);
    };
    const onScrollEnd = () => finishScroll();
    const onPointerDown = () => { cancelScrollAnimation(element); element.removeAttribute("data-pointer-dragged"); userScroll.current = true; scrollChanged.current = false; };
    const onPointerEnd = () => {
      if (scrollChanged.current) {
        window.clearTimeout(scrollTimer.current);
        scrollTimer.current = window.setTimeout(finishScroll, 220);
      } else userScroll.current = false;
    };
    const onWheel = (event: WheelEvent) => {
      if (!loop) return;
      const rtl = getComputedStyle(element).direction === "rtl";
      const delta = orientation === "vertical" ? event.deltaY : (event.deltaX || (event.shiftKey ? event.deltaY : 0)) * (rtl ? -1 : 1);
      if (delta === 0) return;
      const step = delta > 0 ? 1 : -1;
      const atEdge = step > 0 ? !hasNext.peek() : atLogicalStart(element, orientation);
      if (atEdge) {
        event.preventDefault();
        userScroll.current = false;
        scrollChanged.current = false;
        go(step);
      } else {
        cancelScrollAnimation(element);
        userScroll.current = true;
      }
    };
    element.addEventListener("scroll", onScroll, { passive: true });
    element.addEventListener("scrollend", onScrollEnd);
    element.addEventListener("pointerdown", onPointerDown);
    element.addEventListener("pointerup", onPointerEnd);
    element.addEventListener("pointercancel", onPointerEnd);
    element.addEventListener("wheel", onWheel, { passive: false });
    update();
    return () => {
      sizes.disconnect();
      children.disconnect();
      element.removeEventListener("scroll", onScroll);
      element.removeEventListener("scrollend", onScrollEnd);
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("pointerup", onPointerEnd);
      element.removeEventListener("pointercancel", onPointerEnd);
      element.removeEventListener("wheel", onWheel);
      window.clearTimeout(scrollTimer.current);
      cancelScrollAnimation(element);
      updateRef.current = undefined;
      userScroll.current = false;
      scrollChanged.current = false;
    };
  }, [active, count, hasNext, orientation]);

  function go(step: number) {
    const element = viewport.current;
    if (element === null) return;
    let items = slides(element);
    const size = items.length;
    if (size === 0) return;
    if (loop && step > 0 && !hasNext.peek() && !atLogicalStart(element, orientation)) {
      rotateSlides(element, orientation, "next");
      updateRef.current?.();
      items = slides(element);
    } else if (loop && step < 0 && atLogicalStart(element, orientation)) {
      rotateSlides(element, orientation, "previous");
      updateRef.current?.();
      items = slides(element);
    }
    const current = nearestSlide(element, orientation)?.item;
    const position = current === undefined ? 0 : items.indexOf(current);
    const index = position + step;
    const item = loop ? items[(index + size) % size] : items[Math.min(size - 1, Math.max(0, index))];
    if (item === undefined) return;
    const delta = offset(element, item, orientation);
    animateScroll(element, orientation, delta);
  }

  const state: CarouselState = {
    viewport, orientation, active, count, hasNext, loop, go,
    update: () => updateRef.current?.(),
  };

  return (
    <CarouselContext.Provider value={state}>
      <section data-slot="carousel" aria-roledescription="carousel" class={cn("relative", classes, className)} {...props} onKeyDown={(event) => {
        if (typeof onKeyDown === "function") onKeyDown(event);
        if (event.defaultPrevented || event.target !== viewport.current) return;
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const steps = orientation === "vertical" ? { ArrowUp: -1, ArrowDown: 1 } : { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1 };
        const step = Object.entries(steps).find(([key]) => key === event.key)?.[1];
        if (step !== undefined) { event.preventDefault(); go(step); }
      }}>{children}</section>
    </CarouselContext.Provider>
  );
}

export function CarouselContent({
  class: classes, className, onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onLostPointerCapture,
  onPointerLeave, onClickCapture, onDragStart, ...props
}: JSX.IntrinsicElements["div"]) {
  const { viewport, orientation, loop, update } = useCarousel();
  const drag = useRef<{ id: number; origin: number; scroll: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const vertical = orientation === "vertical";
  const coordinate = (event: PointerEvent) => vertical ? event.clientY : event.clientX;
  const finish = (element: HTMLDivElement, id: number) => {
    const gesture = drag.current;
    if (!gesture || gesture.id !== id) return;
    drag.current = null;
    if (!gesture.moved) return;
    const nearest = slides(element).reduce<{ distance: number; delta: number } | undefined>((current, item) => {
      const delta = offset(element, item, orientation);
      const distance = Math.abs(delta);
      return current === undefined || distance < current.distance ? { delta, distance } : current;
    }, undefined);
    const destination = (vertical ? element.scrollTop : element.scrollLeft) + (nearest?.delta ?? 0);
    element.removeAttribute("data-dragging");
    element.setAttribute("data-pointer-dragged", "");
    window.setTimeout(() => element.removeAttribute("data-pointer-dragged"), 500);
    if (element.hasPointerCapture(id)) element.releasePointerCapture(id);
    if (nearest === undefined) return;
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    element.scrollTo(vertical ? { top: destination, behavior } : { left: destination, behavior });
  };

  return <div {...props} data-slot="carousel-content" ref={viewport} tabIndex={props.tabIndex ?? 0} class={cn(
    "flex snap-mandatory scrollbar-none cursor-grab data-[dragging]:cursor-grabbing data-[dragging]:snap-none data-[dragging]:select-none data-[reordering]:snap-none data-[animating]:snap-none",
    vertical ? "snap-y flex-col overflow-x-hidden overflow-y-auto" : "snap-x overflow-x-auto overflow-y-hidden", classes, className)}
    onPointerDown={(event) => {
      onPointerDown?.(event);
      if (event.defaultPrevented || event.pointerType !== "mouse" || event.button !== 0) return;
      suppressClick.current = false;
      const element = event.currentTarget;
      if (vertical ? element.scrollHeight <= element.clientHeight : element.scrollWidth <= element.clientWidth) return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable=true]")) return;
      drag.current = { id: event.pointerId, origin: coordinate(event), scroll: vertical ? element.scrollTop : element.scrollLeft, moved: false };
    }}
    onPointerMove={(event) => {
      onPointerMove?.(event);
      const gesture = drag.current;
      if (event.defaultPrevented || gesture?.id !== event.pointerId) return;
      const delta = gesture.origin - coordinate(event);
      if (!gesture.moved && Math.abs(delta) < 5) return;
      const element = event.currentTarget;
      if (!gesture.moved) {
        gesture.moved = true;
        suppressClick.current = true;
        element.setAttribute("data-dragging", "");
        element.setPointerCapture(event.pointerId);
      }
      event.preventDefault();
      const rtl = !vertical && getComputedStyle(element).direction === "rtl";
      const movement = delta * (rtl ? -1 : 1);
      element.scrollTo(vertical ? { top: gesture.scroll + movement, behavior: "instant" } : { left: gesture.scroll + movement, behavior: "instant" });
      if (!loop) return;
      let recycled = false;
      for (let count = 0; count < slides(element).length - 1; count += 1) {
        const forward = delta > 0;
        if (forward && atPhysicalEnd(element, orientation)) {
          rotateSlides(element, orientation, "next");
          recycled = true;
        } else if (!forward && atLogicalStart(element, orientation)) {
          rotateSlides(element, orientation, "previous");
          recycled = true;
        } else break;
      }
      if (recycled) {
        update();
        gesture.origin = coordinate(event);
        gesture.scroll = vertical ? element.scrollTop : element.scrollLeft;
      }
    }}
    onPointerUp={(event) => { onPointerUp?.(event); finish(event.currentTarget, event.pointerId); }}
    onPointerCancel={(event) => { onPointerCancel?.(event); finish(event.currentTarget, event.pointerId); }}
    onLostPointerCapture={(event) => { onLostPointerCapture?.(event); finish(event.currentTarget, event.pointerId); }}
    onPointerLeave={(event) => { onPointerLeave?.(event); if (!drag.current?.moved) finish(event.currentTarget, event.pointerId); }}
    onClickCapture={(event) => {
      if (suppressClick.current && event.detail !== 0) {
        suppressClick.current = false;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onClickCapture?.(event);
    }}
    onDragStart={(event) => { onDragStart?.(event); if (drag.current) event.preventDefault(); }}
  />;
}

export function CarouselItem({ class: classes, className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div data-slot="carousel-item" role="group" aria-roledescription="slide" class={cn("min-w-0 shrink-0 basis-full snap-start", classes, className)} {...props} />;
}

function CarouselControl({ step, disabled, onClick, children, class: classes, className, ...props }: ButtonProps & { step: -1 | 1 }) {
  const { active, count, hasNext, orientation, loop, go } = useCarousel();
  const previous = step < 0;
  const icon = orientation === "vertical" ? previous ? <ChevronUp /> : <ChevronDown /> : previous ? <ChevronLeft class="rtl:rotate-180" /> : <ChevronRight class="rtl:rotate-180" />;
  const position = orientation === "vertical" ? (previous ? "-top-12" : "-bottom-12") : (previous ? "-start-12" : "-end-12");
  return <Button type="button" data-slot={previous ? "carousel-previous" : "carousel-next"} variant="outline" size="icon-sm" aria-label={previous ? "Previous slide" : "Next slide"} {...props}
    class={cn("absolute touch-manipulation rounded-full", orientation === "vertical" ? "left-1/2 -translate-x-1/2" : "top-1/2 -translate-y-1/2",
      "size-7 border-border shadow-none hover:bg-muted hover:text-foreground", position, classes, className)}
    disabled={Boolean(disabled) || count.value < 2 || (!loop && (previous ? active.value === 0 : !hasNext.value))}
    onClick={(event) => { if (typeof onClick === "function") onClick(event); if (!event.defaultPrevented) go(step); }}>
    {children ?? icon}
  </Button>;
}

export function CarouselPrevious(props: ButtonProps) { return <CarouselControl step={-1} {...props} />; }
export function CarouselNext(props: ButtonProps) { return <CarouselControl step={1} {...props} />; }
