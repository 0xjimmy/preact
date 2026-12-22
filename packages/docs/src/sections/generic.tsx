import type { ComponentDoc } from "../docs/registry";
import { genericDocs, docCode } from "../pages/component-pages/generic";
import { CodeBlock, DocsArticle } from "@0xjimmy/preact-ui-components";
import { ComponentPageActions as PageActions, OnThisPage, PagePagination } from "../pages/component-page-layout";
import { Installation, PageHeader, Preview, SectionHeading } from "../site/page";
import { componentPages } from "../site/component-routes";

export default componentPages(Object.fromEntries(genericDocs.map((doc) => [doc.slug, () => <GenericComponentPage doc={doc} />])));

function GenericComponentPage({ doc }: { doc: ComponentDoc }) {
  const Example = doc.preview;
  const code = docCode(doc);
  return (
    <DocsArticle className="site-article" outline={<OnThisPage sections={["Installation", "Usage", "API Reference"]} />}>
      <div class="relative">
        <PageHeader title={doc.title} description={doc.description} />
        <PageActions slug={doc.slug} />
      </div>
      <Preview eager code={code} minHeight="min-h-72" className="mb-12">
        <Example />
      </Preview>

      <SectionHeading id="installation">Installation</SectionHeading>
      <div class="pt-3">
        <Installation slug={doc.slug} />
      </div>

      <SectionHeading id="usage">Usage</SectionHeading>
      <div class="flex flex-col gap-3 pt-3">
        <CodeBlock variant="muted" code={`import { ${doc.exportName} } from "@/components/ui/${doc.slug}";`} />
        <CodeBlock variant="muted" code={code} />
      </div>

      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <p class="pt-3 text-base leading-6 text-muted-foreground">
        Props follow the native HTML element for each part and add a small set of variants. Every stateful prop accepts a value or a signal. Read the source at{" "}
        <code class="rounded bg-muted px-1 wrap-anywhere">packages/ui/src/components/ui/{doc.slug}.tsx</code>.
      </p>
      <PagePagination slug={doc.slug} />
    </DocsArticle>
  );
}
