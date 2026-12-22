import { createContext } from "preact";
import { type ComponentChildren, type JSX, type Ref } from "preact";
import { useContext, useLayoutEffect, useRef } from "preact/hooks";
import { cn } from "../../lib/utils";
import { useAnchoredLayer, useDisclosureLayer } from "../../lib/anchored-layer";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";
import { Check } from "../../lib/icons";

type MenuContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  root: { current: HTMLElement | null };
  trigger: { current: HTMLElement | null };
};
type RadioContextValue = { value: string; setValue: (value: string) => void };

const MenuContext = createContext<MenuContextValue | null>(null);
const RadioContext = createContext<RadioContextValue | null>(null);

export function MenuPartsScope({ children, ...value }: MenuContextValue & { children?: ComponentChildren }) {
  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

function menuItems(menu: HTMLElement): HTMLElement[] {
  return [
    ...menu.querySelectorAll<HTMLElement>('[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]'),
  ].filter(
    (item) =>
      item.closest('[role="menu"]') === menu &&
      !item.matches(":disabled,[aria-disabled=true]") &&
      item.getClientRects().length > 0,
  );
}

export function focusMenuItem(container: HTMLElement | null, end = false) {
  const menu = container?.matches('[role="menu"]') ? container : container?.querySelector<HTMLElement>('[role="menu"]');
  if (!menu) return;
  const items = menuItems(menu);
  (end ? items.at(-1) : items[0])?.focus({ preventScroll: true });
}

function handleMenuKeys(event: JSX.TargetedKeyboardEvent<HTMLElement>) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const target = event.target;
  if (!(target instanceof Element) || target.closest('[role="menu"]') !== event.currentTarget) return;
  const items = menuItems(event.currentTarget);
  if (items.length === 0) return;
  const current = items.findIndex((item) => item === document.activeElement);
  let next: HTMLElement | undefined;
  if (event.key === "Home") next = items[0];
  else if (event.key === "End") next = items.at(-1);
  else if (event.key === "ArrowDown") next = items[(current + 1) % items.length];
  else if (event.key === "ArrowUp")
    next = items[(current < 0 ? items.length - 1 : current - 1 + items.length) % items.length];
  else if (event.key.length === 1 && /\S/.test(event.key)) {
    const key = event.key.toLocaleLowerCase();
    for (let step = 1; step <= items.length; step += 1) {
      const item = items[(current + step) % items.length];
      if (item?.textContent?.trim().toLocaleLowerCase().startsWith(key)) {
        next = item;
        break;
      }
    }
  }
  if (!next) return;
  event.preventDefault();
  next.focus();
}

function useMenu(): MenuContextValue {
  const context = useContext(MenuContext);
  if (context === null) throw new Error("DropdownMenu parts must be used inside DropdownMenu");
  return context;
}

export type DropdownMenuProps = Omit<JSX.IntrinsicElements["details"], "open" | "onToggle"> & {
  open?: Reactive<boolean>;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ComponentChildren;
};

export function DropdownMenu({
  class: classAttribute,
  className,
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  onKeyDown,
  ...props
}: DropdownMenuProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen);
  const ref = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const setMenuOpen = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };
  useLayoutEffect(() => {
    if (ref.current) ref.current.open = isOpen;
    if (!isOpen) return;
    queueMicrotask(() => {
      if (ref.current?.open) focusMenuItem(ref.current);
    });
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !ref.current?.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [isOpen]);
  return (
    <MenuPartsScope open={isOpen} setOpen={setMenuOpen} root={ref} trigger={trigger}>
      <details
        ref={ref}
        data-slot="dropdown-menu"
        className={cn("group/menu relative inline-block", classAttribute, className)}
        onToggle={(event) => {
          const next = event.currentTarget.open;
          if (next !== isOpen) {
            setOpen(next);
            onOpenChange?.(next);
          }
        }}
        onKeyDown={(event) => {
          if (typeof onKeyDown === "function") onKeyDown(event);
          if (event.defaultPrevented || !isOpen) return;
          if (event.key === "Tab") setMenuOpen(false);
          if (event.key === "Escape") {
            event.preventDefault();
            setMenuOpen(false);
            trigger.current?.focus({ preventScroll: true });
          }
        }}
        {...props}
      >
        {children}
      </details>
    </MenuPartsScope>
  );
}

export function DropdownMenuTrigger({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["summary"]) {
  const { trigger } = useMenu();
  return (
    <summary
      ref={trigger}
      data-slot="dropdown-menu-trigger"
      aria-haspopup="menu"
      className={cn(
        "inline-flex list-none cursor-pointer [&::-webkit-details-marker]:hidden",
        classAttribute,
        className,
      )}
      {...props}
    />
  );
}

export type DropdownMenuContentProps = JSX.IntrinsicElements["div"] & {
  align?: "start" | "center" | "end";
  sideOffset?: number;
  /** @deprecated Menu panels always use the top layer. */
  floating?: boolean;
};

export function DropdownMenuContent(props: DropdownMenuContentProps) {
  const { open, trigger } = useMenu();
  return <AnchoredMenuPanel {...props} active={open} trigger={trigger} />;
}

export function AnchoredMenuPanel({
  sideOffset = 4,
  align = "start",
  trigger,
  active,
  ...props
}: DropdownMenuContentProps & { active: boolean; trigger: { current: HTMLElement | null } }) {
  const panel = useRef<HTMLDivElement>(null);
  useAnchoredLayer(panel, () => trigger.current, active, { side: "bottom", align, offset: sideOffset });
  return <MenuPanel {...props} inert={!active} panelRef={panel} />;
}

export function MenuPanel({
  class: classAttribute,
  className,
  onKeyDown,
  panelRef,
  floating: _floating,
  sideOffset: _sideOffset,
  align: _align,
  ...props
}: DropdownMenuContentProps & { panelRef?: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={panelRef ?? null}
      role="menu"
      aria-orientation="vertical"
      data-slot="dropdown-menu-content"
      popover="manual"
      data-anchored-layer=""
      className={cn(
        "fixed inset-auto m-0 min-w-32 max-w-[calc(100vw-1rem)] max-h-[min(20rem,calc(100dvh-1rem))] overflow-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md",
        classAttribute,
        className,
      )}
      onKeyDown={(event) => {
        handleMenuKeys(event);
        if (typeof onKeyDown === "function") onKeyDown(event);
      }}
      {...props}
    />
  );
}

export function DropdownMenuGroup(props: JSX.IntrinsicElements["div"]) {
  return <div role="group" data-slot="dropdown-menu-group" {...props} />;
}

export type DropdownMenuRadioGroupProps = Omit<JSX.IntrinsicElements["div"], "onChange"> & {
  value?: Reactive<string>;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

export function DropdownMenuRadioGroup({
  value,
  defaultValue = "",
  onValueChange,
  ...props
}: DropdownMenuRadioGroupProps) {
  const [current, setCurrent] = useControllable(value, defaultValue);
  return (
    <RadioContext.Provider
      value={{
        value: current,
        setValue: (next) => {
          setCurrent(next);
          onValueChange?.(next);
        },
      }}
    >
      <div role="group" data-slot="dropdown-menu-radio-group" {...props} />
    </RadioContext.Provider>
  );
}

export type DropdownMenuRadioItemProps = Omit<DropdownMenuItemProps, "value"> & { value: string };

export function DropdownMenuRadioItem({ className, value, onClick, children, ...props }: DropdownMenuRadioItemProps) {
  const context = useContext(RadioContext);
  if (context === null) throw new Error("DropdownMenuRadioItem must be used inside DropdownMenuRadioGroup");
  const checked = context.value === value;
  return (
    <DropdownMenuItem
      role="menuitemradio"
      aria-checked={checked}
      className={cn("ps-8", className)}
      onClick={(event) => {
        context.setValue(value);
        if (typeof onClick === "function") onClick(event);
      }}
      {...props}
    >
      <span aria-hidden="true" className="absolute start-2 flex size-3.5 items-center justify-center">
        {checked ? <span className="size-2 rounded-full bg-current" /> : null}
      </span>
      {children}
    </DropdownMenuItem>
  );
}

export function DropdownMenuSub({
  class: classAttribute,
  className,
  onToggle,
  ...props
}: JSX.IntrinsicElements["details"]) {
  return (
    <details
      {...props}
      data-slot="dropdown-menu-sub"
      className={cn("group/sub relative", classAttribute, className)}
      onToggle={(event) => {
        if (typeof onToggle === "function") onToggle(event);
        const root = event.currentTarget;
        const trigger = root.querySelector(":scope > summary");
        trigger?.setAttribute("aria-expanded", String(root.open));
      }}
    />
  );
}

export function DropdownMenuSubTrigger({
  class: classAttribute,
  className,
  children,
  onKeyDown,
  ...props
}: JSX.IntrinsicElements["summary"]) {
  return (
    <summary
      role="menuitem"
      tabIndex={-1}
      aria-haspopup="menu"
      aria-expanded={false}
      className={cn(
        "flex cursor-default list-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent focus:bg-accent [&::-webkit-details-marker]:hidden",
        classAttribute,
        className,
      )}
      onKeyDown={(event) => {
        if (typeof onKeyDown === "function") onKeyDown(event);
        if (event.defaultPrevented) return;
        const submenu = event.currentTarget.closest("details");
        const openKey = getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
        if (!submenu || event.key !== openKey) return;
        event.preventDefault();
        if (submenu.open) focusMenuItem(submenu);
        else {
          submenu.addEventListener("toggle", () => queueMicrotask(() => focusMenuItem(submenu)), { once: true });
          submenu.open = true;
        }
      }}
      {...props}
    >
      {children}
      <span aria-hidden="true" className="ms-auto text-muted-foreground rtl:rotate-180">
        ›
      </span>
    </summary>
  );
}

export function DropdownMenuSubContent({
  class: classAttribute,
  className,
  onKeyDown,
  ...props
}: JSX.IntrinsicElements["div"]) {
  const panel = useRef<HTMLDivElement>(null);
  useDisclosureLayer(panel, "inline-end");
  return (
    <MenuPanel
      data-slot="dropdown-menu-sub-content"
      panelRef={panel}
      className={cn(classAttribute, className)}
      onKeyDown={(event) => {
        if (typeof onKeyDown === "function") onKeyDown(event);
        if (event.defaultPrevented) return;
        const closeKey = getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowRight" : "ArrowLeft";
        if (event.key === closeKey || event.key === "Escape") {
          event.preventDefault();
          const submenu = event.currentTarget.closest("details");
          if (!submenu) return;
          submenu.open = false;
          submenu.querySelector("summary")?.focus();
          return;
        }
      }}
      {...props}
    />
  );
}

export type DropdownMenuItemProps = JSX.IntrinsicElements["button"] & {
  inset?: boolean;
  variant?: "default" | "destructive";
  onSelect?: (event: JSX.TargetedMouseEvent<HTMLButtonElement>) => void;
};

export function DropdownMenuItem({
  class: classAttribute,
  className,
  inset,
  variant = "default",
  onClick,
  onSelect,
  ...props
}: DropdownMenuItemProps) {
  const { setOpen, trigger } = useMenu();
  return (
    <button
      type="button"
      role="menuitem"
      data-slot="dropdown-menu-item"
      data-variant={variant}
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 data-[variant=destructive]:text-destructive data-[variant=destructive]:hover:bg-destructive/10 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        inset && "ps-8",
        classAttribute,
        className,
      )}
      onClick={(event) => {
        onSelect?.(event);
        if (typeof onClick === "function") onClick(event);
        if (!event.defaultPrevented) {
          setOpen(false);
          trigger.current?.focus({ preventScroll: true });
        }
      }}
      tabIndex={-1}
      {...props}
    />
  );
}

export function DropdownMenuCheckboxItem({
  className,
  checked = false,
  children,
  onChange,
  onClick,
  ...props
}: Omit<JSX.IntrinsicElements["button"], "onChange" | "onSelect"> & {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}) {
  const { setOpen } = useMenu();
  return (
    <button
      type="button"
      role="menuitemcheckbox"
      tabIndex={-1}
      aria-checked={checked}
      data-slot="dropdown-menu-checkbox-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      onClick={(event) => {
        onChange?.(!checked);
        if (typeof onClick === "function") onClick(event);
        if (!event.defaultPrevented) setOpen(true);
      }}
      {...props}
    >
      <span aria-hidden="true" className="absolute start-2 flex size-3.5 items-center justify-center">
        {checked ? <Check className="size-4" /> : null}
      </span>
      {children}
    </button>
  );
}

export function DropdownMenuLabel({ className, inset, ...props }: JSX.IntrinsicElements["div"] & { inset?: boolean }) {
  return (
    <div
      data-slot="dropdown-menu-label"
      className={cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", inset && "ps-8", className)}
      {...props}
    />
  );
}

export function DropdownMenuSeparator({ className, ...props }: JSX.IntrinsicElements["div"]) {
  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      data-slot="dropdown-menu-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

export function DropdownMenuShortcut({ className, ...props }: JSX.IntrinsicElements["span"]) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn("ms-auto text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  );
}
