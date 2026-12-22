import { createContext, type JSX, type RefObject } from "preact";
import { useContext, useEffect, useRef } from "preact/hooks";
import { batch, useSignal, type Signal } from "@preact/signals";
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
};
const CarouselContext = createContext<CarouselState | null>(null);
const animations = new WeakMap<HTMLElement, { frame: number; time: number; target: HTMLElement; remaining: number }>();

function cancelScrollAnimation(viewport: HTMLElement) {
  const animation = animations.get(viewport);
  if (animation) cancelAnimationFrame(animation.frame);
  animations.delete(viewport);
  viewport.removeAttribute("data-animating");
}

// Retarget from the current position. The last click always settles within one short animation.
function animateScroll(
  viewport: HTMLElement,
  orientation: Orientation,
  loop: boolean,
  target: HTMLElement,
  delta: number,
) {
  const previous = animations.get(viewport);
  if (previous) cancelAnimationFrame(previous.frame);
  viewport.setAttribute("data-animating", "");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(delta) < 1) {
    moveBy(viewport, orientation, delta, loop);
    cancelScrollAnimation(viewport);
    return;
  }
  const began = previous?.time ?? performance.now();
  const animation = { frame: 0, time: began, target, remaining: delta };
  const step = (now: number) => {
    if (!viewport.isConnected) return cancelScrollAnimation(viewport);
    const progress = Math.max(0, Math.min(1, (now - began) / 300));
    // Round the cumulative distance so fractional pixels do not drift across frames.
    const remaining = Math.round(delta * (1 - progress));
    moveBy(viewport, orientation, animation.remaining - remaining, loop);
    animation.time = now;
    animation.remaining = remaining;
    if (progress < 1) animation.frame = requestAnimationFrame(step);
    else cancelScrollAnimation(viewport);
  };
  animation.frame = requestAnimationFrame(step);
  animations.set(viewport, animation);
}

function settle(viewport: HTMLElement, orientation: Orientation, loop: boolean) {
  const nearest = nearestSlide(viewport, orientation);
  if (nearest) animateScroll(viewport, orientation, loop, nearest.item, nearest.delta);
  else cancelScrollAnimation(viewport);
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
  return slides(viewport).reduce<{ item: HTMLElement; delta: number; distance: number } | undefined>(
    (nearest, item) => {
      const delta = offset(viewport, item, orientation);
      const distance = Math.abs(delta);
      return nearest === undefined || distance < nearest.distance ? { item, delta, distance } : nearest;
    },
    undefined,
  );
}

// Move only the offscreen slide. CSS order keeps focus, DOM identity and logical indices intact.
function recycle(viewport: HTMLElement, orientation: Orientation, forward: boolean) {
  const items = slides(viewport).sort((a, b) => Number(a.style.order) - Number(b.style.order));
  const first = items[0],
    last = items.at(-1);
  if (!first || !last || first === last) return false;
  const moved = forward ? first : last;
  const anchor = forward ? last : first;
  const before = offset(viewport, anchor, orientation);
  const property = orientation === "vertical" ? "scrollTop" : "scrollLeft";
  const start = viewport[property];
  moved.style.order = String(Number(anchor.style.order) + (forward ? 1 : -1));
  viewport[property] += offset(viewport, anchor, orientation) - before;
  return Math.abs(viewport[property] - start) >= 1;
}

// Pointer coordinates and scrollLeft both use physical pixels, including negative RTL scrollLeft.
function moveBy(viewport: HTMLElement, orientation: Orientation, delta: number, loop: boolean) {
  const vertical = orientation === "vertical";
  const property = vertical ? "scrollTop" : "scrollLeft";
  let target = viewport[property] + delta;
  viewport[property] = target;
  if (!loop) return;
  const rtl = !vertical && getComputedStyle(viewport).direction === "rtl";
  for (let remaining = viewport.childElementCount; remaining > 0; remaining--) {
    const overflow = target - viewport[property];
    if (Math.abs(overflow) < 1 || !recycle(viewport, orientation, rtl ? overflow < 0 : overflow > 0)) break;
    target = viewport[property] + overflow;
    viewport[property] = target;
  }
}

export function Carousel({
  orientation = "horizontal",
  loop = false,
  onIndexChange,
  onKeyDown,
  class: classes,
  className,
  children,
  ...props
}: CarouselProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const active = useSignal(0);
  const count = useSignal(0);
  const hasNext = useSignal(false);
  const onChange = useRef(onIndexChange);
  const scrollTimer = useRef<number | undefined>(undefined);
  onChange.current = onIndexChange;
  useEffect(() => {
    const element = viewport.current;
    if (element === null) return;
    function update() {
      if (element === null) return;
      const items = slides(element);
      items.forEach((item, index) => {
        if (item.dataset["carouselIndex"] !== String(index)) item.dataset["carouselIndex"] = String(index);
      });
      const vertical = orientation === "vertical";
      const end = vertical ? element.scrollHeight - element.clientHeight : element.scrollWidth - element.clientWidth;
      const position = Math.abs(vertical ? element.scrollTop : element.scrollLeft);
      const index = Number(nearestSlide(element, orientation)?.item.dataset["carouselIndex"] ?? 0);
      batch(() => {
        count.value = items.length;
        hasNext.value = position < end - 2;
        if (active.peek() !== index) {
          active.value = index;
          onChange.current?.(index);
        }
      });
    }
    const sizes = new ResizeObserver(update);
    const children = new MutationObserver(update);
    sizes.observe(element);
    children.observe(element, { childList: true });
    const interrupt = () => {
      window.clearTimeout(scrollTimer.current);
      cancelScrollAnimation(element);
    };
    const onWheel = (event: WheelEvent) => {
      if (!loop || event.ctrlKey) return;
      const vertical = orientation === "vertical";
      const rtl = !vertical && getComputedStyle(element).direction === "rtl";
      const delta = vertical ? event.deltaY : event.deltaX || (event.shiftKey ? event.deltaY * (rtl ? -1 : 1) : 0);
      if (
        !delta ||
        (vertical ? element.scrollHeight <= element.clientHeight : element.scrollWidth <= element.clientWidth)
      )
        return;
      event.preventDefault();
      if (animations.has(element)) interrupt();
      element.setAttribute("data-animating", "");
      window.clearTimeout(scrollTimer.current);
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? vertical
              ? element.clientHeight
              : element.clientWidth
            : 1;
      moveBy(element, orientation, delta * unit, true);
      scrollTimer.current = window.setTimeout(() => {
        settle(element, orientation, true);
      }, 120);
    };
    element.addEventListener("scroll", update, { passive: true });
    element.addEventListener("pointerdown", interrupt);
    element.addEventListener("wheel", onWheel, { passive: false });
    update();
    return () => {
      sizes.disconnect();
      children.disconnect();
      element.removeEventListener("scroll", update);
      element.removeEventListener("pointerdown", interrupt);
      element.removeEventListener("wheel", onWheel);
      interrupt();
      if (loop) for (const item of slides(element)) item.style.removeProperty("order");
    };
  }, [active, count, hasNext, orientation, loop]);

  function go(step: number) {
    const element = viewport.current;
    if (!element || element.hasAttribute("data-dragging")) return;
    const animation = animations.get(element);
    const items = slides(element);
    const current = animation?.target ?? nearestSlide(element, orientation)?.item;
    if (!current || items.length < 2) return;
    const index = items.indexOf(current) + step;
    const target = items[loop ? (index + items.length) % items.length : index];
    if (!target) return;
    const vertical = orientation === "vertical";
    const end = vertical ? element.scrollHeight - element.clientHeight : element.scrollWidth - element.clientWidth;
    if (end < 1) return;
    window.clearTimeout(scrollTimer.current);
    const style = getComputedStyle(element);
    const direction = !vertical && style.direction === "rtl" ? -1 : 1;
    let delta = offset(element, target, orientation);
    if (loop) {
      // Recycled slides can cross the viewport origin. Accumulate physical travel instead.
      const bounds = (step > 0 ? current : target).getBoundingClientRect();
      const gap = parseFloat(vertical ? style.rowGap : style.columnGap) || 0;
      const stride = (vertical ? bounds.height : bounds.width) + gap;
      delta = (animation?.remaining ?? offset(element, current, orientation)) + direction * step * stride;
    } else {
      const position = Math.abs(vertical ? element.scrollTop : element.scrollLeft);
      delta = direction * Math.max(-position, Math.min(end - position, delta * direction));
      if (animation && Math.abs(delta - animation.remaining) < 1) return;
    }
    animateScroll(element, orientation, loop, target, delta);
  }

  const state: CarouselState = {
    viewport,
    orientation,
    active,
    count,
    hasNext,
    loop,
    go,
  };

  return (
    <CarouselContext.Provider value={state}>
      <section
        data-slot="carousel"
        aria-roledescription="carousel"
        class={cn("relative", classes, className)}
        {...props}
        onKeyDown={(event) => {
          if (typeof onKeyDown === "function") onKeyDown(event);
          if (event.defaultPrevented || event.target !== viewport.current) return;
          const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
          const steps =
            orientation === "vertical"
              ? { ArrowUp: -1, ArrowDown: 1 }
              : { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1 };
          const step = Object.entries(steps).find(([key]) => key === event.key)?.[1];
          if (step !== undefined) {
            event.preventDefault();
            go(step);
          }
        }}
      >
        {children}
      </section>
    </CarouselContext.Provider>
  );
}

export function CarouselContent({
  class: classes,
  className,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  onPointerLeave,
  onClickCapture,
  onDragStart,
  ...props
}: JSX.IntrinsicElements["div"]) {
  const { viewport, orientation, loop } = useCarousel();
  const drag = useRef<{ id: number; origin: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const vertical = orientation === "vertical";
  const coordinate = (event: PointerEvent) => (vertical ? event.clientY : event.clientX);
  const finish = (element: HTMLDivElement, id: number) => {
    const gesture = drag.current;
    if (!gesture || gesture.id !== id) return;
    drag.current = null;
    if (!gesture.moved) return;
    element.setAttribute("data-animating", "");
    element.removeAttribute("data-dragging");
    if (element.hasPointerCapture(id)) element.releasePointerCapture(id);
    settle(element, orientation, loop);
  };

  return (
    <div
      {...props}
      data-slot="carousel-content"
      ref={viewport}
      tabIndex={props.tabIndex ?? 0}
      class={cn(
        "flex snap-mandatory scrollbar-none cursor-grab data-[dragging]:cursor-grabbing data-[dragging]:snap-none data-[dragging]:select-none data-[animating]:snap-none [overflow-anchor:none]",
        loop && (vertical ? "touch-pan-x" : "touch-pan-y"),
        vertical ? "snap-y flex-col overflow-x-hidden overflow-y-auto" : "snap-x overflow-x-auto overflow-y-hidden",
        classes,
        className,
      )}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (event.defaultPrevented || drag.current || event.button !== 0 || (!loop && event.pointerType !== "mouse"))
          return;
        suppressClick.current = false;
        const element = event.currentTarget;
        if (vertical ? element.scrollHeight <= element.clientHeight : element.scrollWidth <= element.clientWidth)
          return;
        if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable=true]"))
          return;
        drag.current = { id: event.pointerId, origin: coordinate(event), moved: false };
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
        moveBy(element, orientation, delta, loop);
        gesture.origin = coordinate(event);
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        finish(event.currentTarget, event.pointerId);
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        finish(event.currentTarget, event.pointerId);
      }}
      onLostPointerCapture={(event) => {
        onLostPointerCapture?.(event);
        finish(event.currentTarget, event.pointerId);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        if (!drag.current?.moved) finish(event.currentTarget, event.pointerId);
      }}
      onClickCapture={(event) => {
        if (suppressClick.current && event.detail !== 0) {
          suppressClick.current = false;
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        onClickCapture?.(event);
      }}
      onDragStart={(event) => {
        onDragStart?.(event);
        if (drag.current) event.preventDefault();
      }}
    />
  );
}

export function CarouselItem({ class: classes, className, ...props }: JSX.IntrinsicElements["div"]) {
  return (
    <div
      data-slot="carousel-item"
      role="group"
      aria-roledescription="slide"
      class={cn("min-w-0 shrink-0 basis-full snap-start", classes, className)}
      {...props}
    />
  );
}

function CarouselControl({
  step,
  disabled,
  onClick,
  children,
  class: classes,
  className,
  ...props
}: ButtonProps & { step: -1 | 1 }) {
  const { active, count, hasNext, orientation, loop, go } = useCarousel();
  const previous = step < 0;
  const icon =
    orientation === "vertical" ? (
      previous ? (
        <ChevronUp />
      ) : (
        <ChevronDown />
      )
    ) : previous ? (
      <ChevronLeft class="rtl:rotate-180" />
    ) : (
      <ChevronRight class="rtl:rotate-180" />
    );
  const position =
    orientation === "vertical" ? (previous ? "-top-12" : "-bottom-12") : previous ? "-start-12" : "-end-12";
  return (
    <Button
      type="button"
      data-slot={previous ? "carousel-previous" : "carousel-next"}
      variant="outline"
      size="icon-sm"
      aria-label={previous ? "Previous slide" : "Next slide"}
      {...props}
      class={cn(
        "absolute touch-manipulation rounded-full",
        orientation === "vertical" ? "left-1/2 -translate-x-1/2" : "top-1/2 -translate-y-1/2",
        "size-7 border-border shadow-none hover:bg-muted hover:text-foreground",
        position,
        classes,
        className,
      )}
      disabled={Boolean(disabled) || count.value < 2 || (!loop && (previous ? active.value === 0 : !hasNext.value))}
      onClick={(event) => {
        if (typeof onClick === "function") onClick(event);
        if (!event.defaultPrevented) go(step);
      }}
    >
      {children ?? icon}
    </Button>
  );
}

export function CarouselPrevious(props: ButtonProps) {
  return <CarouselControl step={-1} {...props} />;
}
export function CarouselNext(props: ButtonProps) {
  return <CarouselControl step={1} {...props} />;
}
