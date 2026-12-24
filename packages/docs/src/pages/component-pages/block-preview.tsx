import { BlockPreview } from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { ComponentPageLayout } from "../component-page-layout";
import { SectionHeading } from "../../site/page";
import { blockPreviewPath } from "../block-metadata/path";

const files = [
  { type: "file", name: "page.tsx", path: "page.tsx" },
  { type: "file", name: "README.md", path: "README.md" },
] as const;
const sources = {
  "page.tsx": 'import { Login01 } from "@/components/blocks/login-01";\n\nexport default function Page() {\n  return <Login01 />;\n}',
  "README.md": "A sign-in form with a local preview. The demo does not connect to an authentication provider.",
};
const code =
  'import { BlockPreview } from "@/components/ui/block-preview";\n\n<BlockPreview title="Login example" src="/view/new-york-v4/login-01" files={files} sources={sources} initialFile="page.tsx" />';
function Example() {
  return (
    <div class="w-full">
      <BlockPreview title="Login example" src={blockPreviewPath("login-01")} files={files} sources={sources} initialFile="page.tsx" height={540} />
    </div>
  );
}

export const blockPreviewDoc: ComponentDoc = {
  slug: "block-preview",
  title: "Block Preview",
  category: "Blocks",
  description: "Show a responsive preview beside a browsable set of source files.",
  exportName: "BlockPreview",
  code,
  preview: Example,
  mini: () => (
    <div class="w-full">
      <BlockPreview title="Login" src={blockPreviewPath("login-01")} files={files} sources={sources} initialFile="page.tsx" height={170} />
    </div>
  ),
};

export function BlockPreviewPage() {
  return (
    <ComponentPageLayout
      slug="block-preview"
      title={blockPreviewDoc.title}
      description={blockPreviewDoc.description}
      sections={["Installation", "Usage"]}
      preview={<Example />}
      previewCode={code}
    >
      <SectionHeading id="usage">Usage</SectionHeading>
      <p class="mt-3 text-sm text-muted-foreground">
        Supply a preview URL and a list of source files. Set <code>defer</code> on later blocks in a list. Each link becomes an interactive preview when you scroll near it.
      </p>
    </ComponentPageLayout>
  );
}
