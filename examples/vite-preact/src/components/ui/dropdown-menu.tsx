import { createContext } from "preact";
import { type ComponentChildren, type JSX } from "preact";
import { useContext, useEffect, useRef } from "preact/hooks";
import { cn } from "../../lib/utils";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";
import { Check } from "../../lib/icons";

type MenuContextValue = { open: boolean; setOpen: (open: boolean) => void };

const MenuContext = createContext<MenuContextValue | null>(null);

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

export function DropdownMenu({ className, open, defaultOpen = false, onOpenChange, children, ...props }: DropdownMenuProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen);
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (element !== null) element.open = isOpen;
  }, [isOpen]);
  return (
    <MenuContext.Provider value={{ open: isOpen, setOpen: (next) => { setOpen(next); onOpenChange?.(next); } }}>
      <details
        ref={ref}
        data-slot="dropdown-menu"
        className={cn("group/menu relative inline-block", className)}
        onToggle={(event) => {
          const next = event.currentTarget.open;
          if (next !== isOpen) {
            setOpen(next);
            onOpenChange?.(next);
          }
        }}
        {...props}
      >
        {children}
      </details>
    </MenuContext.Provider>
  );
}

export function DropdownMenuTrigger({ className, ...props }: JSX.IntrinsicElements["summary"]) {
  return <summary data-slot="dropdown-menu-trigger" className={cn("inline-flex list-none cursor-pointer [&::-webkit-details-marker]:hidden", className)} {...props} />;
}

export type DropdownMenuContentProps = JSX.IntrinsicElements["div"] & {
  align?: "start" | "center" | "end";
  sideOffset?: number;
};

const ALIGN = { start: "left-0", center: "left-1/2 -translate-x-1/2", end: "right-0" } as const;

export function DropdownMenuContent({ className, align = "start", sideOffset: _sideOffset = 4, ...props }: DropdownMenuContentProps) {
  const { open } = useMenu();
  if (!open) return null;
  return <div role="menu" data-slot="dropdown-menu-content" className={cn("absolute top-full z-50 mt-1 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md", ALIGN[align], className)} {...props} />;
}

export function DropdownMenuGroup(props: JSX.IntrinsicElements["div"]) {
  return <div role="group" data-slot="dropdown-menu-group" {...props} />;
}

export type DropdownMenuItemProps = JSX.IntrinsicElements["button"] & {
  inset?: boolean;
  variant?: "default" | "destructive";
  onSelect?: (event: JSX.TargetedMouseEvent<HTMLButtonElement>) => void;
};

export function DropdownMenuItem({ className, inset, variant = "default", onClick, onSelect, ...props }: DropdownMenuItemProps) {
  const { setOpen } = useMenu();
  return (
    <button
      type="button"
      role="menuitem"
      data-slot="dropdown-menu-item"
      data-variant={variant}
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 data-[variant=destructive]:text-destructive data-[variant=destructive]:hover:bg-destructive/10 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        inset && "pl-8",
        className,
      )}
      onClick={(event) => {
        onSelect?.(event);
        if (typeof onClick === "function") onClick(event);
        if (!event.defaultPrevented) setOpen(false);
      }}
      {...props}
    />
  );
}

export function DropdownMenuCheckboxItem({ className, checked, children, onChange, ...props }: Omit<JSX.IntrinsicElements["button"], "onChange" | "onSelect"> & { checked?: boolean; onChange?: (checked: boolean) => void }) {
  return (
    <DropdownMenuItem className={cn("pl-8", className)} {...props}>
      <span className="absolute left-2 flex size-3.5 items-center justify-center">{checked ? <Check className="size-4" /> : null}</span>
      {children}
    </DropdownMenuItem>
  );
}

export function DropdownMenuLabel({ className, inset, ...props }: JSX.IntrinsicElements["div"] & { inset?: boolean }) {
  return <div data-slot="dropdown-menu-label" className={cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", inset && "pl-8", className)} {...props} />;
}

export function DropdownMenuSeparator({ className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div role="separator" aria-orientation="horizontal" data-slot="dropdown-menu-separator" className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />;
}

export function DropdownMenuShortcut({ className, ...props }: JSX.IntrinsicElements["span"]) {
  return <span data-slot="dropdown-menu-shortcut" className={cn("ml-auto text-xs tracking-widest text-muted-foreground", className)} {...props} />;
}
