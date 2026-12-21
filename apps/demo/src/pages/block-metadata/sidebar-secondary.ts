import type { FileTreeNode } from "@preact-shad/ui";
import { secondarySidebarIds, type SecondarySidebarVariant } from "../../../../../packages/ui/src/components/blocks/sidebar-secondary";
import sidebarSource from "../../../../../packages/ui/src/components/blocks/sidebar-secondary.tsx?raw";

const descriptions = {
  "sidebar-09": "Collapsible nested sidebars.",
  "sidebar-10": "A sidebar in a popover.",
  "sidebar-11": "A sidebar with a collapsible file tree.",
  "sidebar-12": "A sidebar with a calendar.",
  "sidebar-13": "A sidebar in a dialog.",
  "sidebar-14": "A sidebar on the right.",
  "sidebar-15": "A left and right sidebar.",
  "sidebar-16": "A sidebar with a sticky site header.",
} satisfies Record<SecondarySidebarVariant, string>;

const sourcePath = "components/blocks/sidebar-secondary.tsx";

export const secondarySidebarFiles: readonly FileTreeNode[] = [
  { type: "folder", name: "app", path: "app", children: [{ type: "file", name: "page.tsx", path: "app/page.tsx" }] },
  { type: "folder", name: "components", path: "components", children: [{ type: "file", name: "sidebar-secondary.tsx", path: sourcePath }] },
];

export const secondarySidebarSources = { [sourcePath]: sidebarSource };

export const secondarySidebarExamples = secondarySidebarIds.map((id) => ({
  id,
  title: id,
  description: descriptions[id],
  code: `import { SecondarySidebarBlock } from "@/components/blocks/sidebar-secondary";\n\nexport default function Page() {\n  return <SecondarySidebarBlock variant="${id}" />;\n}`,
}));
