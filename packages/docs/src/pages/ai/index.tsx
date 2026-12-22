import { inspectionAiDocs } from "./inspection-elements";
import { diagnosticAiDocs } from "./diagnostic-elements";
import { conversationAiDocs } from "./conversation-elements";
import { workflowAiDocs } from "./workflow-elements";
import { sourceAiDocs } from "./source-elements";
import { traceAiDocs } from "./trace-elements";
import { CodeBlock, type CatalogEntry } from "@0xjimmy/preact-ui-components";
import type { ComponentChildren } from "preact";
import { CatalogPage } from "../catalog";
import { ComponentPageLayout } from "../component-page-layout";
import { SectionHeading } from "../../site/page";
import { NotFoundPage } from "../docs";

export type AiDoc = CatalogEntry & { code: string; examples?: () => ComponentChildren };

export const AI_DOCS: readonly AiDoc[] = [...traceAiDocs, ...sourceAiDocs, ...conversationAiDocs, ...workflowAiDocs, ...inspectionAiDocs, ...diagnosticAiDocs].sort((a, b) =>
  a.title.localeCompare(b.title),
);

export function AiElementsPage() {
  return <CatalogPage entries={AI_DOCS} family="ai-elements" />;
}

export function AiElementPage({ slug }: { slug?: string }) {
  const doc = AI_DOCS.find((entry) => entry.slug === slug);
  if (doc === undefined) return <NotFoundPage />;
  const Example = doc.preview;
  const MoreExamples = doc.examples;
  return (
    <ComponentPageLayout
      slug={doc.slug}
      title={doc.title}
      description={doc.description}
      collection={{ entries: AI_DOCS, path: "/components/ai-elements", prefix: "ai-" }}
      preview={<Example />}
      previewCode={doc.code}
      sections={["Installation", "Usage"]}
    >
      <SectionHeading id="usage">Usage</SectionHeading>
      <CodeBlock class="mt-4" code={doc.code} />
      {MoreExamples && <MoreExamples />}
    </ComponentPageLayout>
  );
}
