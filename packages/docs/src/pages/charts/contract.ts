import type { ComponentChildren } from "preact";
export type ChartExample = {
  id: string;
  title: string;
  description: string;
  render: () => ComponentChildren;
  code: string;
  data: { columns: readonly string[]; rows: readonly (readonly (string | number | null)[])[] };
};
export const families = [
  ["trends", "Trends"],
  ["comparison", "Compare"],
  ["targets", "Targets & changes"],
  ["composition", "Composition"],
  ["distributions", "Distribution"],
  ["relationships", "Relationships"],
  ["time-grids", "Grids & time"],
  ["flows", "Flows & networks"],
  ["geography", "Geography & direction"],
  ["markets", "Markets"],
  ["interaction", "Interaction patterns"],
  ["spatial", "Spatial & specialist"],
  ["sparklines", "Sparklines"],
] as const;
export type FamilySlug = (typeof families)[number][0];
