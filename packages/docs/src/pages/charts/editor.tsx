import {
  Button,
  Checkbox,
  CodeBlock,
  ChevronDown,
  Settings as SettingsIcon,
  type ChartGuide,
  type ChartHighlight,
  ChartSurface,
  NativeSelect,
  theme,
} from "@0xjimmy/preact-ui-components";
import { computed, useComputed, useSignal, type Signal } from "@preact/signals";
import { createContext, type ComponentChildren } from "preact";
import { useLayoutEffect, useContext, useMemo } from "preact/hooks";
import { chartControls, type FamilySlug } from "./contract";

function colors(values: readonly string[]) {
  return values.map((value, i) => `--chart-${i + 1}:${value}`).join(";");
}

function adaptive(light: string[], dark: string[]) {
  return colors(light.map((v, i) => `light-dark(${v},${dark[i]})`));
}
const standard = ["#4f55d7", "#078574", "#db6329", "#9b45c1", "#c63e69"];
const palettes = {
  Default: adaptive(standard, ["#929aff", "#4cd5ba", "#ff945e", "#d694f7", "#ff80a5"]),
  Coastal: adaptive(["#086cb6", "#078284", "#6157ce", "#289dba", "#279564"], ["#59b4ff", "#46d5cd", "#ac9ffc", "#63daef", "#78d69f"]),
  Orchard: adaptive(["#9d4066", "#d16231", "#ac7b0e", "#749132", "#368774"], ["#fb82ae", "#ff966b", "#edc56a", "#b3d579", "#62ceb8"]),
  Ink: adaptive(["#333745", "#7262d1", "#9880de", "#844163", "#4e8eab"], ["#e6e8f2", "#aca0fb", "#bea8eb", "#e993be", "#85c4dd"]),
  Theme: "",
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
  custom: standard,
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
const Preferences = createContext<{ shared: ReturnType<typeof surface>; settings: Signal<Settings> } | null>(null);
export function GallerySurface({ children, preview = false }: { children: ComponentChildren; preview?: boolean }) {
  const settings = useContext(Preferences)?.shared;
  return (
    <ChartSurface {...settings} {...(preview ? { axisScale: false, zoom: false } : {})}>
      {children}
    </ChartSurface>
  );
}
export function ChartSettings({ slug, children }: { slug: FamilySlug | undefined; children: ComponentChildren }) {
  const settings = useSignal(defaults);
  const preferences = useMemo(() => ({ shared: surface(settings), settings }), [settings]);
  const tokens = useComputed(() => themeTokens(settings.value));
  return (
    <div style={tokens} class="space-y-5 motion-reduce:[--plot-duration:0ms]!">
      <Editor settings={settings} slug={slug} />
      <Preferences.Provider value={preferences}>{children}</Preferences.Provider>
    </div>
  );
}

function themeTokens({ style, grid, motion, palette, custom }: Settings) {
  return [styles[style], "--plot-grid:" + Number(grid), "--plot-duration:" + (motion ? 180 : 0) + "ms", palette === "Custom" ? colors(custom) : palettes[palette]]
    .filter(Boolean)
    .join(";");
}
const storageKey = "preact-ui:chart-settings";

function Editor({ settings, slug }: { settings: Signal<Settings>; slug: FamilySlug | undefined }) {
  const { axes, guides, cells, marks } = chartControls(slug);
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
  function check(key: keyof typeof switches) {
    return (
      <label key={key} class="flex min-h-8 cursor-pointer items-center gap-2 text-sm select-none has-disabled:cursor-default has-disabled:opacity-50">
        <Checkbox
          checked={current[key]}
          disabled={(key === "axisScale" && !current.zoom) || (key === "fixed" && !current.tooltip)}
          onCheckedChange={(value) => set({ [key]: value })}
        />
        {switches[key]}
      </label>
    );
  }
  const label = "grid min-w-0 gap-1.5 text-xs font-medium text-muted-foreground [&_select]:text-foreground";
  return (
    <fieldset class="min-w-0 rounded-xl border bg-card shadow-xs">
      <legend class="sr-only">Chart settings</legend>
      <div class="grid grid-cols-2 items-end gap-3 p-4 sm:flex sm:flex-wrap sm:gap-x-4">
        <label class={label + " sm:w-28"}>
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
        <label class={label + " sm:w-40"}>
          <span class="flex items-center justify-between">
            Palette
            <span aria-hidden="true" class="flex -space-x-0.5">
              {standard.map((key, i) => (
                <span key={key} class="size-3.5 rounded-full ring-2 ring-card" style={{ background: `var(--chart-${i + 1})` }} />
              ))}
            </span>
          </span>
          <NativeSelect value={current.palette} onChange={(e) => set({ palette: e.currentTarget.value as Settings["palette"] })}>
            {Object.keys(palettes).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </NativeSelect>
        </label>
        <label class={label + " sm:w-28"}>
          Plot style
          <NativeSelect value={current.style} onChange={(e) => set({ style: e.currentTarget.value as Settings["style"] })}>
            {Object.keys(styles).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </NativeSelect>
        </label>
        {guides && (
          <label class={label + " sm:w-26"}>
            Guide
            <NativeSelect value={current.guide} onChange={(e) => set({ guide: e.currentTarget.value as ChartGuide })}>
              <option value="auto">Auto</option>
              <option value="always">Always</option>
              <option value="off">Off</option>
            </NativeSelect>
          </label>
        )}
        {cells && (
          <label class={label + " sm:w-32"}>
            Highlight
            <NativeSelect value={current.highlight} onChange={(e) => set({ highlight: e.currentTarget.value as ChartHighlight })}>
              <option value="cell">Cell</option>
              <option value="row">Row</option>
              <option value="column">Column</option>
              <option value="cross">Both axes</option>
            </NativeSelect>
          </label>
        )}
        <div class="col-span-2 flex min-h-9 flex-wrap items-center gap-x-4 sm:ms-auto">
          {slug !== "composition" && slug !== "sparklines" && check("grid")}
          {check("motion")}
          <Button type="button" variant="ghost" size="sm" class="ms-auto text-muted-foreground" onClick={() => set(defaults)}>
            Reset plot
          </Button>
        </div>
        {current.palette === "Custom" && (
          <div class="col-span-2 flex gap-2 sm:w-full">
            {current.custom.map((color, i) => (
              <input
                key={i}
                type="color"
                aria-label={"Series " + (i + 1) + " color"}
                value={color}
                class="h-8 w-11 cursor-pointer rounded-md border p-0.5"
                onInput={(e) => set({ custom: current.custom.with(i, e.currentTarget.value) })}
              />
            ))}
          </div>
        )}
      </div>
      <details class="group/preferences border-t bg-muted/20 rounded-b-xl">
        <summary class="flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium select-none hover:bg-muted/50">
          <SettingsIcon class="size-3.5 text-muted-foreground" aria-hidden="true" /> Interactions
          <span class="ms-auto truncate text-xs font-normal text-muted-foreground group-open/preferences:hidden">
            {[current.hover && "Hover", current.tooltip && (current.fixed ? "Fixed tooltip" : "Tooltip"), axes && current.zoom && "Zoom"].filter(Boolean).join(" · ")}
          </span>
          <ChevronDown aria-hidden="true" class="size-4 text-muted-foreground group-open/preferences:ms-auto group-open/preferences:rotate-180" />
        </summary>
        <div class="flex flex-wrap items-center gap-x-5 px-4 pb-3">
          {check("hover")}
          {check("tooltip")}
          {check("fixed")}
          {axes && (
            <>
              {check("zoom")}
              {check("axisScale")}
            </>
          )}
          {(marks || slug === "targets") && check("selection")}
          {marks && check("outline")}
        </div>
      </details>
    </fieldset>
  );
}
const switches = {
  grid: "Grid",
  motion: "Motion",
  hover: "Hover",
  tooltip: "Tooltip",
  fixed: "Fixed tooltip",
  zoom: "Zoom",
  axisScale: "Scale axes",
  selection: "Selection",
  outline: "Outline",
};

// Only mount the syntax highlighter while the reader is using this example.
export function SettingsExample({ slug }: { slug: FamilySlug }) {
  const current = useContext(Preferences)!.settings.value;
  const { axes, cells, marks, guides } = chartControls(slug);
  const { hover, tooltip, fixed, zoom, axisScale, guide, selection, outline, highlight } = current;
  const entries = {
    hover,
    tooltip: tooltip && (fixed ? "fixed" : true),
    ...(axes && { zoom, axisScale }),
    ...(guides && { guide }),
    ...((marks || slug === "targets") && { selection }),
    ...(marks && { outline }),
    ...(cells && { highlight }),
  };
  const settings = Object.entries(entries)
    .filter(([key, value]) => value !== defaults[key as keyof Settings] || key === "tooltip" || (key === "axisScale" && value))
    .map(([key, value]) => (typeof value === "boolean" ? (value ? key : key + "={false}") : `${key}="${value}"`))
    .join("\n      ");
  const tokens = themeTokens(current).replaceAll(";", ";\n  ");
  return (
    <CodeBlock
      label="inspection.tsx"
      code={`import { ChartSurface } from "@/components/ui/charts/options";
import type { ComponentChildren } from "preact";

const theme = \`
  ${tokens}
\`;

export function Inspect({ children }: { children: ComponentChildren }) {
  return (
    <ChartSurface
      style={theme}
      ${settings}
      formatTooltip={({ label, fields }) =>
        [label, ...fields].join("\\n")
      }
    >
      {children}
    </ChartSurface>
  );
}`}
      wrap
      codeClassName="max-h-96 overflow-auto"
    />
  );
}
