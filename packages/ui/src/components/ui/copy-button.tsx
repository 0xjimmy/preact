import { useSignal, useSignalEffect } from "@preact/signals";
import type { ComponentChildren } from "preact";
import { Check, Copy } from "../../lib/icons";
import { Button, type ButtonProps } from "./button";

export type CopyButtonProps = Omit<ButtonProps, "children" | "value"> & {
  value: string | (() => string);
  label?: string;
  icon?: ComponentChildren;
};

export function CopyButton({ value, label, icon, variant = "ghost", size = label ? "sm" : "icon-xs", onClick, ...props }: CopyButtonProps) {
  const status = useSignal<"" | "Copied" | "Copy failed">("");
  useSignalEffect(() => {
    if (!status.value) return;
    const timer = window.setTimeout(() => { status.value = ""; }, 2000);
    return () => window.clearTimeout(timer);
  });

  return <>
    <Button data-slot="copy-button" data-copied={status.value === "Copied" || undefined} aria-label={label ?? "Copy"}
      type="button" variant={variant} size={size} {...props} onClick={async (event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        try {
          await navigator.clipboard.writeText(typeof value === "function" ? value() : value);
          status.value = "Copied";
        } catch {
          status.value = "Copy failed";
        }
      }}>
      {status.value === "Copied" ? <Check aria-hidden="true" /> : icon ?? <Copy aria-hidden="true" />}
      {label !== undefined && (status.value || label)}
    </Button>
    <span aria-live="polite" class="sr-only">{status.value}</span>
  </>;
}
