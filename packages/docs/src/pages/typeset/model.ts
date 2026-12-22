import type { CSSProperties } from "preact";

type Option = { value: string; label: string };

const fontOptions = [
  { value: "geist", label: "Geist", family: '"Geist", system-ui, sans-serif' },
  { value: "inter", label: "Inter", family: '"Inter", system-ui, sans-serif' },
  { value: "noto-sans", label: "Noto Sans", family: '"Noto Sans", "Arial", sans-serif' },
  { value: "nunito-sans", label: "Nunito Sans", family: '"Nunito Sans", system-ui, sans-serif' },
  { value: "figtree", label: "Figtree", family: '"Figtree", system-ui, sans-serif' },
  { value: "roboto", label: "Roboto", family: '"Roboto", "Arial", sans-serif' },
  { value: "raleway", label: "Raleway", family: '"Raleway", system-ui, sans-serif' },
  { value: "dm-sans", label: "DM Sans", family: '"DM Sans", system-ui, sans-serif' },
  { value: "public-sans", label: "Public Sans", family: '"Public Sans", system-ui, sans-serif' },
  { value: "outfit", label: "Outfit", family: '"Outfit", system-ui, sans-serif' },
  { value: "oxanium", label: "Oxanium", family: '"Oxanium", system-ui, sans-serif' },
  { value: "manrope", label: "Manrope", family: '"Manrope", system-ui, sans-serif' },
  { value: "space-grotesk", label: "Space Grotesk", family: '"Space Grotesk", system-ui, sans-serif' },
  { value: "montserrat", label: "Montserrat", family: '"Montserrat", system-ui, sans-serif' },
  { value: "ibm-plex-sans", label: "IBM Plex Sans", family: '"IBM Plex Sans", system-ui, sans-serif' },
  { value: "source-sans-3", label: "Source Sans 3", family: '"Source Sans 3", system-ui, sans-serif' },
  { value: "instrument-sans", label: "Instrument Sans", family: '"Instrument Sans", system-ui, sans-serif' },
  { value: "noto-serif", label: "Noto Serif", family: '"Noto Serif", Georgia, serif' },
  { value: "roboto-slab", label: "Roboto Slab", family: '"Roboto Slab", Georgia, serif' },
  { value: "merriweather", label: "Merriweather", family: '"Merriweather", Georgia, serif' },
  { value: "lora", label: "Lora", family: '"Lora", Georgia, serif' },
  { value: "jetbrains-mono", label: "JetBrains Mono", family: '"JetBrains Mono", ui-monospace, monospace' },
  { value: "geist-mono", label: "Geist Mono", family: '"Geist Mono", ui-monospace, monospace' },
] as const satisfies readonly (Option & { family: string })[];

const fontPickerOptions = fontOptions.map((option) => ({
  ...option,
  group: option.family.includes("ui-monospace") ? "Mono" : option.family.endsWith(", serif") ? "Serif" : "Sans",
}));

export const typesetOptions = {
  measure: [
    { value: "60", label: "60ch", width: "28em" },
    { value: "70", label: "70ch", width: "33em" },
    { value: "80", label: "80ch", width: "37em" },
    { value: "90", label: "90ch", width: "42em" },
  ],
  heading: [{ value: "inherit", label: "Same as body" }, ...fontPickerOptions],
  body: fontPickerOptions,
  mono: fontPickerOptions,
  scale: [
    { value: "14", label: "14px" },
    { value: "15", label: "15px" },
    { value: "16", label: "16px" },
    { value: "18", label: "18px" },
  ],
  leading: [
    { value: "1.6", label: "Tight (1.6)" },
    { value: "1.75", label: "Regular (1.75)" },
    { value: "1.9", label: "Loose (1.9)" },
  ],
  flow: [
    { value: "1em", label: "Compact (1em)" },
    { value: "1.25em", label: "Regular (1.25em)" },
    { value: "2em", label: "Airy (2em)" },
  ],
  item: [
    { value: "docs", label: "Docs" },
    { value: "chat", label: "Chat" },
    { value: "article", label: "Article" },
    { value: "changelog", label: "Changelog" },
    { value: "notes", label: "Notes" },
  ],
} as const satisfies Record<string, readonly (Option & { width?: string })[]>;

export type TypesetSettings = { [Key in keyof typeof typesetOptions]: (typeof typesetOptions)[Key][number]["value"] };
export type TypesetControl = Exclude<keyof TypesetSettings, "item">;

export const typesetControls = [
  ["measure", "Measure"],
  ["heading", "Heading"],
  ["body", "Body"],
  ["mono", "Mono"],
  ["scale", "Size"],
  ["leading", "Leading"],
  ["flow", "Flow"],
] as const satisfies readonly (readonly [TypesetControl, string])[];

export const defaultTypeset: TypesetSettings = { measure: "80", heading: "inherit", body: "geist", mono: "geist-mono", scale: "15", leading: "1.75", flow: "1.25em", item: "docs" };

export function optionValue<Value extends string>(options: readonly { value: Value }[], raw: string | null) {
  return options.find(({ value }) => value === raw)?.value;
}

export function parseTypeset(search: string, previewName?: string): TypesetSettings {
  const params = new URLSearchParams(search);
  return {
    measure: optionValue(typesetOptions.measure, params.get("measure")) ?? defaultTypeset.measure,
    heading: optionValue(typesetOptions.heading, params.get("heading")) ?? defaultTypeset.heading,
    body: optionValue(typesetOptions.body, params.get("body")) ?? defaultTypeset.body,
    mono: optionValue(typesetOptions.mono, params.get("mono")) ?? defaultTypeset.mono,
    scale: optionValue(typesetOptions.scale, params.get("scale")) ?? defaultTypeset.scale,
    leading: optionValue(typesetOptions.leading, params.get("leading")) ?? defaultTypeset.leading,
    flow: optionValue(typesetOptions.flow, params.get("flow")) ?? defaultTypeset.flow,
    item: optionValue(typesetOptions.item, previewName ?? params.get("item")) ?? defaultTypeset.item,
  };
}

export function typesetUrl(path: string, settings: TypesetSettings, includeFixture = true) {
  const params = new URLSearchParams();
  for (const [key] of typesetControls) {
    if (settings[key] !== defaultTypeset[key]) params.set(key, settings[key]);
  }
  if (includeFixture && settings.item !== defaultTypeset.item) params.set("item", settings.item);
  return params.size === 0 ? path : `${path}?${params.toString()}`;
}

export function chooseOption<Value extends string>(options: readonly { value: Value }[], active: Value): Value {
  const choices = options.filter(({ value }) => value !== active);
  return choices[Math.floor(Math.random() * choices.length)]?.value ?? active;
}

export function shuffleTypeset(previous: TypesetSettings, locks: ReadonlySet<TypesetControl>): TypesetSettings {
  return {
    measure: locks.has("measure") ? previous.measure : chooseOption(typesetOptions.measure, previous.measure),
    heading: locks.has("heading") ? previous.heading : chooseOption(typesetOptions.heading, previous.heading),
    body: locks.has("body") ? previous.body : chooseOption(typesetOptions.body, previous.body),
    mono: locks.has("mono") ? previous.mono : chooseOption(typesetOptions.mono, previous.mono),
    scale: locks.has("scale") ? previous.scale : chooseOption(typesetOptions.scale, previous.scale),
    leading: locks.has("leading") ? previous.leading : chooseOption(typesetOptions.leading, previous.leading),
    flow: locks.has("flow") ? previous.flow : chooseOption(typesetOptions.flow, previous.flow),
    item: previous.item,
  };
}

function fontChoice(value: TypesetSettings["body"]) {
  return fontOptions.find((font) => font.value === value) ?? fontOptions[0];
}

export function typesetFonts(settings: TypesetSettings, local: readonly TypesetSettings["body"][] = []) {
  const values = new Set([settings.body, settings.heading === "inherit" ? settings.body : settings.heading, settings.mono]);
  for (const family of local) values.delete(family);
  if (!values.size) return "";
  const families = [...values].map((value) => `family=${encodeURIComponent(fontChoice(value).label).replaceAll("%20", "+")}:wght@400;600`).sort();
  return `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`;
}

export function typesetVariables(settings: TypesetSettings) {
  return {
    "--typeset-font-body": fontChoice(settings.body).family,
    "--typeset-font-heading": fontChoice(settings.heading === "inherit" ? settings.body : settings.heading).family,
    "--typeset-font-mono": fontChoice(settings.mono).family,
    "--typeset-size": `${settings.scale}px`,
    "--typeset-leading": settings.leading,
    "--typeset-flow": settings.flow,
  } satisfies CSSProperties;
}

export function typesetWidth(measure: TypesetSettings["measure"]) {
  return typesetOptions.measure.find(({ value }) => value === measure)?.width ?? "37em";
}

export function typesetPreset(settings: TypesetSettings) {
  const properties = Object.entries(typesetVariables(settings)).map(([property, value]) => `  ${property}: ${value};`);
  return `.typeset-${settings.item} {\n${properties.join("\n")}\n}`;
}

export function typesetClass(settings: TypesetSettings) {
  return `typeset typeset-${settings.item} max-w-[${typesetWidth(settings.measure)}]`;
}
