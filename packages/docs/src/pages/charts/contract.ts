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

// Use the same capability list for the editor and the instructions on a family page.
export function chartControls(slug?: FamilySlug) {
  const axes = slug === "trends" || slug === "markets" || slug === "interaction";
  const cells = slug === "time-grids";
  const marks = cells || (!!slug && ["comparison", "composition", "distributions", "relationships", "geography", "flows"].includes(slug));
  return { axes, cells, marks, guides: !slug || axes || slug === "sparklines" };
}
