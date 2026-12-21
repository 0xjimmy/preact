import { inspectionAiDocs } from "./inspection-elements";
import { diagnosticAiDocs } from "./diagnostic-elements";
import { conversationAiDocs } from "./conversation-elements";
import { workflowAiDocs } from "./workflow-elements";
import { sourceAiDocs } from "./source-elements";
import { traceAiDocs } from "./trace-elements";
import { Card, CardDescription, CardHeader, CardTitle, CodeBlock } from "@preact-shad/ui";
import type { ComponentChildren } from "preact";
import { ArticlePage } from "../../site/article";
import { Installation, Preview, SectionHeading } from "../../site/page";
import { NotFoundPage } from "../docs";

export type AiDoc = {
  slug: string;
  title: string;
  description: string;
  code: string;
  preview: () => ComponentChildren;
  examples?: () => ComponentChildren;
};

export const AI_DOCS: readonly AiDoc[] = [...traceAiDocs, ...sourceAiDocs, ...conversationAiDocs, ...workflowAiDocs, ...inspectionAiDocs, ...diagnosticAiDocs];

export function AiElementsPage() {
  return (
    <ArticlePage title="AI Elements" description="Components for conversation, reasoning, sources and tool output.">
      <p class="text-sm text-muted-foreground">Use Preact props and callbacks to connect these components to your application. The examples use local data and do not require an AI SDK.</p>
      <ul class="mt-6 grid gap-3 sm:grid-cols-2">
        {AI_DOCS.map((doc) => <li key={doc.slug}>
          <Card class="relative h-full py-4 transition-colors hover:bg-muted">
            <CardHeader class="gap-1 px-4">
              <CardTitle><a class="after:absolute after:inset-0" href={`/docs/ai-elements/base/${doc.slug}`}>{doc.title}</a></CardTitle>
              <CardDescription>{doc.description}</CardDescription>
            </CardHeader>
          </Card>
        </li>)}
      </ul>
    </ArticlePage>
  );
}

export function AiElementPage({ slug }: { slug?: string }) {
  const doc = AI_DOCS.find((entry) => entry.slug === slug);
  if (doc === undefined) return <NotFoundPage />;
  const Example = doc.preview;
  const MoreExamples = doc.examples;
  return (
    <ArticlePage title={doc.title} description={doc.description} sections={[{ id: "installation", label: "Installation" }, { id: "usage", label: "Usage" }]}>
        <Preview code={doc.code}><Example /></Preview>
        <SectionHeading id="installation">Installation</SectionHeading>
        <Installation slug={`ai-${doc.slug}`} />
        <SectionHeading id="usage">Usage</SectionHeading>
        <CodeBlock code={doc.code} />
        {MoreExamples === undefined ? null : <MoreExamples />}
    </ArticlePage>
  );
}
