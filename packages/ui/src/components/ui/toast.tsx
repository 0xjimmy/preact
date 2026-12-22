import { signal } from "@preact/signals";
import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { X } from "../../lib/icons";

export type ToastVariant = "default" | "destructive" | "success";

export type ToastData = {
  id: string;
  title?: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
  action?: { label: string; onClick: () => void };
};

export type ToastInput = Omit<ToastData, "id"> | string;

const toasts = signal<ToastData[]>([]);
let counter = 0;

/** Add a toast. Returns its id so it can be dismissed early. */
export function toast(input: ToastInput): string {
  const data = typeof input === "string" ? { title: input } : input;
  const id = `toast-${++counter}`;
  toasts.value = [...toasts.peek(), { ...data, id }];
  const duration = data.duration ?? 5000;
  if (duration > 0) setTimeout(() => dismissToast(id), duration);
  return id;
}

export function dismissToast(id: string): void {
  const entries = toasts.peek();
  const next = entries.filter(entry => entry.id !== id);
  if (next.length !== entries.length) toasts.value = next;
}

export function clearToasts(): void {
  if (toasts.peek().length) toasts.value = [];
}

export type ToasterProps = JSX.IntrinsicElements["div"] & {
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "top-center" | "bottom-center";
};

const POSITIONS = {
  "top-left": "top-4 left-4 items-start",
  "top-right": "top-4 right-4 items-end",
  "bottom-left": "bottom-4 left-4 items-start",
  "bottom-right": "bottom-4 right-4 items-end",
  "top-center": "top-4 left-1/2 -translate-x-1/2 items-center",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2 items-center",
} as const;

export function Toaster({ class: classes, className, position = "bottom-right", ...props }: ToasterProps) {
  return (
    <div
      data-slot="toaster"
      aria-live="polite"
      aria-atomic="false"
      className={cn("pointer-events-none fixed z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2", POSITIONS[position], classes, className)}
      {...props}
    >
      {toasts.value.map((entry) => (
        <div
          key={entry.id}
          role={entry.variant === "destructive" ? "alert" : "status"}
          data-slot="toast"
          data-variant={entry.variant ?? "default"}
          className={cn(
            "pointer-events-auto relative flex w-full items-start gap-3 rounded-lg border bg-background p-4 text-foreground shadow-lg",
            entry.variant === "destructive" && "border-destructive/40 text-destructive",
            entry.variant === "success" && "border-emerald-600/40",
          )}
        >
          <div className="grid min-w-0 flex-1 gap-1 wrap-anywhere">
            {entry.title !== undefined && <div className="text-sm font-medium">{entry.title}</div>}
            {entry.description !== undefined && <div className="text-sm text-muted-foreground">{entry.description}</div>}
            {entry.action !== undefined && <button type="button" className="mt-1 w-fit rounded-md border px-2 py-1 text-xs font-medium hover:bg-accent" onClick={() => { entry.action?.onClick(); dismissToast(entry.id); }}>{entry.action.label}</button>}
          </div>
          <button type="button" aria-label="Dismiss notification" className="ms-auto rounded-xs opacity-60 transition-opacity hover:opacity-100" onClick={() => dismissToast(entry.id)}>
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
