import {
  PresetEditor,
  PresetEditorMenu,
  PresetSettings,
  presetPreviewClass,
  presetToolbarClass,
  presetToolbarGroupClass,
  usePresetLocks,
  usePresetPreview,
} from "../../site/preset-editor";
import { useComputed, useSignal, useSignalEffect, type ReadonlySignal } from "@preact/signals";
import { useEffect, useRef } from "preact/hooks";
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  ArrowLeftRight,
  ExternalLink,
  MoveVertical,
  PresetPicker,
  Separator,
  Type,
  theme,
} from "@0xjimmy/preact-ui-components";
import { TypesetExportPanel } from "./export-panel";
import { typesetFixtures } from "./fixtures";
import {
  defaultTypeset,
  parseTypeset,
  shuffleTypeset,
  typesetControls,
  typesetFonts,
  typesetOptions,
  typesetUrl,
  typesetVariables,
  typesetWidth,
  type TypesetControl,
  type TypesetSettings,
} from "./model";

export { TypesetDocsPage } from "./docs";

function TypesetArticle({ settings }: { settings: ReadonlySignal<TypesetSettings> }) {
  const value = settings.value;
  const Fixture = typesetFixtures[value.item];
  const fonts = typesetFonts(value, ["geist", "geist-mono"]);
  return (
    <>
      {fonts && <link rel="stylesheet" href={fonts} />}
      <article
        aria-label="Typeset sample content"
        class="typeset mx-auto w-full min-w-0 [overflow-wrap:anywhere] @max-[48rem]/sample:text-[length:calc(var(--typeset-size)*1.125)]"
        style={{ ...typesetVariables(value), maxInlineSize: `calc(${parseFloat(typesetWidth(value.measure))} * var(--typeset-size))` }}
      >
        <Fixture />
      </article>
    </>
  );
}

export function TypesetPreviewPage({ name }: { name?: string }) {
  const settings = useSignal(parseTypeset("", name));
  useEffect(() => {
    settings.value = parseTypeset(window.location.search, name);
  }, [name, settings]);

  return (
    <main class="@container/sample min-h-dvh bg-background px-6 pt-8 pb-20 sm:px-10 md:pt-24">
      <TypesetArticle settings={settings} />
    </main>
  );
}

type TypesetHistory = { items: readonly TypesetSettings[]; index: number };

function toggleTheme() {
  theme.value = document.documentElement.classList.contains("dark") ? "light" : "dark";
}

function setEditorUrl(settings: TypesetSettings) {
  const url = typesetUrl(window.location.pathname, settings);
  window.history.replaceState(window.history.state, "", `${url}${window.location.hash}`);
}

function useTypesetState() {
  const history = useSignal<TypesetHistory>({ items: [defaultTypeset], index: 0 });
  const { locks, toggleLock } = usePresetLocks<TypesetControl>();
  const { pending: pendingPreview, override: previewOverride } = usePresetPreview<TypesetSettings>();
  const settings = useComputed(() => {
    const { items, index } = history.value;
    return items[index] ?? defaultTypeset;
  });
  const previewSettings = useComputed(() => {
    const selected = settings.value;
    const preview = previewOverride.value;
    return preview === undefined ? selected : { ...selected, ...preview };
  });
  const record = (next: TypesetSettings) => {
    const previous = settings.peek();
    if (typesetControls.every(([key]) => previous[key] === next[key]) && previous.item === next.item) return;
    const current = history.peek();
    const items = [...current.items.slice(0, current.index + 1), next].slice(-100);
    history.value = { items, index: items.length - 1 };
    setEditorUrl(next);
  };
  const select = (name: keyof TypesetSettings, value: string) => {
    if (!typesetOptions[name].some((option) => option.value === value)) return;
    record({ ...settings.peek(), [name]: value });
  };
  const preview = (name: TypesetControl, value: string | undefined) => {
    pendingPreview.value = value === undefined ? undefined : { [name]: value };
  };
  const step = (direction: -1 | 1) => {
    const current = history.peek();
    const index = current.index + direction;
    const next = current.items[index];
    if (next === undefined) return;
    history.value = { ...current, index };
    setEditorUrl(next);
  };
  const shuffle = () => record(shuffleTypeset(settings.peek(), locks.peek()));
  const reset = () => record({ ...defaultTypeset, item: settings.peek().item });
  useEffect(() => {
    const readUrl = () => {
      history.value = { items: [parseTypeset(window.location.search)], index: 0 };
    };
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        event.defaultPrevented ||
        (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select, dialog, [role=dialog], [role=menu]") !== null))
      )
        return;
      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && !event.altKey && (key === "z" || key === "y")) {
        const current = history.peek();
        const direction = key === "y" || event.shiftKey ? 1 : -1;
        if (current.items[current.index + direction] === undefined) return;
        event.preventDefault();
        step(direction);
      } else if (!event.altKey && !event.ctrlKey && !event.metaKey) {
        if (key === "r") event.shiftKey ? reset() : shuffle();
        else if (key === "d") toggleTheme();
        else return;
        event.preventDefault();
      }
    };

    readUrl();
    window.addEventListener("popstate", readUrl);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("popstate", readUrl);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return { settings, previewSettings, preview, locks, select, shuffle, reset, step, toggleLock, history };
}

type EditorState = ReturnType<typeof useTypesetState>;

function TypesetMenu({ editor }: { editor: EditorState }) {
  const past = editor.history.value;
  return (
    <PresetEditorMenu>
      <DropdownMenuItem onClick={editor.shuffle}>
        Shuffle <DropdownMenuShortcut>R</DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem onClick={toggleTheme}>
        Light/Dark <DropdownMenuShortcut>D</DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem disabled={past.index === 0} onClick={() => editor.step(-1)}>
        Undo <DropdownMenuShortcut>Ctrl+Z</DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem disabled={past.index + 1 >= past.items.length} onClick={() => editor.step(1)}>
        Redo <DropdownMenuShortcut>Ctrl+Shift+Z</DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={editor.reset}>
        Reset <DropdownMenuShortcut>Shift+R</DropdownMenuShortcut>
      </DropdownMenuItem>
    </PresetEditorMenu>
  );
}

const pickerIcons = {
  measure: <ArrowLeftRight />,
  heading: <span class="text-base">Aa</span>,
  body: <span class="text-base">Aa</span>,
  mono: <span class="text-base">Aa</span>,
  scale: <Type />,
  leading: <Type class="border-y" />,
  flow: <MoveVertical class="border-y" />,
};

function TypesetCodeDrawer({ settings }: { settings: ReadonlySignal<TypesetSettings> }) {
  const mobile = useSignal(true);
  useEffect(() => {
    const query = window.matchMedia("(width < 48rem)");
    const sync = () => {
      mobile.value = query.matches;
    };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, [mobile]);
  return (
    <Drawer swipeDirection={mobile.value ? "down" : "right"} showSwipeHandle={mobile.value}>
      <DrawerTrigger variant="outline" size="sm" class="grow md:w-full xl:hidden">
        Get Code
      </DrawerTrigger>
      <DrawerContent class="max-md:max-h-[85svh]" aria-label="Typeset code and installation">
        <DrawerHeader class="pb-3">
          <DrawerTitle>Get Code</DrawerTitle>
          <DrawerDescription>Install Typeset with the values you picked.</DrawerDescription>
        </DrawerHeader>
        <TypesetExportPanel settings={settings} />
        <DrawerFooter class="flex-row justify-between pt-3">
          <Button asChild variant="ghost" size="sm">
            <a href="/typeset/docs">Read the docs</a>
          </Button>
          <DrawerClose size="sm">Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function TypesetCustomizer({ editor }: { editor: EditorState }) {
  const value = editor.settings.value;
  const locks = editor.locks.value;
  return (
    <PresetSettings
      label="Typeset settings"
      menu={<TypesetMenu editor={editor} />}
      actions={
        <>
          <Button type="button" variant="outline" size="sm" class="grow md:w-full" onClick={editor.shuffle}>
            Shuffle
          </Button>
          <TypesetCodeDrawer settings={editor.settings} />
        </>
      }
    >
      {typesetControls.map(([key, label]) => (
        <div key={key} class={key === "measure" ? "max-[28rem]:hidden" : undefined}>
          {(key === "heading" || key === "scale") && <Separator class="mb-3 hidden md:-mx-3 md:block md:w-auto" />}
          <PresetPicker
            label={label}
            icon={pickerIcons[key]}
            options={typesetOptions[key]}
            selectedLabel={key === "heading" && value.heading === "inherit" ? (typesetOptions.body.find((font) => font.value === value.body)?.label ?? "Geist") : undefined}
            locked={locks.has(key)}
            onToggleLock={() => editor.toggleLock(key)}
            value={value[key]}
            onValueChange={(next) => editor.select(key, next)}
            onPreview={(next) => editor.preview(key, next)}
          />
        </div>
      ))}
    </PresetSettings>
  );
}

function TypesetPreview({ editor }: { editor: EditorState }) {
  const fixture = useComputed(() => editor.settings.value.item);
  const body = useRef<HTMLDivElement>(null);
  useSignalEffect(() => {
    void fixture.value;
    body.current?.scrollTo(0, 0);
  });
  return (
    <section aria-label="Typeset preview" class={`${presetPreviewClass} @container/sample`}>
      <div ref={body} class="min-h-0 flex-1 overflow-auto px-6 pt-8 pb-20 @min-[40rem]/sample:px-10 @min-[48rem]/sample:pt-24">
        <TypesetArticle settings={editor.previewSettings} />
      </div>
      <div class={presetToolbarClass}>
        <div class={presetToolbarGroupClass} role="group" aria-label="Preview content">
          {typesetOptions.item.map((option, index) => (
            <Button
              key={option.value}
              type="button"
              size="xs"
              variant="ghost"
              class="h-7 min-w-7 rounded-lg text-xs text-muted-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground"
              aria-pressed={fixture.value === option.value}
              aria-label={`${String(index + 1).padStart(2, "0")} ${option.label}`}
              title={option.label}
              onClick={() => editor.select("item", option.value)}
            >
              {String(index + 1).padStart(2, "0")}
            </Button>
          ))}
        </div>
        <div class={presetToolbarGroupClass}>
          <Button asChild variant="ghost" size="xs" class="h-7 text-xs text-muted-foreground">
            <a href={typesetUrl(`/preview/typeset/${fixture.value}`, editor.settings.value)} target="_blank" rel="noreferrer">
              <ExternalLink class="md:hidden" aria-hidden="true" />
              <span class="max-md:sr-only">Open in New Tab</span>
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}

export function TypesetPage() {
  const editor = useTypesetState();
  return (
    <PresetEditor
      title="Typeset editor"
      settings={<TypesetCustomizer editor={editor} />}
      preview={<TypesetPreview editor={editor} />}
      code={
        <aside class="hidden min-h-0 min-w-0 xl:flex xl:flex-col xl:items-start xl:gap-3" aria-label="Typeset code and installation">
          <div class="flex max-h-[calc(100dvh-16rem)] w-full min-w-0 flex-col overflow-hidden rounded-2xl bg-background ring-1 ring-border">
            <TypesetExportPanel settings={editor.settings} />
          </div>
          <Button asChild size="sm" variant="ghost" class="text-muted-foreground">
            <a href="/typeset/docs">Read the docs</a>
          </Button>
        </aside>
      }
    />
  );
}
