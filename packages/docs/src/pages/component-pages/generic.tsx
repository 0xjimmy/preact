import { Button, Catalog, CopyButton } from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { createSpecimenDocs } from "./create-specimens";

const catalogSample = [{ title: "Button", slug: "button", description: "Trigger an action.", preview: () => <Button>Save</Button> }];
export const genericDocs: readonly ComponentDoc[] = [
  {
    slug: "catalog",
    title: "Catalog",
    category: "Documentation",
    exportName: "Catalog",
    description: "Filter a list of components and try their previews.",
    preview: () => (
      <div class="w-full">
        <Catalog label="Examples" path="/docs/components" entries={catalogSample} />
      </div>
    ),
    code: `import { Catalog } from "@/components/ui/catalog";
import { Button } from "@/components/ui/button";

const entries = [{ title: "Button", slug: "button", description: "Trigger an action.", preview: () => <Button>Save</Button> }];
<Catalog label="Examples" path="/docs/components" entries={entries} />`,
  },
  {
    slug: "copy-button",
    title: "Copy Button",
    category: "Display",
    description: "Copy text and announce the result. Use a label or an icon-only control.",
    exportName: "CopyButton",
    preview: () => <CopyButton label="Copy example" value="Example text" variant="outline" />,
    code: 'import { CopyButton } from "@/components/ui/copy-button";\n\n<CopyButton label="Copy example" value="Example text" variant="outline" />',
  },
  ...createSpecimenDocs,
];

export function docCode(doc: ComponentDoc): string {
  if (doc.code !== undefined) return doc.code;
  return `import { ${doc.exportName} } from "@/components/ui/${doc.slug}";\n\nexport function Example() {\n  return <${doc.exportName} />;\n}`;
}
