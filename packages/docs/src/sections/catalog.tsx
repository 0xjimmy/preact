import gallery from "../../.generated/gallery.json";
import { ComponentPreview } from "../docs/component-preview";
import { firstExamples } from "../docs/first-examples";
import { nativeDisplayDocs } from "../pages/component-pages/native-display";
import { CatalogPage } from "../pages/catalog";

// Keep the initial grid server-rendered. The remaining cards have real links before JavaScript loads.
const initial = [...firstExamples, nativeDisplayDocs[0]];
const entries = gallery.map((entry) => initial.find((doc) => doc.slug === entry.slug) ?? { ...entry, preview: () => <ComponentPreview slug={entry.slug} mini /> });

export default [{ path: "/components/gallery", title: "Component gallery", render: () => <CatalogPage entries={entries} family="components" /> }];
