import { createContext, type ComponentChildren } from "preact";
import { type JSX, type RefObject } from "preact";
import { useContext, useEffect, useId, useRef } from "preact/hooks";
import { cn } from "../../lib/utils";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";
import { X } from "../../lib/icons";
import { Button, type ButtonProps } from "./button";

type DialogContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  dialogRef: RefObject<HTMLDialogElement>;
  titleId: string;
  descriptionId: string;
};

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialogContext(): DialogContextValue {
  const context = useContext(DialogContext);
  if (context === null) throw new Error("Dialog parts must be used inside Dialog");
  return context;
}

export type DialogProps = {
  open?: Reactive<boolean>;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ComponentChildren;
};

/** Accessible modal built on the native `<dialog>` element. */
export function Dialog({ open, defaultOpen = false, onOpenChange, children }: DialogProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    const element = dialogRef.current;
    if (element === null) return;
    if (isOpen && !element.open) element.showModal();
    else if (!isOpen && element.open) element.close();
  }, [isOpen]);
  const update = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };
  return (
    <DialogContext.Provider value={{ open: isOpen, setOpen: update, dialogRef, titleId, descriptionId }}>
      {children}
    </DialogContext.Provider>
  );
}

export function DialogTrigger({ onClick, ...props }: ButtonProps) {
  const context = useDialogContext();
  return (
    <Button
      type="button"
      data-slot="dialog-trigger"
      aria-haspopup="dialog"
      onClick={(event) => {
        context.setOpen(true);
        if (typeof onClick === "function") onClick(event);
      }}
      {...props}
    />
  );
}

export type DialogContentProps = JSX.IntrinsicElements["div"] & {
  showCloseButton?: boolean;
};

export function DialogContent({ className, children, showCloseButton = true, ...props }: DialogContentProps) {
  const context = useDialogContext();
  return (
    <dialog
      ref={context.dialogRef}
      data-slot="dialog"
      aria-labelledby={context.titleId}
      aria-describedby={context.descriptionId}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-lg border bg-background p-0 text-foreground shadow-lg backdrop:bg-black/50 open:grid"
      onClose={() => context.setOpen(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) context.setOpen(false);
      }}
    >
      <div data-slot="dialog-content" className={cn("relative grid gap-4 p-6", className)} {...props}>
        {children}
        {showCloseButton && (
          <button
            type="button"
            data-slot="dialog-close"
            className="absolute right-4 top-4 rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none disabled:pointer-events-none"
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

export function DialogHeader({ className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div data-slot="dialog-header" className={cn("flex flex-col gap-2 text-center sm:text-left", className)} {...props} />;
}

export function DialogFooter({ className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div data-slot="dialog-footer" className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)} {...props} />;
}

export function DialogTitle({ className, ...props }: JSX.IntrinsicElements["h2"]) {
  const context = useDialogContext();
  return <h2 id={context.titleId} data-slot="dialog-title" className={cn("text-lg font-semibold leading-none", className)} {...props} />;
}

export function DialogDescription({ className, ...props }: JSX.IntrinsicElements["p"]) {
  const context = useDialogContext();
  return <p id={context.descriptionId} data-slot="dialog-description" className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

export function DialogClose(props: ButtonProps) {
  const context = useDialogContext();
  return <Button type="button" variant="outline" data-slot="dialog-close" onClick={() => context.setOpen(false)} {...props} />;
}
