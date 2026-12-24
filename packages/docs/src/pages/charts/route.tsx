import { families, type FamilySlug, type ChartExample } from "./contract";
import { ChartFamilyPage } from "./gallery";

export function chartPage(slug: FamilySlug, examples: readonly ChartExample[]) {
  const title = families.find(([id]) => id === slug)![1];
  return [{ path: "/charts/" + slug, title, render: () => <ChartFamilyPage slug={slug} examples={examples} /> }];
}
