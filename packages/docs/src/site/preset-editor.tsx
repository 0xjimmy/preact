import { useSignal, useSignalEffect } from "@preact/signals";
import type { ComponentChildren } from "preact";
import { Card, CardContent, CardFooter, CardHeader, cn, DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, Menu } from "@0xjimmy/preact-ui-components";

export function usePresetLocks<Key>() {
  const locks = useSignal<ReadonlySet<Key>>(new Set());
  const toggleLock = (key: Key) => {
    const next = new Set(locks.peek());
    if (next.has(key)) next.delete(key);
    else next.add(key);
    locks.value = next;
  };
  return { locks, toggleLock };
}

export function usePresetPreview<Preset>() {
  const pending = useSignal<Partial<Preset> | undefined>(undefined);
  const override = useSignal<Partial<Preset> | undefined>(undefined);
  useSignalEffect(() => {
    const next = pending.value;
    if (next === undefined) {
      override.value = undefined;
      return;
    }
    const timer = window.setTimeout(() => { override.value = next; }, 120);
    return () => window.clearTimeout(timer);
  });
  return { pending, override };
}

export function PresetEditor({ title, settings, preview, code }: {
  title: string;
  settings: ComponentChildren;
  preview: ComponentChildren;
  code?: ComponentChildren;
}) {
  return <div data-slot="designer" class={cn(
    "grid h-[calc(100dvh-3.5rem)] min-h-[32rem] grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-4 bg-background p-4 pt-1.5 sm:h-[calc(100dvh-4rem)] md:grid-cols-[12rem_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)] md:gap-6 md:p-6 md:pt-1.5 2xl:grid-cols-[14rem_minmax(0,1fr)]",
    code && "xl:grid-cols-[12rem_minmax(0,1fr)_22rem] 2xl:grid-cols-[14rem_minmax(0,1fr)_26rem]",
  )}>
    <h1 class="sr-only">{title}</h1>
    {settings}
    <div class="min-h-0 min-w-0 [&>section]:h-full">{preview}</div>
    {code}
  </div>;
}

export function PresetSettings({ label, menu, children, actions }: {
  label: string;
  menu: ComponentChildren;
  children: ComponentChildren;
  actions: ComponentChildren;
}) {
  return <Card role="complementary" aria-label={label} data-slot="preset-settings" class="order-last min-h-0 min-w-0 gap-0 rounded-2xl border-0 py-0 shadow-none ring-1 ring-border md:order-none md:max-h-full md:self-start">
    <CardHeader class="hidden border-b px-3 py-3 md:block">{menu}</CardHeader>
    <CardContent class="min-h-0 overflow-auto px-3 py-3 [scrollbar-width:thin]">
      <div class="flex gap-2.5 md:flex-col md:gap-3">{children}</div>
    </CardContent>
    <CardFooter class="flex-wrap gap-2 border-t px-3 py-3 md:flex-col md:items-stretch">{actions}</CardFooter>
  </Card>;
}

export function PresetEditorMenu({ children }: { children: ComponentChildren }) {
  return <DropdownMenu class="block w-full">
    <DropdownMenuTrigger role="button" class="flex h-9 w-full items-center justify-between rounded-lg border bg-background/35 px-2.5 text-sm font-medium hover:bg-muted">
      Menu <Menu aria-hidden="true" class="size-4" />
    </DropdownMenuTrigger>
    <DropdownMenuContent floating class="w-48">{children}</DropdownMenuContent>
  </DropdownMenu>;
}

export const presetPreviewClass = "relative flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl bg-background ring-1 ring-border";
export const presetToolbarClass = "pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5 px-2 [&>*]:pointer-events-auto";
export const presetToolbarGroupClass = "flex items-center gap-1 rounded-xl bg-card/95 p-1 shadow-xl backdrop-blur";
