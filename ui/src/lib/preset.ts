import { BASE_COLORS, STYLES, type BaseColor, type StyleName } from "../components/theme-presets";

export const fonts = ["default", "sans", "serif", "mono"] as const;
export const menus = ["solid", "outline"] as const;
export const accents = ["subtle", "strong"] as const;

export type Preset = {
  style: StyleName;
  baseColor: BaseColor;
  theme: BaseColor;
  chartColor: BaseColor;
  heading: typeof fonts[number];
  body: typeof fonts[number];
  radius: number;
  menu: typeof menus[number];
  menuAccent: typeof accents[number];
};

export const fontFamily = {
  default: "inherit",
  sans: "var(--font-sans)",
  serif: "Georgia, serif",
  mono: "var(--font-mono)",
};

export const paletteAccent = {
  neutral: "initial",
  stone: "oklch(0.58 0.06 62)",
  zinc: "oklch(0.56 0.04 275)",
  mauve: "oklch(0.54 0.16 321)",
  olive: "oklch(0.56 0.12 113)",
  mist: "oklch(0.55 0.12 225)",
  taupe: "oklch(0.54 0.11 52)",
};

function member<T extends string>(choices: readonly T[], value: unknown): value is T {
  return choices.some(choice => choice === value);
}

export function parsePreset(raw: string): Preset | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (value === null || typeof value !== "object") return null;
  const { style, baseColor, theme, chartColor, heading, body, menu, menuAccent, radius } = Object.fromEntries<unknown>(Object.entries(value));
  if (!member(STYLES, style) || !member(BASE_COLORS, baseColor) || !member(BASE_COLORS, theme) ||
      !member(BASE_COLORS, chartColor) || !member(fonts, heading) || !member(fonts, body) ||
      !member(menus, menu) || !member(accents, menuAccent) ||
      typeof radius !== "number" || !Number.isInteger(radius) || radius < 0 || radius > 24) return null;
  return { style, baseColor, theme, chartColor, heading, body, menu, menuAccent, radius };
}

export function presetAttributes(preset: Preset) {
  return { "data-style": preset.style, "data-base-color": preset.baseColor, "data-menu-style": preset.menu, "data-menu-accent": preset.menuAccent };
}

export function presetTokens(preset: Preset) {
  return {
    "--radius": `${preset.radius / 16}rem`,
    "--preset-heading-font": preset.heading === "default" && preset.style === "sera" ? fontFamily.serif : fontFamily[preset.heading],
    "--preset-body-font": preset.body === "default" && preset.style === "lyra" ? fontFamily.mono : fontFamily[preset.body],
    ...(preset.theme === "neutral" ? {} : { "--primary": paletteAccent[preset.theme], "--primary-foreground": "white" }),
    ...(preset.chartColor === "neutral" ? {} : { "--chart-1": paletteAccent[preset.chartColor] }),
  };
}

export function presetCss(preset: Preset) {
  const tokens = Object.entries(presetTokens(preset)).map(([name, value]) => `  ${name}: ${value};`).join("\n");
  return `:root, :root[data-base-color] {\n${tokens}\n}\nbody { font-family: var(--preset-body-font); }\nh1, h2, h3, [data-slot="card-title"] { font-family: var(--preset-heading-font); }`;
}
