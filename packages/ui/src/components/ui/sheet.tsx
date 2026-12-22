import { createContext, type ComponentChildren } from "preact";
import { type JSX, type RefObject } from "preact";
import { useContext, useLayoutEffect, useId, useRef } from "preact/hooks";
import { cn } from "../../lib/utils";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";
import { X } from "../../lib/icons";
import { Button, type ButtonProps } from "./button";

type SheetContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  dialogRef: RefObject<HTMLDialogElement>;
  titleId: string;
  descriptionId: string;
};

const SheetContext = createContext<SheetContextValue | null>(null);

function useSheetContext(): SheetContextValue {
  const context = useContext(SheetContext);
  if (context === null) throw new Error("Sheet parts must be used inside Sheet");
  return context;
}

export type SheetProps = {
  open?: Reactive<boolean>;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ComponentChildren;
};

export function Sheet({ open, defaultOpen = false, onOpenChange, children }: SheetProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  useLayoutEffect(() => {
    const element = dialogRef.current;
    if (element === null) return;
    if (isOpen && !element.open) element.showModal();
    else if (!isOpen && element.open) element.close();
  }, [isOpen]);
  const update = (next: boolean) => {
    if (next === isOpen) return;
    setOpen(next);
    onOpenChange?.(next);
  };
  return (
    <SheetContext.Provider value={{ open: isOpen, setOpen: update, dialogRef, titleId, descriptionId }}>
      {children}
    </SheetContext.Provider>
  );
}

export function SheetTrigger({ onClick, ...props }: ButtonProps) {
  const context = useSheetContext();
  return (
    <Button
      {...props}
      type="button"
      data-slot="sheet-trigger"
      aria-haspopup="dialog"
      aria-expanded={context.open}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) context.setOpen(true);
      }}
    />
  );
}

export type SheetContentProps = JSX.IntrinsicElements["div"] & {
  side?: "top" | "right" | "bottom" | "left";
  showCloseButton?: boolean;
};

const SIDES = {
  top: "inset-x-0 top-0 bottom-auto h-auto max-h-[80dvh] w-full max-w-none border-b",
  right: "inset-y-0 right-0 left-auto h-dvh max-h-none w-3/4 max-w-sm border-l",
  bottom: "inset-x-0 bottom-0 top-auto h-auto max-h-[80dvh] w-full max-w-none border-t",
  left: "inset-y-0 left-0 right-auto h-dvh max-h-none w-3/4 max-w-sm border-r",
} as const;

export function SheetContent({
  class: classes,
  className,
  children,
  side = "right",
  showCloseButton = true,
  ...props
}: SheetContentProps) {
  const context = useSheetContext();
  return (
    <dialog
      ref={context.dialogRef}
      data-slot="sheet"
      data-side={side}
      aria-labelledby={context.titleId}
      aria-describedby={context.descriptionId}
      className={cn("fixed m-0 overflow-auto bg-popover p-0 text-popover-foreground shadow-xl", SIDES[side])}
      onClose={() => {
        if (!context.dialogRef.current?.open) context.setOpen(false);
      }}
      onCancel={(event) => {
        event.preventDefault();
        context.setOpen(false);
      }}
      onClick={(event) => {
        if (event.defaultPrevented || event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        )
          context.setOpen(false);
      }}
    >
      <div
        data-slot="sheet-content"
        className={cn("flex h-full max-w-full flex-col gap-4 p-6", classes, className)}
        {...props}
      >
        {children}
        {showCloseButton && (
          <button
            type="button"
            className="absolute end-4 top-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none"
            onClick={() => context.setOpen(false)}
          >
            <X className="size-4" />
            <span className="sr-only">Close</span>
          </button>
        )}
      </div>
    </dialog>
  );
}

export function SheetHeader({ class: classes, className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div data-slot="sheet-header" className={cn("flex flex-col gap-1.5 p-0", classes, className)} {...props} />;
}

export function SheetFooter({ class: classes, className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div data-slot="sheet-footer" className={cn("mt-auto flex flex-col gap-2", classes, className)} {...props} />;
}

export function SheetTitle({ class: classes, className, ...props }: JSX.IntrinsicElements["h2"]) {
  const context = useSheetContext();
  return (
    <h2
      id={context.titleId}
      data-slot="sheet-title"
      className={cn("text-lg font-semibold text-foreground", classes, className)}
      {...props}
    />
  );
}

export function SheetDescription({ class: classes, className, ...props }: JSX.IntrinsicElements["p"]) {
  const context = useSheetContext();
  return (
    <p
      id={context.descriptionId}
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", classes, className)}
      {...props}
    />
  );
}

export function SheetClose(props: ButtonProps) {
  const context = useSheetContext();
  return <Button type="button" variant="outline" onClick={() => context.setOpen(false)} {...props} />;
}
