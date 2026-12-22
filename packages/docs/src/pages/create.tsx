import { createProject } from "../site/commands";
import { Installation } from "../site/installation";
import { useSignal, useSignalEffect } from "@preact/signals";
import { useQuery } from "../site/location";
import type { ComponentChildren } from "preact";
import {
  BASE_COLORS,
  BASE_COLOR_LABELS,
  BASE_COLOR_SWATCHES,
  Button,
  ChartPlaceholder,
  Check,
  CodeBlock,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CopyButton,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
  Kbd,
  PortfolioPreview,
  PowerUsage,
  PresetPicker,
  Separator,
  STYLES,
  STYLE_PRESETS,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  cn,
  defaultTheme,
  theme,
} from "@0xjimmy/preact-ui-components";
import { accents as ACCENTS, fonts as FONTS, menus as MENUS, parsePreset, presetAttributes, presetCss, presetTokens, type Preset } from "@0xjimmy/preact-ui-components/preset";

import { components } from "../../.generated/navigation.json";
import { WhenOpen } from "../site/when-open";
import {
  PresetEditor,
  PresetEditorMenu,
  PresetSettings,
  presetPreviewClass,
  presetToolbarClass,
  presetToolbarGroupClass,
  usePresetLocks,
  usePresetPreview,
} from "../site/preset-editor";
import { ComponentSamples, fontLabels } from "./create-specimen";
import { homePowerReadings } from "./home-data";
import { PairingCodeSample, SidebarMenuSamples } from "./home-preview";

type Field = keyof Preset;
const initial: Preset = {
  style: "rhea",
  baseColor: defaultTheme.baseColor,
  radius: defaultTheme.radius,
  theme: "neutral",
  chartColor: "neutral",
  heading: "default",
  body: "default",
  menu: "solid",
  menuAccent: "subtle",
};

const radiusValues = [0, 4, 8, 10, 12, 16, 24];

const componentExamples = components.map(({ slug, title }) => ({ name: `${slug}-example`, title }));
const previews = [{ name: "preview-02", title: "Portfolio" }, { name: "preview", title: "Preview" }, ...componentExamples];

function CreatePreview({ preset, name, children, defer = false }: { preset: Preset; name: string; children?: ComponentChildren; defer?: boolean }) {
  return (
    <div
      {...presetAttributes(preset)}
      class={cn(
        "@container relative size-full overflow-auto bg-background text-foreground [scrollbar-width:none] [&_[data-slot=card-title]]:font-[var(--preset-heading-font)]",
        preset.style === "rhea" && "[&_[data-slot=card]]:rounded-[calc(var(--radius)*2.4)]!",
      )}
      style={{ ...presetTokens(preset), fontFamily: "var(--preset-body-font)" }}
    >
      {name === "preview" ? (
        <ComponentSamples preset={preset} />
      ) : name === "preview-02" ? (
        <PortfolioPreview
          defer={defer}
          barColor={preset.chartColor === "neutral" ? "var(--chart-2)" : "var(--chart-1)"}
          compact={preset.style === "lyra" || preset.style === "mira"}
          pairing={<PairingCodeSample />}
          sidebar={<SidebarMenuSamples />}
          powerUsage={<PowerUsage plot={<ChartPlaceholder />} readings={homePowerReadings} current={3.4} solar={1.2} />}
        />
      ) : (
        <div class="grid min-h-full place-items-center p-6">{children}</div>
      )}
    </div>
  );
}

export function CreatePreviewPage({ name, children }: { name: string; children?: ComponentChildren }) {
  const { query } = useQuery();
  const preset = parsePreset(query["preset"] ?? "") ?? initial;
  return (
    <main aria-label="Theme preview" class="h-dvh min-w-0">
      <CreatePreview preset={preset} name={name}>
        {children}
      </CreatePreview>
    </main>
  );
}

function random<T>(values: readonly T[], current: T): T {
  const options = values.filter((value) => value !== current);
  return options[Math.floor(Math.random() * options.length)] ?? current;
}

export function CreatePage({ preview }: { preview: (slug: string) => ComponentChildren }) {
  const { query, route } = useQuery();
  const previewName = previews.find(({ name }) => name === query["item"])?.name ?? "preview-02";
  const history = useSignal<{ entries: readonly Preset[]; index: number }>({ entries: [initial], index: 0 });
  const importOpen = useSignal(false);
  const codeOpen = useSignal(false);
  const navigateOpen = useSignal(false);
  function selectPreview(name: string) {
    route(name === "preview-02" ? "/create" : `/create?item=${name}`);
    navigateOpen.value = false;
  }
  const { locks, toggleLock } = usePresetLocks<Field>();
  const { pending, override } = usePresetPreview<Preset>();
  const draft = useSignal("");
  const error = useSignal("");
  const { entries, index } = history.value;
  const current = entries[index] ?? initial;
  function commit(next: Preset) {
    const { entries, index } = history.peek();
    const previous = entries[index] ?? initial;
    if (JSON.stringify(previous) === JSON.stringify(next)) return;
    const replacement = [...entries.slice(0, index + 1), next].slice(-50);
    history.value = { entries: replacement, index: replacement.length - 1 };
  }
  function changeHistory(step: -1 | 1) {
    const { entries, index } = history.peek();
    const next = index + step;
    if (next >= 0 && next < entries.length) history.value = { entries, index: next };
  }
  function toggleTheme() {
    theme.value = document.documentElement.classList.contains("dark") ? "light" : "dark";
  }
  function update<K extends Field>(key: K, value: Preset[K]) {
    commit({ ...current, [key]: value });
  }
  useSignalEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        document.querySelector("dialog[open]") ||
        (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable=true], [role=menu]"))
      )
        return;
      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && !event.altKey && (key === "z" || key === "p")) {
        event.preventDefault();
        if (key === "p") navigateOpen.value = true;
        else changeHistory(event.shiftKey ? 1 : -1);
      } else if (!event.ctrlKey && !event.metaKey && !event.altKey) {
        if (key === "r") {
          if (event.shiftKey) commit(initial);
          else shuffle();
        } else if (key === "d") toggleTheme();
        else if (key === "o") importOpen.value = true;
      }
    }
    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  });
  function shuffle() {
    const { entries, index } = history.peek();
    const next = { ...(entries[index] ?? initial) };
    const set = <K extends Field>(key: K, options: readonly Preset[K][]) => {
      if (!locks.peek().has(key)) next[key] = random(options, next[key]);
    };
    set("style", STYLES);
    set("baseColor", BASE_COLORS);
    set("theme", BASE_COLORS);
    set("chartColor", BASE_COLORS);
    set("heading", FONTS);
    set("body", FONTS);
    set("radius", [0, 4, 8, 10, 12, 16, 24]);
    set("menu", MENUS);
    set("menuAccent", ACCENTS);
    commit(next);
  }
  function importPreset() {
    const parsed = parsePreset(draft.value);
    error.value = parsed === null ? "Enter a valid Create preset." : "";
    if (parsed !== null) {
      commit(parsed);
      importOpen.value = false;
    }
  }

  function select<K extends Field>(key: K, name: string, options: readonly Preset[K][], label: (option: Preset[K]) => string = String, icon?: ComponentChildren) {
    return (
      <PresetPicker
        label={name}
        options={options.map((value) => ({ value: String(value), label: label(value) }))}
        value={String(current[key])}
        icon={icon}
        locked={locks.value.has(key)}
        onToggleLock={() => toggleLock(key)}
        onValueChange={(value) => {
          const next = options.find((option) => String(option) === value);
          if (next !== undefined) update(key, next);
        }}
        onPreview={(value) => {
          const next = options.find((option) => String(option) === value);
          pending.value = next === undefined ? undefined : { [key]: next };
        }}
      />
    );
  }

  function swatch(color: Preset["baseColor"]) {
    return <span class="block size-4 rounded-full" style={{ background: `color-mix(in oklab, ${BASE_COLOR_SWATCHES[color]}, white 62%)` }} />;
  }

  const radiusOptions = [...new Set([...radiusValues, current.radius])].sort((a, b) => a - b);

  return (
    <>
      <PresetEditor
        title="Create"
        preview={
          <section aria-label="Theme preview" class={presetPreviewClass}>
            <CreatePreview defer key={previewName} preset={{ ...current, ...override.value }} name={previewName}>
              {previewName.endsWith("-example") && preview(previewName.slice(0, -"-example".length))}
            </CreatePreview>
            <div class={cn(presetToolbarClass, "justify-between px-3")}>
              <Button asChild variant="ghost" size="xs" class="h-8 rounded-xl bg-card/95 text-xs text-foreground shadow-sm">
                <a href="/create/docs">Preset guide</a>
              </Button>
              <div class={presetToolbarGroupClass} role="group" aria-label="Preview layout">
                {["preview-02", "preview"].map((name, index) => (
                  <Button
                    key={name}
                    type="button"
                    variant="ghost"
                    size="sm"
                    class="h-7 min-w-0 px-2 text-xs text-muted-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground"
                    aria-pressed={previewName === name}
                    onClick={() => selectPreview(name)}
                  >
                    {index === 0 ? "01" : "02"}
                  </Button>
                ))}
              </div>
            </div>
          </section>
        }
        settings={
          <PresetSettings
            label="Theme settings"
            menu={
              <PresetEditorMenu>
                <DropdownMenuItem
                  onClick={() => {
                    navigateOpen.value = true;
                  }}
                >
                  Navigate… <Kbd class="ms-auto">Ctrl+P</Kbd>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    importOpen.value = true;
                  }}
                >
                  Open Preset…
                </DropdownMenuItem>
                <DropdownMenuItem onClick={shuffle}>Shuffle</DropdownMenuItem>
                <DropdownMenuItem onClick={toggleTheme}>Light/Dark</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled={index === 0} onClick={() => changeHistory(-1)}>
                  Undo
                </DropdownMenuItem>
                <DropdownMenuItem disabled={index >= entries.length - 1} onClick={() => changeHistory(1)}>
                  Redo
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => commit(initial)}>Reset</DropdownMenuItem>
              </PresetEditorMenu>
            }
            actions={
              <>
                <CopyButton
                  label="Copy preset"
                  value={() => JSON.stringify(current, null, 2)}
                  variant="outline"
                  class="min-w-0 flex-1 justify-center px-2 text-xs whitespace-nowrap md:flex-none md:justify-between"
                />
                <Dialog open={importOpen}>
                  <DialogTrigger variant="outline" size="sm">
                    <span class="md:hidden">Open</span>
                    <span class="hidden md:inline">Open Preset</span>
                  </DialogTrigger>
                  <WhenOpen open={importOpen} keep>
                    <DialogContent>
                      <DialogTitle>Open preset</DialogTitle>
                      <DialogDescription>Paste a preset exported from Create.</DialogDescription>
                      <label class="grid gap-2">
                        Preset JSON
                        <Textarea
                          class="min-h-32 font-mono text-xs"
                          value={draft}
                          onInput={(event) => {
                            draft.value = event.currentTarget.value;
                          }}
                        />
                      </label>
                      {error.value && <p role="alert">{error.value}</p>}
                      <div class="flex justify-end gap-2">
                        <DialogClose variant="outline">Cancel</DialogClose>
                        <Button onClick={importPreset}>Open</Button>
                      </div>
                    </DialogContent>
                  </WhenOpen>
                </Dialog>
                <Button type="button" variant="outline" size="sm" onClick={shuffle}>
                  Shuffle
                </Button>
                <Dialog open={codeOpen}>
                  <DialogTrigger size="sm" class="md:w-full">
                    Get Code
                  </DialogTrigger>
                  <WhenOpen open={codeOpen} keep>
                    <DialogContent>
                      <DialogTitle>Get Code</DialogTitle>
                      <DialogDescription>
                        Complete the{" "}
                        <a href="/components/installation" class="underline">
                          UI setup
                        </a>
                        , then copy the attributes and CSS from Theme.{" "}
                        <a href="/create/docs" class="underline">
                          Read the preset guide
                        </a>
                        .
                      </DialogDescription>
                      <Button asChild variant="outline" class="w-fit">
                        <a download="preset.json" href={`data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(current, null, 2))}`}>
                          Download preset.json
                        </a>
                      </Button>
                      <Tabs defaultValue="new">
                        <TabsList>
                          <TabsTrigger value="new">New Project</TabsTrigger>
                          <TabsTrigger value="existing">Existing Project</TabsTrigger>
                          <TabsTrigger value="theme">Theme</TabsTrigger>
                        </TabsList>
                        <TabsContent value="new">
                          <CodeBlock wrap mode="terminal" code={createProject} />
                        </TabsContent>
                        <TabsContent value="existing">
                          <Installation slug="styles" />
                        </TabsContent>
                        <TabsContent value="theme" class="grid gap-2">
                          <p>Set the root option on your Hono page, or copy the attributes to your HTML document. Load the preset CSS after the base theme.</p>
                          <CodeBlock
                            wrap
                            label="src/app.tsx"
                            code={`import { page } from "@0xjimmy/preact/framework";\n\nconst root = ${JSON.stringify(presetAttributes(current), null, 2)};\n\napp.get("/", page({ root, styles: [assets.style] }, () => <Home />));`}
                          />
                          <CodeBlock
                            code={`<html ${Object.entries(presetAttributes(current))
                              .map(([name, value]) => `${name}="${value}"`)
                              .join(" ")}>`}
                          />
                          <CodeBlock code={presetCss(current)} label="preset.css" />
                          <CodeBlock code={JSON.stringify(current, null, 2)} label="preset.json" downloadable downloadFileName="preset.json" />
                        </TabsContent>
                      </Tabs>
                    </DialogContent>
                  </WhenOpen>
                </Dialog>
              </>
            }
          >
            {select("style", "Style", STYLES, (style) => STYLE_PRESETS[style].label)}
            <Separator class="hidden md:block" />
            {select("baseColor", "Base Color", BASE_COLORS, (color) => BASE_COLOR_LABELS[color], swatch(current.baseColor))}
            {select("theme", "Theme", BASE_COLORS, (color) => BASE_COLOR_LABELS[color], swatch(current.theme))}
            {select("chartColor", "Chart Color", BASE_COLORS, (color) => BASE_COLOR_LABELS[color], swatch(current.chartColor))}
            <Separator class="hidden md:block" />
            {select("heading", "Heading", FONTS, (font) => fontLabels[font], <span class="text-base">Aa</span>)}
            {select("body", "Font", FONTS, (font) => fontLabels[font], <span class="text-base">Aa</span>)}
            <Separator class="hidden md:block" />
            <div class="flex h-[60px] w-36 shrink-0 flex-col justify-center rounded-lg border border-border bg-background/35 px-2.5 md:h-[52px] md:w-full">
              <span class="text-[11px] text-muted-foreground">Icon Library</span>
              <span class="text-xs font-medium">Lucide</span>
            </div>
            {select("radius", "Radius", radiusOptions, (value) => (value === 0 ? "None" : value === initial.radius ? "Default" : `${value}px`))}
            <Separator class="hidden md:block" />
            {select("menu", "Menu", MENUS, (value) => (value === "solid" ? "Default / Solid" : "Outline"))}
            {select("menuAccent", "Menu Accent", ACCENTS, (value) => (value === "subtle" ? "Subtle" : "Strong"))}
          </PresetSettings>
        }
      />
      <WhenOpen open={navigateOpen} keep>
        <CommandDialog open={navigateOpen} title="Command Palette" description="Search for a component preview">
          <CommandInput autoFocus aria-label="Search previews" placeholder="Search" />
          <CommandList>
            <CommandEmpty>No items found.</CommandEmpty>
            <CommandGroup>
              {previews.map(({ name, title }) => (
                <CommandItem key={name} value={title} aria-selected={previewName === name} onSelect={() => selectPreview(name)}>
                  {title}
                  {previewName === name && <Check class="ms-auto" aria-hidden="true" />}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </CommandDialog>
      </WhenOpen>
    </>
  );
}
