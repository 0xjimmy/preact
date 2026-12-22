import { distribution } from "../../site/config";
import { useComputed, useSignal } from "@preact/signals";
import {
  Bubble, BubbleContent, Button, CodeBlock, FileTree, InlineCitation, Message, MessageContent, Sources,
  type FileTreeNode, type SourceLink,
} from "@0xjimmy/preact-ui-components";
import { Preview, SectionHeading } from "../../site/page";
import type { AiDoc } from "./index";
import { useFixtureReplay } from "./replay";

const files = [
  {
    type: "folder", name: "app", path: "app", children: [
      { type: "file", name: "layout.tsx", path: "app/layout.tsx" },
      { type: "file", name: "page.tsx", path: "app/page.tsx" },
    ],
  },
  {
    type: "folder", name: "components", path: "components", children: [
      {
        type: "folder", name: "ui", path: "components/ui", children: [
          { type: "file", name: "button.tsx", path: "components/ui/button.tsx" },
        ],
      },
      { type: "file", name: "login-form.tsx", path: "components/login-form.tsx" },
    ],
  },
] as const satisfies readonly FileTreeNode[];

const fileContents: Record<string, string> = {
  "app/layout.tsx": `import type { ComponentChildren } from "preact";

export function Layout({ children }: { children: ComponentChildren }) {
  return <main>{children}</main>;
}`,
  "app/page.tsx": `import { LoginForm } from "../components/login-form";

export function Page() {
  return <LoginForm />;
}`,
  "components/ui/button.tsx": `export { Button } from "${distribution.packageName}";`,
  "components/login-form.tsx": `import { Button } from "./ui/button";

export function LoginForm() {
  return (
    <form>
      <label>Email <input type="email" required /></label>
      <Button type="submit">Sign in</Button>
    </form>
  );
}`,
};

function FileTreeDemo() {
  return <FileTree nodes={files} defaultSelectedPath="components/ui/button.tsx" aria-label="Changed files" class="max-w-xs py-6" />;
}

function FilePreview() {
  const selected = useSignal("components/ui/button.tsx");
  return (
    <div class="grid w-full min-w-0 gap-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
      <FileTree nodes={files} selectedPath={selected} aria-label="Project files" />
      <CodeBlock code={fileContents[selected.value] ?? ""} label={selected.value} lineNumbers />
    </div>
  );
}

const references = [
  { title: "Install Astro | docs.astro.build", url: "https://docs.astro.build/en/install-and-setup/" },
  { title: "create-astro | npmjs.com", url: "https://www.npmjs.com/package/create-astro" },
  { title: "Install Astro | docs.astro.build", url: "https://docs.astro.build/en/install-and-setup/" },
  { title: "pnpm create | pnpm.io", url: "https://pnpm.io/cli/create" },
] as const satisfies readonly SourceLink[];

function SourcesDemo() {
  const replay = useFixtureReplay(references.length + 1, 450);
  const visibleSources = useComputed(() => references.slice(0, replay.step.value - 1));
  return (
    <div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6">
      <Message align="end"><MessageContent><Bubble align="end" variant="muted"><BubbleContent>How do I start an Astro project with pnpm?</BubbleContent></Bubble></MessageContent></Message>
      {replay.step.value > 0 && <Message><MessageContent>
        <p>Run <code>pnpm create astro@latest</code> and follow the prompts to set up the project.</p>
        <Sources key={replay.cycle.value} sources={visibleSources} defaultOpen />
      </MessageContent></Message>}
      <Button type="button" variant="outline" size="sm" class="mt-auto self-start" disabled={replay.running.value} onClick={replay.start}>Replay</Button>
    </div>
  );
}

const citations = {
  streams: {
    url: "https://developer.mozilla.org/en-US/docs/Web/API/Streams_API",
    title: "Streams API",
    description: "Read or write data in chunks without waiting for the full payload.",
  },
  preact: {
    url: "https://preactjs.com/guide/v10/signals/",
    title: "Preact Signals",
    description: "Read and update values without rendering the entire view again.",
  },
  details: {
    url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details",
    title: "The details disclosure element",
    description: "Show a summary with content that the reader can expand.",
  },
  transfer: {
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Transfer-Encoding",
    title: "Transfer-Encoding",
    description: "Send a response as a series of chunks.",
  },
} as const satisfies Record<string, SourceLink>;

function CitationDemo() {
  return (
    <div class="mx-auto flex max-w-sm flex-col gap-3 py-6 text-sm leading-relaxed">
      <p>A stream can deliver part of an answer before the complete response is ready. <InlineCitation source={citations.streams} /></p>
      <p>Read the chunks and update a Signal as they arrive. <InlineCitation source={citations.preact} /> Keep long details behind a disclosure so the answer stays easy to scan. <InlineCitation source={citations.details} /></p>
      <p>The transport can send successive pieces of data in one response. <InlineCitation source={citations.transfer} /></p>
    </div>
  );
}

const fileCode = `import { FileTree } from "@/components/ai/file-tree";

<FileTree
  aria-label="Project files"
  nodes={files}
  selectedPath={selected}
/>`;

const sourcesCode = `import { Sources } from "@/components/ai/sources";

<Sources
  defaultOpen
  sources={[
    { url: "https://preactjs.com/guide/v10/signals/", title: "Preact Signals" },
  ]}
/>`;

const citationCode = `import { InlineCitation } from "@/components/ai/inline-citation";

<p>Read and write data in chunks. <InlineCitation source={{
  url: "https://developer.mozilla.org/en-US/docs/Web/API/Streams_API",
  title: "Streams API",
  description: "Read data as it arrives.",
}} /></p>`;

export const sourceAiDocs = [
  {
    slug: "file-tree",
    title: "File Tree",
    description: "Display files and folders. Select a file to show its content.",
    code: fileCode,
    preview: FileTreeDemo, mini: () => <FileTree nodes={files.slice(0, 2)} aria-label="Example files" />,
    examples: () => <>
      <SectionHeading id="file-preview">File preview</SectionHeading>
      <Preview className="mt-3" code={fileCode}><FilePreview /></Preview>
      <SectionHeading id="keyboard">Keyboard</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Use Tab to move between folder summaries and file buttons. Use Enter or Space to open folders or select files.</p>
      <SectionHeading id="api-reference">API reference</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Pass a writable signal to selectedPath to update it directly. Use a plain path or read-only signal with onSelect to control selection.</p>
      <CodeBlock code={'FileTreeProps\n  nodes: readonly FileTreeNode[]\n  selectedPath?: Reactive<string | undefined>\n  defaultSelectedPath?: string\n  defaultExpanded?: boolean | readonly string[]\n  onSelect?: (path: string) => void'} />
    </>,
  },
  {
    slug: "sources",
    title: "Sources",
    description: "Display the links used in a reply.",
    code: sourcesCode,
    preview: SourcesDemo,
    mini: () => <Sources sources={references.slice(0, 2)} defaultOpen />,
    examples: () => <>
      <SectionHeading id="accessibility">Accessibility</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Give each link a title that describes its destination. Links announce that they open in a new tab.</p>
      <SectionHeading id="api-reference">API reference</SectionHeading>
      <CodeBlock code={'SourcesProps\n  sources: Reactive<readonly SourceLink[]>\n  open?: Reactive<boolean>\n  defaultOpen?: boolean\n  onOpenChange?: (open: boolean) => void\n\nSourceLink\n  url: string\n  title?: string\n  description?: string'} />
      <p class="pt-2 text-sm text-muted-foreground">The list ignores invalid URLs and shows each valid URL once.</p>
    </>,
  },
  {
    slug: "inline-citation",
    title: "Inline Citation",
    description: "Show a source inside a sentence and open its preview on hover or focus.",
    code: citationCode,
    preview: CitationDemo,
    mini: () => <p>Use a signal to update the answer as new text arrives. <InlineCitation source={citations.preact} /></p>,
    examples: () => <>
      <SectionHeading id="keyboard-and-touch">Keyboard and touch</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Focus or tap a citation to open its preview. Move focus to the link to open the source. Press Escape to close the preview.</p>
    </>,
  },
] as const satisfies readonly AiDoc[];
