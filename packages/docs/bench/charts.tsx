import { ExampleCard } from "../src/pages/charts/gallery";
import type { ChartExample, FamilySlug } from "../src/pages/charts/contract";
import trends from "../src/pages/charts/trends";
import comparison from "../src/pages/charts/comparison";
import targets from "../src/pages/charts/targets";
import composition from "../src/pages/charts/composition";
import distributions from "../src/pages/charts/distributions";
import relationships from "../src/pages/charts/relationships";
import timegrids from "../src/pages/charts/time-grids";
import flows from "../src/pages/charts/flows";
import geography from "../src/pages/charts/geography";
import markets from "../src/pages/charts/markets";
import interaction from "../src/pages/charts/interaction";
import spatial from "../src/pages/charts/spatial";
import sparklines from "../src/pages/charts/sparklines";

export const chartExamples = {
  trends: trends,
  comparison: comparison,
  targets: targets,
  composition: composition,
  distributions: distributions,
  relationships: relationships,
  "time-grids": timegrids,
  flows: flows,
  geography: geography,
  markets: markets,
  interaction: interaction,
  spatial: spatial,
  sparklines: sparklines,
} satisfies Record<FamilySlug, readonly ChartExample[]>;

export const chartPreviews = Object.entries(chartExamples).map(([slug, examples]) => ["chart-" + slug, () => <ExampleCard example={examples[0]!} />] as const);
