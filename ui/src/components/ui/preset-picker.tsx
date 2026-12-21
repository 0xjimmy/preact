import type { ComponentChildren } from "preact";
import { ChevronDown, Lock, LockOpen } from "lucide-preact";
import { cn } from "../../lib/utils";
import { Button } from "./button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";

export type PresetPickerOption<Value extends string = string> = {
  value: Value;
  label: string;
  group?: string;
};

export type PresetPickerProps<Value extends string = string> = {
  label: string;
  options: readonly PresetPickerOption<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
  onPreview?: (value: Value | undefined) => void;
  renderOption?: (option: PresetPickerOption<Value>) => ComponentChildren;
  selectedLabel?: string | undefined;
  icon?: ComponentChildren;
  locked?: boolean;
  onToggleLock?: () => void;
  className?: string;
  panelClassName?: string;
};

export function PresetPicker<Value extends string>({
  label, options, value, onValueChange, onPreview, renderOption, selectedLabel, icon,
  locked = false, onToggleLock, className, panelClassName,
}: PresetPickerProps<Value>) {
  const selection = selectedLabel ?? options.find((option) => option.value === value)?.label ?? value;
  const groups = new Map<string | undefined, PresetPickerOption<Value>[]>();
  for (const option of options) {
    const entries = groups.get(option.group);
    if (entries === undefined) groups.set(option.group, [option]);
    else entries.push(option);
  }
  return (
    <div data-slot="preset-picker" class={cn("relative w-36 shrink-0 md:w-full", className)}>
      <DropdownMenu className="block w-full" onOpenChange={(open) => { if (!open) onPreview?.(undefined); }}>
        <DropdownMenuTrigger role="button" aria-label={`${label} ${selection}`}
          className={cn(
            "flex h-[60px] w-full items-center justify-between gap-1 rounded-xl border bg-background/35 px-3 text-start transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring open:bg-muted md:h-[54px] md:rounded-lg md:px-2.5",
            onToggleLock && "pe-8 md:pe-8",
          )}>
          <span class="grid min-w-0 leading-snug">
            <span class="text-xs text-muted-foreground">{label}</span>
            <span class="truncate text-[13px] font-medium" title={selection}>{selection}</span>
          </span>
          <span aria-hidden="true" class="shrink-0 [&_svg]:size-4">{icon ?? <ChevronDown />}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent floating aria-label={label} className={cn(
          "w-52 max-w-[calc(100vw-2rem)] max-h-64 overflow-y-auto rounded-xl p-1.5",
          panelClassName,
        )} onPointerLeave={() => onPreview?.(undefined)}>
          <DropdownMenuRadioGroup value={value} onValueChange={(next) => {
            onPreview?.(undefined);
            const option = options.find((entry) => entry.value === next);
            if (option !== undefined) onValueChange(option.value);
          }}>
            {[...groups].map(([group, entries]) => <DropdownMenuGroup key={group ?? ""} aria-label={group}>
              {group !== undefined && <DropdownMenuLabel>{group}</DropdownMenuLabel>}
              {entries.map((option) => <DropdownMenuRadioItem key={option.value} value={option.value}
                onPointerEnter={(event) => { if (event.pointerType === "mouse") onPreview?.(option.value); }}
                onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) onPreview?.(option.value); }}
                className="rounded-md">
                {renderOption === undefined ? option.label : renderOption(option)}
              </DropdownMenuRadioItem>)}
            </DropdownMenuGroup>)}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      {onToggleLock !== undefined && <Button type="button" variant="ghost" size="icon-xs"
        aria-label={`Lock ${label}`} aria-pressed={locked} title={locked ? "Unlock for shuffle" : "Keep this value when shuffling"}
        class="absolute end-1.5 top-1/2 size-7 -translate-y-1/2 text-muted-foreground aria-pressed:bg-accent aria-pressed:text-foreground"
        onClick={onToggleLock}>
        {locked ? <Lock /> : <LockOpen />}
      </Button>}
    </div>
  );
}
