import { createContext, type JSX } from "preact";
import { useContext, useEffect, useId, useRef } from "preact/hooks";
import { ChevronDown } from "../../lib/icons";
import { cn } from "../../lib/utils";
import { useDisclosureLayer } from "../../lib/anchored-layer";

const MenuName = createContext("");

export function NavigationMenu({ class: classes, className, onKeyDown, ...props }: JSX.IntrinsicElements["nav"]) {
  const root = useRef<HTMLElement>(null);
  const name = useId();
  useEffect(() => {
    const closeOnOutside = (event: PointerEvent) => {
      const menu = root.current;
      if (menu === null || !(event.target instanceof Node) || menu.contains(event.target)) return;
      for (const item of menu.querySelectorAll<HTMLDetailsElement>("details[open]")) item.open = false;
    };
    document.addEventListener("pointerdown", closeOnOutside);
    return () => document.removeEventListener("pointerdown", closeOnOutside);
  }, []);
  return <MenuName.Provider value={name}>
    <nav data-slot="navigation-menu" aria-label="Navigation" ref={root} class={cn("relative min-w-0", classes, className)}
      {...props} onKeyDown={(event) => {
        if (typeof onKeyDown === "function") onKeyDown(event);
        if (event.defaultPrevented || !(event.target instanceof HTMLElement)) return;
        if (event.key === "Escape") {
          const open = event.target.closest<HTMLDetailsElement>("details[open]");
          if (open === null) return;
          open.open = false;
          open.querySelector("summary")?.focus();
          event.preventDefault();
          return;
        }
        const entry = event.target.closest<HTMLElement>("[data-slot=navigation-menu-trigger], [data-slot=navigation-menu-item] > [data-slot=navigation-menu-link]");
        if (entry === null || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        const entries = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("[data-slot=navigation-menu-trigger], [data-slot=navigation-menu-item] > [data-slot=navigation-menu-link]"));
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const index = entries.indexOf(entry);
        const step = (event.key === "ArrowRight") !== rtl ? 1 : -1;
        const next = event.key === "Home" ? entries[0] : event.key === "End" ? entries.at(-1) : entries[(index + step + entries.length) % entries.length];
        if (next === undefined) return;
        event.preventDefault();
        next.focus();
      }} />
  </MenuName.Provider>;
}

export function NavigationMenuList({ class: classes, className, ...props }: JSX.IntrinsicElements["ul"]) {
  return <ul data-slot="navigation-menu-list" class={cn("flex flex-wrap items-center gap-1", classes, className)} {...props} />;
}

export function NavigationMenuItem({ class: classes, className, ...props }: JSX.IntrinsicElements["li"]) {
  return <li data-slot="navigation-menu-item" class={cn("relative", classes, className)} {...props} />;
}
export function NavigationMenuDisclosure({ class: classes, className, ...props }: JSX.IntrinsicElements["details"]) {
  return <details name={useContext(MenuName)} data-slot="navigation-menu-disclosure" class={cn("group/nav-disclosure", classes, className)} {...props} />;
}
export function NavigationMenuTrigger({ children, class: classes, className, ...props }: JSX.IntrinsicElements["summary"]) {
  return <summary data-slot="navigation-menu-trigger"
    class={cn("flex min-h-9 cursor-pointer list-none items-center gap-1 rounded-md px-3 text-sm font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden", classes, className)} {...props}>
    {children}<ChevronDown aria-hidden="true" class="size-3 group-open/nav-disclosure:rotate-180 motion-safe:transition-transform" />
  </summary>;
}
export function NavigationMenuContent({ class: classes, className, ...props }: JSX.IntrinsicElements["div"]) {
  const panel = useRef<HTMLDivElement>(null);
  useDisclosureLayer(panel, "bottom");
  return <div ref={panel} data-slot="navigation-menu-content" popover="manual" data-anchored-layer=""
    class={cn("fixed inset-auto m-0 w-max max-w-[calc(100vw-1rem)] max-h-[calc(100dvh-1rem)] overflow-auto gap-1 rounded-lg border bg-popover p-2 text-popover-foreground shadow-md open:grid", classes, className)} {...props} />;
}
export function NavigationMenuLink({ class: classes, className, ...props }: JSX.IntrinsicElements["a"]) {
  return <a data-slot="navigation-menu-link"
    class={cn("block rounded-md px-3 py-2 text-sm hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-accent", classes, className)} {...props} />;
}
