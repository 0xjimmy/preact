import { Button, DocsArticle, DocsPageActions, DocsTableOfContents, Preview, Step, Steps } from "@0xjimmy/preact-ui-components";
import { Installation, SectionHeading } from "../../site/page";
import type { ComponentDoc } from "../../docs/registry";
import { ComponentPageLayout } from "../component-page-layout";

const code = '<Preview eager code={source}><Button>Example</Button></Preview>';
export const docsControlsDoc: ComponentDoc = {
  slug: "docs-controls", title: "Documentation Controls", category: "Documentation",
  description: "Render examples, installation tabs and numbered steps.", exportName: "Preview",
  preview: () => <Button>Example</Button>, code,
};
export function DocsControlsPage() {
  return <ComponentPageLayout slug="docs-controls" title="Documentation Controls" description={docsControlsDoc.description}
    sections={["Installation", "Preview", "Steps", "Installation Tabs", "Article Layout", "Table of Contents", "Page Actions"]} previewCode={code} preview={<Button>Example</Button>}>
    <SectionHeading id="preview">Preview</SectionHeading>
    <p>Pass a rendered example and its source text. Use <code>eager</code> for the first example so the browser measures it before the first paint. Later examples can defer layout. All examples keep their HTML and source.</p>
    <SectionHeading id="steps">Steps</SectionHeading>
    <Preview code="<Steps><Step>Prepare the project.</Step><Step>Add a component.</Step></Steps>">
      <Steps><Step>Prepare the project.</Step><Step>Add a component.</Step></Steps>
    </Preview>
    <SectionHeading id="installation-tabs">Installation Tabs</SectionHeading>
    <Installation slug="button" />
    <SectionHeading id="article-layout">Article Layout</SectionHeading>
    <Preview code={'<DocsArticle outline={<DocsTableOfContents items={sections} />}>…</DocsArticle>'}>
      <DocsArticle className="max-w-sm grid-cols-1! p-0"><p>Use an article for the main text. Put section links in the optional outline.</p></DocsArticle>
    </Preview>
    <SectionHeading id="table-of-contents">Table of Contents</SectionHeading>
    <Preview code={'<DocsTableOfContents items={[{ id: "steps", label: "Steps" }]} />'}>
      <DocsTableOfContents items={[{ id: "steps", label: "Steps" }, { id: "installation-tabs", label: "Installation Tabs" }]} />
    </Preview>
    <SectionHeading id="page-actions">Page Actions</SectionHeading>
    <Preview code={'<DocsPageActions getText={getText} getMarkdown={getMarkdown} />'}>
      <DocsPageActions getText={() => "Example page"} getMarkdown={() => "# Example page"} />
    </Preview>
  </ComponentPageLayout>;
}
