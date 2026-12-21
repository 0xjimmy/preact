export type BaseColor = "neutral" | "stone" | "zinc" | "mauve" | "olive" | "mist" | "taupe";
export type StyleName = "vega" | "nova" | "maia" | "lyra" | "mira" | "luma" | "sera" | "rhea";

export type ThemeConfig = {
  baseColor: BaseColor;
  radius: number;
  style: StyleName;
};

export type StylePreset = {
  label: string;
  description: string;
};

export const BASE_COLORS: readonly BaseColor[] = ["neutral", "stone", "zinc", "mauve", "olive", "mist", "taupe"];
export const STYLES: readonly StyleName[] = ["vega", "nova", "maia", "lyra", "mira", "luma", "sera", "rhea"];

/** Style names and descriptions match the live shadcn theme editor. */
export const STYLE_PRESETS: Record<StyleName, StylePreset> = {
  vega: { label: "Vega", description: "Clean, neutral, and familiar" },
  nova: { label: "Nova", description: "Reduced padding and margins" },
  maia: { label: "Maia", description: "Rounded, with generous spacing" },
  lyra: { label: "Lyra", description: "Boxy and sharp. For mono fonts" },
  mira: { label: "Mira", description: "Made for compact interfaces" },
  luma: { label: "Luma", description: "Fluid, luminous, and soft" },
  sera: { label: "Sera", description: "Editorial and typographic" },
  rhea: { label: "Rhea", description: "Like Luma but compact" },
};

export const BASE_COLOR_LABELS: Record<BaseColor, string> = {
  neutral: "Neutral",
  stone: "Stone",
  zinc: "Zinc",
  mauve: "Mauve",
  olive: "Olive",
  mist: "Mist",
  taupe: "Taupe",
};

/** Representative primary colors for palette swatches in the editor. */
export const BASE_COLOR_SWATCHES: Record<BaseColor, string> = {
  neutral: "oklch(0.205 0 0)",
  stone: "oklch(0.216 0.006 56.043)",
  zinc: "oklch(0.21 0.006 285.885)",
  mauve: "oklch(0.212 0.019 322.12)",
  olive: "oklch(0.228 0.013 107.4)",
  mist: "oklch(0.218 0.008 223.9)",
  taupe: "oklch(0.214 0.009 43.1)",
};

export const defaultTheme: ThemeConfig = {
  baseColor: "neutral",
  radius: 10,
  style: "vega",
};

