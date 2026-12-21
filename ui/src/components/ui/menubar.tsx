import { useSignal } from "@preact/signals";
import { createContext, type ComponentChildren, type JSX } from "preact";
import { useContext, useId, useLayoutEffect, useRef } from "preact/hooks";
import { cn } from "../../lib/utils";
import { AnchoredMenuPanel, MenuPartsScope, focusMenuItem, type DropdownMenuContentProps } from "./dropdown-menu";

export {
  DropdownMenuCheckboxItem as MenubarCheckboxItem,
  DropdownMenuGroup as MenubarGroup,
  DropdownMenuItem as MenubarItem,
  DropdownMenuLabel as MenubarLabel,
  DropdownMenuRadioGroup as MenubarRadioGroup,
  DropdownMenuRadioItem as MenubarRadioItem,
  DropdownMenuSeparator as MenubarSeparator,
  DropdownMenuShortcut as MenubarShortcut,
  DropdownMenuSub as MenubarSub,
  DropdownMenuSubContent as MenubarSubContent,
  DropdownMenuSubTrigger as MenubarSubTrigger,
} from "./dropdown-menu";

type BarState = {
  open: { name: string; end: boolean } | null;
  active: string | null;
  setActive: (name: string) => void;
  setOpen: (name: string | null, end?: boolean) => void;
};
type MenuState = { name: string; trigger: { current: HTMLButtonElement | null }; open: boolean };
const BarContext = createContext<BarState | null>(null);
const MenuContext = createContext<MenuState | null>(null);

function useBar() {
  const bar = useContext(BarContext);
  if (!bar) throw new Error("Render menubar menus inside Menubar.");
  return bar;
}

function useMenu() {
  const menu = useContext(MenuContext);
  if (!menu) throw new Error("Render menubar triggers inside MenubarMenu.");
  return menu;
}

function triggers(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLButtonElement>("[data-slot=menubar-trigger]:not(:disabled)")];
}

export function Menubar({
  class: classAttribute, className, children, onKeyDown, onFocusOut, ...props
}: JSX.IntrinsicElements["div"]) {
  const root = useRef<HTMLDivElement>(null);
  const active = useSignal<string | null>(null);
  const open = useSignal<BarState["open"]>(null);

  useLayoutEffect(() => {
    const selected = root.current ? triggers(root.current)[0] : undefined;
    if (selected?.dataset["value"] && active.peek() === null) active.value = selected.dataset["value"];
  }, [children]);

  useLayoutEffect(() => {
    if (!open.value) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) open.value = null;
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open.value !== null]);

  const setOpen = (name: string | null, end = false) => {
    open.value = name === null ? null : { name, end };
    if (name !== null) active.value = name;
  };

  return (
    <BarContext.Provider value={{ active: active.value, open: open.value, setActive: (name) => { active.value = name; }, setOpen }}>
      <div {...props} ref={root} role="menubar" aria-orientation="horizontal" data-slot="menubar"
        class={cn("flex h-9 w-fit items-center gap-1 rounded-lg border bg-background p-1 shadow-xs", classAttribute, className)}
        onFocusOut={(event) => {
          if (typeof onFocusOut === "function") onFocusOut(event);
          if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) setOpen(null);
        }}
        onKeyDown={(event) => {
          if (typeof onKeyDown === "function") onKeyDown(event);
          if (event.defaultPrevented) return;
          const menu = open.peek();
          const items = triggers(event.currentTarget);
          const index = items.findIndex((item) => item.dataset["value"] === active.peek());
          let next: HTMLButtonElement | undefined;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
            const step = (event.key === "ArrowRight") !== rtl ? 1 : -1;
            next = items[(index + step + items.length) % items.length];
          } else if (event.key === "Home") {
            next = items[0];
          } else if (event.key === "End") {
            next = items.at(-1);
          } else if (event.key === "Escape" && menu) {
            event.preventDefault();
            setOpen(null);
            items[index]?.focus({ preventScroll: true });
            return;
          } else if (event.key === "Tab" && menu) {
            setOpen(null);
            return;
          }
          if (!next) return;
          event.preventDefault();
          const name = next.dataset["value"];
          if (menu && name) setOpen(name);
          else next.focus();
        }}
      >{children}</div>
    </BarContext.Provider>
  );
}

export function MenubarMenu({ value, children }: { value?: string; children?: ComponentChildren }) {
  const id = useId();
  const name = value ?? id;
  const bar = useBar();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const open = bar.open?.name === name;
  const end = open && bar.open?.end;

  useLayoutEffect(() => {
    if (!open) return;
    queueMicrotask(() => { if (root.current?.isConnected) focusMenuItem(root.current, end); });
  }, [open, end]);

  return (
    <MenuContext.Provider value={{ name, trigger, open }}>
      <MenuPartsScope open={open} setOpen={(next) => bar.setOpen(next ? name : null)} root={root} trigger={trigger}>
        <div ref={root} data-slot="menubar-menu" class="relative">{children}</div>
      </MenuPartsScope>
    </MenuContext.Provider>
  );
}

export function MenubarTrigger({
  class: classAttribute, className, onClick, onKeyDown, onFocus, onPointerEnter, ...props
}: JSX.IntrinsicElements["button"]) {
  const bar = useBar();
  const menu = useMenu();
  return <button
    {...props} ref={menu.trigger} type="button" role="menuitem" data-slot="menubar-trigger" data-value={menu.name}
    tabIndex={bar.active === null || bar.active === menu.name ? 0 : -1}
    aria-haspopup="menu" aria-expanded={menu.open}
    class={cn("flex h-7 cursor-default items-center rounded-sm px-2 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring hover:bg-muted aria-expanded:bg-muted disabled:opacity-50", classAttribute, className)}
    onFocus={(event) => { bar.setActive(menu.name); if (typeof onFocus === "function") onFocus(event); }}
    onClick={(event) => {
      if (typeof onClick === "function") onClick(event);
      if (!event.defaultPrevented) bar.setOpen(menu.open ? null : menu.name);
    }}
    onPointerEnter={(event) => {
      if (typeof onPointerEnter === "function") onPointerEnter(event);
      if (!event.defaultPrevented && event.pointerType === "mouse" && bar.open && !menu.open && !props.disabled) bar.setOpen(menu.name);
    }}
    onKeyDown={(event) => {
      if (typeof onKeyDown === "function") onKeyDown(event);
      if (event.defaultPrevented || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
      event.preventDefault();
      bar.setOpen(menu.name, event.key === "ArrowUp");
    }}
  />;
}

export function MenubarContent({ class: classAttribute, className, ...props }: DropdownMenuContentProps) {
  const { open, trigger } = useMenu();
  if (!open) return null;
  return <AnchoredMenuPanel {...props} trigger={trigger} data-slot="menubar-content" className={cn("min-w-40", classAttribute, className)} />;
}
