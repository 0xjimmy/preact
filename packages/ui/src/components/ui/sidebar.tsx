import { createContext, type JSX } from "preact";
import { useContext, useId } from "preact/hooks";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";
import { cn } from "../../lib/utils";
import { Menu } from "../../lib/icons";
import { Button, type ButtonProps } from "./button";

type SidebarState = { open: boolean; setOpen: (open: boolean) => void; id: string };
const SidebarContext = createContext<SidebarState | null>(null);

export function useSidebar(): SidebarState {
  const value = useContext(SidebarContext);
  if (value === null) throw new Error("Sidebar parts need a SidebarProvider.");
  return value;
}

type ProviderProps = JSX.IntrinsicElements["div"] & { open?: Reactive<boolean>; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void };

export function SidebarProvider({ open, defaultOpen = true, onOpenChange, class: classes, className, ...props }: ProviderProps) {
  const [isOpen, write] = useControllable(open, defaultOpen);
  const id = useId();
  const setOpen = (next: boolean) => { write(next); onOpenChange?.(next); };
  return <SidebarContext.Provider value={{ open: isOpen, setOpen, id }}>
    <div data-slot="sidebar-provider" class={cn("flex min-w-0", classes, className)} {...props} />
  </SidebarContext.Provider>;
}

export function Sidebar({ class: classes, className, ...props }: JSX.IntrinsicElements["aside"]) {
  const { open, id } = useSidebar();
  return <aside id={id} inert={!open} data-state={open ? "open" : "closed"} data-slot="sidebar" aria-label="Sidebar"
    class={cn("flex w-48 shrink-0 flex-col border-e border-sidebar-border bg-sidebar text-sidebar-foreground sm:w-56", classes, className)} {...props} />;
}

export function SidebarTrigger({ children, onClick, ...props }: ButtonProps) {
  const { open, setOpen, id } = useSidebar();
  return <Button variant="ghost" size="icon" aria-label="Toggle sidebar" aria-expanded={open} aria-controls={id}
    {...props} onClick={(event) => {
      if (typeof onClick === "function") onClick(event);
      if (!event.defaultPrevented) setOpen(!open);
    }}>{children ?? <Menu />}</Button>;
}

export function SidebarHeader({ class: classes, className, ...props }: JSX.IntrinsicElements["header"]) {
  return <header data-slot="sidebar-header" class={cn("p-3", classes, className)} {...props} />;
}

export function SidebarFooter({ class: classes, className, ...props }: JSX.IntrinsicElements["footer"]) {
  return <footer data-slot="sidebar-footer" class={cn("mt-auto border-t border-sidebar-border p-3", classes, className)} {...props} />;
}

export function SidebarContent({ class: classes, className, ...props }: JSX.IntrinsicElements["nav"]) {
  return <nav data-slot="sidebar-content" class={cn("grid min-h-0 content-start gap-3 overflow-auto p-2", classes, className)} {...props} />;
}

export function SidebarGroup({ class: classes, className, ...props }: JSX.IntrinsicElements["section"]) {
  return <section data-slot="sidebar-group" class={cn("grid gap-1", classes, className)} {...props} />;
}

export function SidebarGroupLabel({ class: classes, className, ...props }: JSX.IntrinsicElements["h2"]) {
  return <h2 data-slot="sidebar-group-label" class={cn("px-2 py-1 text-xs font-medium text-muted-foreground", classes, className)} {...props} />;
}

export function SidebarMenu({ class: classes, className, ...props }: JSX.IntrinsicElements["ul"]) {
  return <ul data-slot="sidebar-menu" class={cn("grid gap-1", classes, className)} {...props} />;
}

export function SidebarMenuItem(props: JSX.IntrinsicElements["li"]) { return <li data-slot="sidebar-menu-item" {...props} />; }

export function SidebarMenuButton({ class: classes, className, ...props }: ButtonProps) {
  return <Button data-slot="sidebar-menu-button" size="sm" variant="ghost"
    class={cn("w-full justify-start font-normal hover:bg-sidebar-accent hover:text-sidebar-accent-foreground aria-[current=page]:bg-sidebar-accent", classes, className)} {...props} />;
}

export function SidebarInset({ class: classes, className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div data-slot="sidebar-inset" class={cn("min-w-0 flex-1 bg-background", classes, className)} {...props} />;
}

export function SidebarMenuBadge({ class: classes, className, ...props }: JSX.IntrinsicElements["span"]) {
  return <span data-slot="sidebar-menu-badge" class={cn("ms-auto text-xs text-muted-foreground", classes, className)} {...props} />;
}

export function SidebarMenuAction({ class: classes, className, ...props }: ButtonProps) {
  return <Button data-slot="sidebar-menu-action" type="button" variant="ghost" size="icon-xs"
    class={cn("shrink-0", classes, className)} {...props} />;
}

export function SidebarMenuSub({ class: classes, className, ...props }: JSX.IntrinsicElements["ul"]) {
  return <ul data-slot="sidebar-menu-sub" class={cn("ms-3 grid gap-1 border-s border-sidebar-border ps-2", classes, className)} {...props} />;
}

export function SidebarMenuSkeleton({ class: classes, className, ...props }: JSX.IntrinsicElements["span"]) {
  return <span data-slot="sidebar-menu-skeleton" aria-hidden="true" class={cn("my-2 block h-4 w-3/4 rounded bg-sidebar-accent motion-safe:animate-pulse", classes, className)} {...props} />;
}

export function SidebarRail({ class: classes, className, ...props }: ButtonProps) {
  return <SidebarTrigger data-slot="sidebar-rail" class={cn("h-full min-h-8 w-6 rounded-none border-s", classes, className)} {...props} />;
}
