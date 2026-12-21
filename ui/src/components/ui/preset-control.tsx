import type { ComponentChildren } from "preact";
import { Lock, LockOpen } from "lucide-preact";
import { cn } from "../../lib/utils";
import { Button } from "./button";
import { Label } from "./label";

export type PresetControlProps = {
  controlId: string;
  label: string;
  children: ComponentChildren;
  decoration?: ComponentChildren;
  locked?: boolean | undefined;
  onToggleLock?: (() => void) | undefined;
  className?: string | undefined;
};

export function PresetControl({ controlId, label, children, decoration, locked, onToggleLock, className }: PresetControlProps) {
  return (
    <div data-slot="preset-control" class={cn("relative w-36 shrink-0 md:w-full", className)}>
      <Label for={controlId} class="pointer-events-none absolute start-2.5 top-2 z-10 text-[11px] text-muted-foreground">{label}</Label>
      {children}
      {decoration && <span aria-hidden="true" class="pointer-events-none absolute start-2.5 top-7 text-xs md:top-6.5">{decoration}</span>}
      {onToggleLock !== undefined && <Button type="button" variant="ghost" size="icon-xs" aria-pressed={Boolean(locked)} aria-label={`Lock ${label}`} title={locked ? "Unlock" : "Lock"}
        class="absolute end-6 top-1/2 size-6 -translate-y-1/2 text-muted-foreground aria-pressed:text-foreground" onClick={onToggleLock}>
        {locked ? <Lock /> : <LockOpen />}
      </Button>}
    </div>
  );
}
