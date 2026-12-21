import { createContext } from "preact";
import { type ComponentChildren, type JSX } from "preact";
import { useContext, useEffect, useId, useRef } from "preact/hooks";
import { useSignal, type Signal } from "@preact/signals";
import { cn } from "../../lib/utils";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";
import { Check, ChevronDown } from "../../lib/icons";

type SelectItemData = { value: string; label: string; disabled: boolean };

type SelectContextValue = {
  value: string;
  setValue: (value: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  items: Signal<SelectItemData[]>;
  triggerId: string;
  contentId: string;
  disabled: boolean;
};

const SelectContext = createContext<SelectContextValue | null>(null);

function useSelect(): SelectContextValue {
  const context = useContext(SelectContext);
  if (context === null) throw new Error("Select parts must be used inside Select");
  return context;
}

export type SelectProps = {
  value?: Reactive<string>;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: Reactive<boolean>;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  name?: string;
  required?: boolean;
  children?: ComponentChildren;
};

/** Accessible listbox select with signal state and no positioning dependency. */
export function Select({ value, defaultValue = "", onValueChange, open, defaultOpen = false, onOpenChange, disabled = false, name, required, children }: SelectProps) {
  const [current, setCurrent] = useControllable(value, defaultValue);
  const [isOpen, setOpen] = useControllable(open, defaultOpen);
  const items = useSignal<SelectItemData[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerId = useId();
  const contentId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <SelectContext.Provider
      value={{
        value: current,
        setValue: (next) => {
          setCurrent(next);
          onValueChange?.(next);
        },
        open: isOpen,
        setOpen: (next) => {
          if (disabled) return;
          setOpen(next);
          onOpenChange?.(next);
        },
        items,
        triggerId,
        contentId,
        disabled,
      }}
    >
      <div ref={rootRef} data-slot="select" className="relative">
        {children}
        {name !== undefined && <input type="hidden" name={name} value={current} required={required} />}
      </div>
    </SelectContext.Provider>
  );
}

export function SelectTrigger({ className, children, onClick, onKeyDown, ...props }: JSX.IntrinsicElements["button"]) {
  const context = useSelect();
  return (
    <button
      type="button"
      id={context.triggerId}
      role="combobox"
      aria-expanded={context.open}
      aria-controls={context.contentId}
      aria-haspopup="listbox"
      disabled={context.disabled}
      data-slot="select-trigger"
      className={cn(
        "flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive dark:bg-input/30 [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      onClick={(event) => {
        context.setOpen(!context.open);
        if (typeof onClick === "function") onClick(event);
      }}
      onKeyDown={(event) => {
        if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
          event.preventDefault();
          context.setOpen(true);
          queueMicrotask(() => {
            const content = document.getElementById(context.contentId);
            const options = content?.querySelectorAll<HTMLElement>('[role="option"]:not([disabled])') ?? [];
            const list = Array.from(options);
            (event.key === "ArrowUp" ? list[list.length - 1] : list[0])?.focus();
          });
        }
        if (typeof onKeyDown === "function") onKeyDown(event);
      }}
      {...props}
    >
      {children}
      <ChevronDown className="opacity-50" />
    </button>
  );
}

export function SelectValue({ className, placeholder = "Select an option", ...props }: JSX.IntrinsicElements["span"] & { placeholder?: string }) {
  const context = useSelect();
  const selected = context.items.value.find((item) => item.value === context.value);
  return (
    <span data-slot="select-value" className={cn("line-clamp-1 flex items-center gap-2", !selected && "text-muted-foreground", className)} {...props}>
      {selected?.label ?? placeholder}
    </span>
  );
}

export function SelectContent({ className, children, ...props }: JSX.IntrinsicElements["div"]) {
  const context = useSelect();
  return (
    <div
      id={context.contentId}
      role="listbox"
      aria-labelledby={context.triggerId}
      hidden={!context.open}
      data-slot="select-content"
      className={cn("absolute left-0 top-full z-50 mt-1 max-h-72 w-full min-w-32 overflow-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md", className)}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          context.setOpen(false);
          document.getElementById(context.triggerId)?.focus();
        }
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export type SelectItemProps = Omit<JSX.IntrinsicElements["button"], "value" | "disabled"> & { value: string; disabled?: boolean };

export function SelectItem({ className, value, disabled = false, children, onClick, ...props }: SelectItemProps) {
  const context = useSelect();
  const label = typeof children === "string" || typeof children === "number" ? String(children) : value;
  useEffect(() => {
    const list = context.items;
    list.value = [...list.value.filter((item) => item.value !== value), { value, label, disabled }];
    return () => {
      list.value = list.value.filter((item) => item.value !== value);
    };
  }, [context.items, value, label, disabled]);
  const selected = context.value === value;
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      disabled={disabled}
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pl-2 pr-8 text-left text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      onClick={(event) => {
        context.setValue(value);
        context.setOpen(false);
        document.getElementById(context.triggerId)?.focus();
        if (typeof onClick === "function") onClick(event);
      }}
      {...props}
    >
      <span className="absolute right-2 flex size-3.5 items-center justify-center">{selected ? <Check className="size-4" /> : null}</span>
      {children}
    </button>
  );
}

export function SelectGroup(props: JSX.IntrinsicElements["div"]) {
  return <div role="group" data-slot="select-group" {...props} />;
}

export function SelectLabel({ className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div data-slot="select-label" className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)} {...props} />;
}

export function SelectSeparator({ className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div data-slot="select-separator" className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />;
}

export function SelectScrollUpButton() {
  return null;
}

export function SelectScrollDownButton() {
  return null;
}
