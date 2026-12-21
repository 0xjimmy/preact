import type { BaseColor, StyleName } from "../components/theme-presets";

export const fonts: readonly ["default", "sans", "serif", "mono"];
export const menus: readonly ["solid", "outline"];
export const accents: readonly ["subtle", "strong"];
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
export const fontFamily: Record<Preset["body"], string>;
export function parsePreset(raw: string): Preset | null;
export function presetAttributes(preset: Preset): { "data-style": StyleName; "data-base-color": BaseColor; "data-menu-style": Preset["menu"]; "data-menu-accent": Preset["menuAccent"] };
export function presetTokens(preset: Preset): Record<`--${string}`, string>;
export function presetCss(preset: Preset): string;
