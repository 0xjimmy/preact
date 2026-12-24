import { Button, Checkbox, type ChartGuide, type ChartHighlight, ChartSurface, NativeSelect, theme } from "@0xjimmy/preact-ui-components";
import { computed, useComputed, useSignal, type Signal } from "@preact/signals";
import { createContext, type ComponentChildren } from "preact";
import { useLayoutEffect, useContext, useMemo } from "preact/hooks";
import type { FamilySlug } from "./contract";

function colors(values: readonly string[]) {
  return values.map((value, i) => `--chart-${i + 1}:${value}`).join(";");
}

const palettes = {
  Default: "",
  Cool: colors(["#0284c7", "#0d9488", "#6366f1", "#38bdf8", "#14b8a6"]),
  Warm: colors(["#ea580c", "#db2777", "#f59e0b", "#e11d48", "#f97316"]),
  Mono: colors([95, 73, 55, 39, 25].map((weight) => `color-mix(in oklab,var(--foreground) ${weight}%,var(--background))`)),
  Custom: "",
};
const styles = {
  Classic: "--plot-stroke:2;--plot-radius:4;--plot-fill:.18",
  Fine: "--plot-stroke:1.25;--plot-radius:0;--plot-fill:.08",
  Bold: "--plot-stroke:3;--plot-radius:8;--plot-fill:.32",
};
type Settings = {
  guide: ChartGuide;
  highlight: ChartHighlight;
  selection: boolean;
  outline: boolean;
  axisScale: boolean;
  fixed: boolean;
  hover: boolean;
  tooltip: boolean;
  zoom: boolean;
  custom: readonly string[];
  palette: keyof typeof palettes;
  style: keyof typeof styles;
  grid: boolean;
  motion: boolean;
};
const defaults: Settings = {
  guide: "auto",
  highlight: "cell",
  selection: true,
  outline: true,
  axisScale: true,
  fixed: false,
  hover: true,
  tooltip: true,
  zoom: true,
  custom: ["#2563eb", "#059669", "#eab308", "#9333ea", "#e11d48"],
  palette: "Default",
  style: "Classic",
  grid: true,
  motion: true,
};
// Share one set of derived signals. A colour change only updates the parent's CSS tokens.
function surface(settings: Signal<Settings>) {
  const option = <K extends keyof Settings>(key: K) => computed(() => settings.value[key]);
  return {
    guide: option("guide"),
    highlight: option("highlight"),
    selection: option("selection"),
    outline: option("outline"),
    axisScale: option("axisScale"),
    hover: option("hover"),
    zoom: option("zoom"),
    tooltip: computed(() => settings.value.tooltip && (settings.value.fixed ? ("fixed" as const) : true)),
  };
}
const Preferences = createContext<ReturnType<typeof surface> | null>(null);
export function GallerySurface({ children, preview = false }: { children: ComponentChildren; preview?: boolean }) {
  const settings = useContext(Preferences);
  return (
    <ChartSurface {...settings} {...(preview ? { axisScale: false, zoom: false } : {})}>
      {children}
    </ChartSurface>
  );
}
export function ChartSettings({ slug, children }: { slug: FamilySlug | undefined; children: ComponentChildren }) {
  const settings = useSignal(defaults);
  const shared = useMemo(() => surface(settings), [settings]);
  const tokens = useComputed(() => {
    const { palette, style, grid, motion, custom } = settings.value;
    return `${styles[style]};--plot-grid:${grid ? 1 : 0};--plot-duration:${motion ? 180 : 0}ms;${palette === "Custom" ? colors(custom) : palettes[palette]}`;
  });
  return (
    <div style={tokens} class="space-y-6 motion-reduce:[--plot-duration:0ms]!">
      <Editor settings={settings} slug={slug} />
      <Preferences.Provider value={shared}>{children}</Preferences.Provider>
    </div>
  );
}

const storageKey = "preact-ui:chart-settings";

function Editor({ settings, slug }: { settings: Signal<Settings>; slug: FamilySlug | undefined }) {
  const axes = slug === "trends" || slug === "markets" || slug === "interaction";
  const guides = !slug || axes || slug === "sparklines";
  const grids = slug === "time-grids";
  const selectable = grids || (!!slug && ["composition", "geography", "flows", "comparison", "distributions", "relationships", "targets"].includes(slug));
  // Read per-tab preferences only after hydration. A blocked storage API leaves the controls usable.
  useLayoutEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      if (saved && typeof saved === "object") {
        const restored = { ...defaults };
        for (const key of Object.keys(defaults) as (keyof Settings)[]) {
          if (typeof defaults[key] === "boolean" && typeof saved[key] === "boolean") Object.assign(restored, { [key]: saved[key] });
        }
        if (Object.hasOwn(palettes, saved.palette)) restored.palette = saved.palette;
        if (Object.hasOwn(styles, saved.style)) restored.style = saved.style;
        if (["always", "off", "auto"].includes(saved.guide)) restored.guide = saved.guide;
        if (["cell", "row", "column", "cross"].includes(saved.highlight)) restored.highlight = saved.highlight;
        if (Array.isArray(saved.custom) && saved.custom.length === 5 && saved.custom.every((c: unknown) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c)))
          restored.custom = saved.custom;
        settings.value = restored;
      }
    } catch {
      // Keep defaults if storage is unavailable or damaged.
    }
  }, [settings]);
  function set(change: Partial<Settings>) {
    const next = { ...settings.peek(), ...change };
    settings.value = next;
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // This page still uses the new preferences.
    }
  }
  const current = settings.value;
  return (
    <fieldset class="grid min-w-0 grid-cols-2 items-end gap-3 rounded-xl border p-4 md:flex md:flex-wrap md:gap-3">
      <legend class="sr-only">Chart settings</legend>
      <label class="grid gap-1.5 text-xs font-medium md:w-28">
        Site theme
        <NativeSelect
          value={theme}
          onChange={({ currentTarget: { value } }) => {
            theme.value = value === "dark" || value === "light" ? value : "system";
          }}
        >
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </NativeSelect>
      </label>
      <label class="grid gap-1.5 text-xs font-medium md:w-36">
        <span class="flex items-center justify-between">
          Palette
          <span aria-hidden="true" class="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} class="size-2.5 rounded-full" style={{ background: `var(--chart-${n})` }} />
            ))}
          </span>
        </span>
        <NativeSelect value={current.palette} onChange={(event) => set({ palette: event.currentTarget.value as Settings["palette"] })}>
          {Object.keys(palettes).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </NativeSelect>
      </label>
      <label class="grid gap-1.5 text-xs font-medium md:w-28">
        Plot style
        <NativeSelect value={current.style} onChange={(event) => set({ style: event.currentTarget.value as Settings["style"] })}>
          {Object.keys(styles).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </NativeSelect>
      </label>
      {guides && (
        <label class="grid gap-1.5 text-xs font-medium md:w-26">
          Guide
          <NativeSelect value={current.guide} onChange={(event) => set({ guide: event.currentTarget.value as ChartGuide })}>
            <option value="auto">Auto</option>
            <option value="always">Always</option>
            <option value="off">Off</option>
          </NativeSelect>
        </label>
      )}
      {grids && (
        <label class="grid gap-1.5 text-xs font-medium md:w-32">
          Highlight
          <NativeSelect value={current.highlight} onChange={(e) => set({ highlight: e.currentTarget.value as ChartHighlight })}>
            <option value="cell">Cell</option>
            <option value="row">Row</option>
            <option value="column">Column</option>
            <option value="cross">Both axes</option>
          </NativeSelect>
        </label>
      )}
      <div class="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-3 md:min-h-9">
        {(["grid", "motion", "hover", "tooltip", "fixed", "zoom", "axisScale", "selection", "outline"] as const).map((key) => {
          if (
            ((key === "zoom" || key === "axisScale") && !axes) ||
            (key === "selection" && !selectable) ||
            (key === "outline" && (!selectable || slug === "targets")) ||
            (key === "fixed" && !current.tooltip)
          )
            return null;
          return (
            <label key={key} class="flex items-center gap-2 text-sm">
              <Checkbox checked={current[key]} onCheckedChange={(value) => set({ [key]: value })} />
              {key === "axisScale" ? "Scale axes" : key === "fixed" ? "Fixed tip" : key[0]!.toUpperCase() + key.slice(1)}
            </label>
          );
        })}
      </div>
      {current.palette === "Custom" && (
        <div class="col-span-2 flex h-9 items-center gap-1">
          {current.custom.map((color, i) => (
            <input
              key={i}
              type="color"
              aria-label={"Series " + (i + 1) + " color"}
              value={color}
              class="size-7 cursor-pointer rounded-md border p-0.5"
              onInput={(event) => set({ custom: current.custom.with(i, event.currentTarget.value) })}
            />
          ))}
        </div>
      )}
      <Button type="button" variant="ghost" class="col-start-2 md:ms-auto" onClick={() => set(defaults)}>
        Reset plot
      </Button>
    </fieldset>
  );
}
