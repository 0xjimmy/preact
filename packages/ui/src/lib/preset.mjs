const styles = ["vega", "nova", "maia", "lyra", "mira", "luma", "sera", "rhea"];
const colors = ["neutral", "stone", "zinc", "mauve", "olive", "mist", "taupe"];
export const fonts = ["default", "sans", "serif", "mono"];
export const menus = ["solid", "outline"];
export const accents = ["subtle", "strong"];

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

export function parsePreset(raw) {
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (value === null || typeof value !== "object") return null;
  const { style, baseColor, theme, chartColor, heading, body, menu, menuAccent, radius } = value;
  if (!styles.includes(style) || !colors.includes(baseColor) || !colors.includes(theme) ||
      !colors.includes(chartColor) || !fonts.includes(heading) || !fonts.includes(body) ||
      !menus.includes(menu) || !accents.includes(menuAccent) ||
      !Number.isInteger(radius) || radius < 0 || radius > 24) return null;
  return { style, baseColor, theme, chartColor, heading, body, menu, menuAccent, radius };
}

export function presetAttributes(preset) {
  return { "data-style": preset.style, "data-base-color": preset.baseColor, "data-menu-style": preset.menu, "data-menu-accent": preset.menuAccent };
}

export function presetTokens(preset) {
  return {
    "--radius": `${preset.radius / 16}rem`,
    "--preset-heading-font": preset.heading === "default" && preset.style === "sera" ? fontFamily.serif : fontFamily[preset.heading],
    "--preset-body-font": preset.body === "default" && preset.style === "lyra" ? fontFamily.mono : fontFamily[preset.body],
    ...(preset.theme === "neutral" ? {} : { "--primary": paletteAccent[preset.theme], "--primary-foreground": "white" }),
    ...(preset.chartColor === "neutral" ? {} : { "--chart-1": paletteAccent[preset.chartColor] }),
  };
}

export function presetCss(preset) {
  const tokens = Object.entries(presetTokens(preset)).map(([name, value]) => `  ${name}: ${value};`).join("\n");
  return `:root, :root[data-base-color] {\n${tokens}\n}\nbody { font-family: var(--preset-body-font); }\nh1, h2, h3, [data-slot="card-title"] { font-family: var(--preset-heading-font); }`;

}
