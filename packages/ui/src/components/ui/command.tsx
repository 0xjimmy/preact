import { createContext, type ComponentChildren, type JSX } from "preact";
import { useContext, useMemo } from "preact/hooks";
import { computed, useSignal, type Signal } from "@preact/signals";
import { cn } from "../../lib/utils";
import { Search } from "../../lib/icons";
import { Dialog, DialogContent, DialogDescription, DialogTitle, type DialogProps } from "./dialog";

const CommandContext = createContext<Signal<string> | null>(null);
const enabledItem = "[data-command-item]:not([hidden]):not(:disabled)";

function useCommand() {
  const context = useContext(CommandContext);
  if (context === null) throw new Error("Command parts must be used inside Command");
  return context;
}

export function Command({ className, ...props }: JSX.IntrinsicElements["div"]) {
  const query = useSignal("");
  return (
    <CommandContext.Provider value={query}>
      <div
        data-slot="command"
        className={cn(
          "group/command flex h-full w-full flex-col overflow-hidden rounded-md bg-popover text-popover-foreground",
          className,
        )}
        {...props}
      />
    </CommandContext.Provider>
  );
}

export function CommandInput({
  className,
  onInput,
  onKeyDown,
  ...props
}: Omit<JSX.IntrinsicElements["input"], "value">) {
  const query = useCommand();
  return (
    <div data-slot="command-input-wrapper" className="flex h-9 items-center gap-2 border-b px-3">
      <Search aria-hidden="true" className="size-4 shrink-0 opacity-50" />
      <input
        data-slot="command-input"
        value={query}
        className={cn(
          "h-full min-w-0 flex-1 rounded-md bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        onInput={(event) => {
          query.value = event.currentTarget.value;
          if (typeof onInput === "function") onInput(event);
        }}
        onKeyDown={(event) => {
          if (typeof onKeyDown === "function") onKeyDown(event);
          if (event.defaultPrevented || (event.key !== "ArrowDown" && event.key !== "Enter")) return;
          const root = event.currentTarget.closest('[data-slot="command"]');
          const first = root?.querySelector<HTMLButtonElement>(enabledItem);
          if (first === undefined || first === null) return;
          event.preventDefault();
          if (event.key === "Enter") first.click();
          else first.focus();
        }}
        {...props}
      />
    </div>
  );
}

export function CommandList({ className, onKeyDown, ...props }: JSX.IntrinsicElements["div"]) {
  return (
    <div
      role="listbox"
      aria-label="Commands"
      data-slot="command-list"
      className={cn("max-h-72 scroll-py-1 overflow-y-auto overflow-x-hidden p-1", className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
          event.preventDefault();
          const visible = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(enabledItem));
          const index = visible.indexOf(document.activeElement as HTMLElement);
          const next =
            event.key === "ArrowDown"
              ? (visible[index + 1] ?? visible[0])
              : (visible[index - 1] ?? visible[visible.length - 1]);
          next?.focus();
        }
      }}
      {...props}
    />
  );
}

export function CommandEmpty({ className, ...props }: JSX.IntrinsicElements["div"]) {
  if (!useCommand().value) return null;
  return (
    <div
      data-slot="command-empty"
      className={cn("py-6 text-center text-sm group-has-[[data-command-item]:not([hidden])]/command:hidden", className)}
      {...props}
    />
  );
}

export function CommandGroup({
  className,
  heading,
  children,
  ...props
}: JSX.IntrinsicElements["div"] & { heading?: string }) {
  return (
    <div
      data-slot="command-group"
      className={cn(
        "overflow-hidden p-1 text-foreground not-has-[[data-command-item]:not([hidden])]:hidden",
        className,
      )}
      {...props}
    >
      {heading !== undefined && <div class="px-2 py-1.5 text-xs font-medium text-muted-foreground">{heading}</div>}
      {children}
    </div>
  );
}

export type CommandItemProps = Omit<JSX.IntrinsicElements["button"], "onSelect"> & {
  value?: string;
  onSelect?: (value: string) => void;
};

export function CommandItem({ className, value, children, onClick, onSelect, ...props }: CommandItemProps) {
  const query = useCommand();
  const label = value ?? (typeof children === "string" || typeof children === "number" ? String(children) : "");
  const hidden = useMemo(() => {
    const text = label.toLowerCase();
    return computed(() => !text.includes(query.value.toLowerCase()));
  }, [label, query]);
  return (
    <button
      type="button"
      role="option"
      aria-selected="false"
      data-command-item
      data-slot="command-item"
      hidden={hidden}
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      onClick={(event) => {
        onSelect?.(label);
        if (typeof onClick === "function") onClick(event);
      }}
      {...props}
    >
      {children}
    </button>
  );
}

export function CommandSeparator({ className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div data-slot="command-separator" className={cn("h-px bg-border", className)} {...props} />;
}

export function CommandShortcut({ className, ...props }: JSX.IntrinsicElements["span"]) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn("ms-auto text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  );
}

export type CommandDialogProps = {
  open?: DialogProps["open"];
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: string;
  description?: string;
  children?: ComponentChildren;
  className?: string;
};

export function CommandDialog({
  open,
  defaultOpen = false,
  onOpenChange,
  title = "Command Menu",
  description = "Search for a command to run",
  children,
  className,
}: CommandDialogProps) {
  return (
    <Dialog
      defaultOpen={defaultOpen}
      {...(open === undefined ? {} : { open })}
      {...(onOpenChange === undefined ? {} : { onOpenChange })}
    >
      <DialogContent dialogClassName="max-w-lg" className={cn("overflow-hidden p-0", className)}>
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{description}</DialogDescription>
        <Command className="[&_[data-slot=command-input-wrapper]]:h-12 [&_[data-slot=command-input-wrapper]]:border-0">
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  );
}
