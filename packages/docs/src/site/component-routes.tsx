import type { JSX } from "preact";
import { components } from "../../.generated/navigation.json";
import { CatalogLinks } from "../pages/component-page-layout";

const links = { entries: components, path: "/docs/components", prefix: "" };

// Pagination needs only labels and slugs. Keep the catalog's demo imports out of detail pages.
export function componentPages(pages: Record<string, () => JSX.Element>) {
  return Object.entries(pages).map(([slug, Page]) => {
    const entry = components.find((item) => item.slug === slug);
    if (!entry) throw new Error("Unknown component page " + slug);
    return {
      path: links.path + "/" + slug,
      title: entry.title,
      render: () => (
        <CatalogLinks.Provider value={links}>
          <Page />
        </CatalogLinks.Provider>
      ),
    };
  });
}
