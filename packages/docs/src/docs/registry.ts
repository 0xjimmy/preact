import previewForms from "./examples/forms";
import previewDisplay from "./examples/display";
import previewMessages from "./examples/messages";
import previewNavigation from "./examples/navigation";
import previewDesign from "./examples/design";
import previewTools from "./examples/tools";
import basic from "./examples/basic";
import type { CatalogEntry } from "@0xjimmy/preact-ui-components";

export type ComponentDoc = CatalogEntry & { category: string; exportName: string; code?: string };

const entries = [...basic, ...previewForms, ...previewDisplay, ...previewMessages, ...previewNavigation, ...previewTools, ...previewDesign];

export const DOCS: readonly ComponentDoc[] = entries.sort((a, b) => a.title.localeCompare(b.title));

export function getDoc(slug: string): ComponentDoc | undefined {
  return DOCS.find((doc) => doc.slug === slug);
}

export const CATEGORIES = [...new Set(DOCS.map((doc) => doc.category))];
