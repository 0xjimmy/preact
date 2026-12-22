import type { ComponentChildren } from "preact";
import { useSignal } from "@preact/signals";
import {
  Button, CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@0xjimmy/preact-ui-components";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";
import { Preview, SectionHeading } from "../../site/page";

const basicCode = `const greeting = "Hello, world!";\nconsole.log(greeting);`;
const sourceCode = `import { CodeBlock } from "@/components/ui/code-block";\n\n<CodeBlock code={'const greeting = "Hello, world!";'} />`;
const buildOutput = `$ pnpm build\n> vite build\n\n✓ built in 412ms\n\ndist/index.html  0.42 kB`;
const jsonCode = `{"name":"preact-ui","private":true,"scripts":{"dev":"vite"}}`;
const traceOutput = `$ pnpm dev\nError: address already in use\n  port: 5173\n  code: EADDRINUSE`;

function Example({ children, code }: { children: ComponentChildren; code: string }) {
  return <Preview code={code} className="mt-4 mb-12">{children}</Preview>;
}

function StreamingExample() {
  const output = useSignal("Waiting for output…");
  const completeOutput = `$ pnpm build\n> vite build\n\n✓ built in 412ms\n\ndist/index.html  0.42 kB`;
  return <div class="w-full max-w-xl space-y-3"><CodeBlock mode="terminal" code={output.value} /><Button type="button" size="xs" variant="link" class="text-muted-foreground" onClick={() => { output.value = output.value === completeOutput ? "Waiting for output…" : completeOutput; }}>Replay output</Button></div>;
}

export function CodeBlockComponentPage() {
  return (
    <ComponentPageLayout
      slug="code-block"
      title="Code Block"
      description="Display source code, commands, and formatted text with optional line numbers and copy controls."
      sections={["Installation", "Usage", "Composition", "Features", "Basic", "Header", "Actions", "Floating Actions", "Line Numbers", "Start Line", "Wrap", "Highlighted Lines", "Diff", "Footer", "Collapsible", "Height", "Show More", "Max Height", "Size", "Destructive", "Trace", "Tabs", "Message", "Typeset", "RTL", "Syntax Highlighting", "Languages", "Terminal", "Terminal Output", "Server Rendering", "Streaming", "Markdown", "Accessibility", "API Reference", "CodeBlock", "CodeBlockHeader", "CodeBlockTitle", "CodeBlockActions", "CodeBlockCopyButton", "CodeBlockContent", "CodeBlockLine", "CodeBlockFooter"]}
      previewCode={`<CodeBlock code={code} label="greeting.ts" lineNumbers />`}
      preview={<CodeBlock code={basicCode} label="greeting.ts" lineNumbers />}
    >
      <SectionHeading id="usage">Usage</SectionHeading>
      <div class="flex flex-col gap-3 pt-3">
        <CodeBlock variant="muted" code={`import { CodeBlock } from "@/components/ui/code-block";`} />
        <CodeBlock variant="muted" code={sourceCode} />
      </div>

      <SectionHeading id="composition">Composition</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Compose a header, content and footer when the text convenience prop does not cover the layout. Use line parts when lines need individual states.</p>
      <Example code={'<CodeBlock>\n  <CodeBlockHeader>\n    <CodeBlockTitle>build.log</CodeBlockTitle>\n    <CodeBlockActions><CodeBlockCopyButton value={output} /></CodeBlockActions>\n  </CodeBlockHeader>\n  <CodeBlockContent>{output}</CodeBlockContent>\n</CodeBlock>'}>
        <CodeBlock class="w-full max-w-xl"><CodeBlockHeader><CodeBlockTitle>build.log</CodeBlockTitle><CodeBlockActions><CodeBlockCopyButton value={buildOutput} /></CodeBlockActions></CodeBlockHeader><CodeBlockContent>{buildOutput}</CodeBlockContent></CodeBlock>
      </Example>

      <SectionHeading id="features">Features</SectionHeading>
      <ul class="mt-3 list-disc space-y-2 ps-5 text-sm leading-6 text-muted-foreground">
        <li>Use one text value for plain output or compose line parts for line numbers and change states.</li>
        <li>Keep code direction left to right. The header follows the direction of its parent.</li>
        <li>Make the content focusable so keyboard users can scroll long lines and reach the actions.</li>
        <li>Syntax highlighting is an optional shared feature. The current Preact package renders plain source with token colors; it does not yet include Shiki.</li>
      </ul>

      <SectionHeading id="basic">Basic</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Pass plain output as a string. This is suitable for logs that update over time.</p>
      <Example code={'<CodeBlock code={output} />'}><CodeBlock code={buildOutput} /></Example>
      <p class="mt-4 text-sm leading-6 text-muted-foreground">Plain source needs no line numbers or token colors. Keep the neutral surface and copy action when you turn off highlighting.</p>
      <Example code={'<CodeBlock code={output} syntaxHighlighting={false} lineNumbers={false} />'}><CodeBlock code={buildOutput} syntaxHighlighting={false} lineNumbers={false} /></Example>

      <SectionHeading id="header">Header</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">A header can show a file name and actions. Long labels truncate to keep the action buttons visible.</p>
      <Example code={'<CodeBlock code={code} label="src/greeting.ts" />'}><CodeBlock code={basicCode} label="src/greeting.ts" /></Example>

      <SectionHeading id="line-numbers">Line Numbers</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Short snippets hide line numbers by default. Set <code class="rounded bg-muted px-1">lineNumbers</code> for longer source examples.</p>
      <Example code={`<CodeBlock code={code} lineNumbers />`}><CodeBlock code={basicCode} lineNumbers /></Example>

      <SectionHeading id="start-line">Start Line</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Set the first line number when the example shows part of a larger file.</p>
      <Example code={'<CodeBlock code={code} lineNumbers startLine={12} />'}><CodeBlock code={basicCode} lineNumbers startLine={12} /></Example>

      <SectionHeading id="wrap">Wrap</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Code stays on one line and scrolls horizontally by default. Add a wrap control when readers need to switch to wrapped lines.</p>
      <Example code={'<CodeBlock code={longLine} label="request.ts" lineNumbers showWrapToggle />'}><CodeBlock code={'const request = await fetch("https://example.com/api/items?include=owner,comments,tags,metadata");'} label="request.ts" lineNumbers showWrapToggle /></Example>

      <SectionHeading id="highlighted-lines">Highlighted Lines</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Mark a line to call attention to it.</p>
      <Example code={'<CodeBlockContent lineNumbers>\n  <CodeBlockLine number={1}>const count = 1;</CodeBlockLine>\n  <CodeBlockLine number={2} variant="added">const total = count + 1;</CodeBlockLine>\n  <CodeBlockLine number={3} variant="removed">console.log(count);</CodeBlockLine>\n</CodeBlockContent>'}>
        <CodeBlock class="w-full max-w-xl">
          <CodeBlockContent lineNumbers class="px-4 py-3">
            <CodeBlockLine number={1}>const count = 1;</CodeBlockLine>
            <CodeBlockLine number={2} variant="highlighted">const total = count + 1;</CodeBlockLine>
            <CodeBlockLine number={3}>console.log(total);</CodeBlockLine>
          </CodeBlockContent>
        </CodeBlock>
      </Example>

      <SectionHeading id="diff">Diff</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Use added and removed line variants to show a code change.</p>
      <Example code={'<CodeBlockLine number={2} variant="removed">const total = count;</CodeBlockLine>\n<CodeBlockLine number={2} variant="added">const total = count + 1;</CodeBlockLine>'}>
        <CodeBlock class="w-full max-w-xl"><CodeBlockContent lineNumbers class="px-4 py-3"><CodeBlockLine number={1}>const count = 1;</CodeBlockLine><CodeBlockLine number={2} variant="removed">const total = count;</CodeBlockLine><CodeBlockLine number={2} variant="added">const total = count + 1;</CodeBlockLine></CodeBlockContent></CodeBlock>
      </Example>

      <SectionHeading id="footer">Footer</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Use a footer for status text or controls below the content.</p>
      <Example code={'<CodeBlock>\n  <CodeBlockHeader>\n    <CodeBlockTitle>greeting.ts</CodeBlockTitle>\n    <CodeBlockActions><CodeBlockCopyButton value={code} /></CodeBlockActions>\n  </CodeBlockHeader>\n  <CodeBlockContent lineNumbers>...</CodeBlockContent>\n  <CodeBlockFooter>TypeScript · 2 lines</CodeBlockFooter>\n</CodeBlock>'}>
        <CodeBlock class="w-full max-w-xl">
          <CodeBlockHeader><CodeBlockTitle>greeting.ts</CodeBlockTitle><CodeBlockActions><CodeBlockCopyButton value={basicCode} /></CodeBlockActions></CodeBlockHeader>
          <CodeBlockContent lineNumbers class="px-4 py-3"><CodeBlockLine number={1}>const greeting = <span class="text-sky-300">"Hello, world!"</span>;</CodeBlockLine><CodeBlockLine number={2} variant="added">console.log(greeting);</CodeBlockLine></CodeBlockContent>
          <CodeBlockFooter>TypeScript · 2 lines</CodeBlockFooter>
        </CodeBlock>
      </Example>

      <SectionHeading id="collapsible">Collapsible</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Use <code class="rounded bg-muted px-1">collapsible</code> to limit the first view of a long code block. The header and bottom control both expand and collapse it.</p>
      <Example code={'<CodeBlock code={source} label="component.tsx" collapsible lineNumbers collapsedHeight={180} />'}>
        <CodeBlock code={Array.from({ length: 12 }, (_, index) => `const line${index + 1} = "Example source line ${index + 1}";`).join("\n")} label="component.tsx" collapsible lineNumbers collapsedHeight={128} class="w-full max-w-xl" />
      </Example>

      <SectionHeading id="actions">Actions</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Copy, wrap, and download controls can appear in the header when the block has a label.</p>
      <Example code={'<CodeBlock code={code} label="greeting.ts" showWrapToggle downloadable />'}><CodeBlock code={basicCode} label="greeting.ts" showWrapToggle downloadable /></Example>

      <SectionHeading id="floating-actions">Floating Actions</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Without a header, the copy action floats at the top end of the block. The shared component keeps it reachable by keyboard focus.</p>
      <Example code={'<CodeBlock code={output} />'}><CodeBlock code={buildOutput} /></Example>

      <SectionHeading id="height">Height</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Use a fixed height in <code class="rounded bg-muted px-1">codeClassName</code> when the example must keep a stable size.</p>
      <Example code={'<CodeBlock code={code} codeClassName="max-h-40" />'}><CodeBlock code={Array.from({ length: 12 }, (_, index) => `console.log(${index + 1});`).join("\n")} codeClassName="max-h-40" /></Example>

      <SectionHeading id="show-more">Show More</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Use a collapsed view for longer examples.</p>
      <Example code={'<CodeBlock code={source} collapsible expandControl="footer" collapsedHeight={128} expandedHeight={320} />'}><CodeBlock code={Array.from({ length: 12 }, (_, index) => `const line${index + 1} = "Example source line ${index + 1}";`).join("\n")} collapsible expandControl="footer" collapsedHeight={128} expandedHeight={320} /></Example>

      <SectionHeading id="max-height">Max Height</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Set a content height cap when a long output must stay within its panel. The content scrolls inside the block.</p>
      <Example code={'<CodeBlock code={output} codeClassName="max-h-48" />'}><CodeBlock code={Array.from({ length: 18 }, (_, index) => `[${String(index + 1).padStart(2, "0")}] GET /api/items 200 in ${12 + index}ms`).join("\n")} codeClassName="max-h-48" /></Example>

      <SectionHeading id="size">Size</SectionHeading>
      <Example code={'<CodeBlock size="sm" code={code} />'}><CodeBlock size="sm" code={basicCode} /></Example>

      <SectionHeading id="destructive">Destructive</SectionHeading>
      <Example code={'<CodeBlock variant="destructive" code={error} />'}><CodeBlock variant="destructive" code={'Error: invalid configuration\nExpected a string value for "style".'} /></Example>

      <SectionHeading id="terminal">Terminal</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Use terminal mode for commands. It does not add line numbers or code syntax colors.</p>
      <Example code={'<CodeBlock mode="terminal" code="pnpm add @preact/signals" />'}><CodeBlock mode="terminal" code="pnpm add @preact/signals" /></Example>

      <SectionHeading id="trace">Trace</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Use the compact size for command and tool output. Wrap long output inside a capped content area.</p>
      <Example code={'<CodeBlock mode="terminal" size="sm" code={output} wrap codeClassName="max-h-40" />'}><CodeBlock mode="terminal" size="sm" code={traceOutput} wrap codeClassName="max-h-40" /></Example>

      <SectionHeading id="tabs">Tabs</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Place one code block in each tab panel to switch between files.</p>
      <Example code={'<Tabs defaultValue="route">\n  <TabsList>...</TabsList>\n  <TabsContent value="route"><CodeBlock code={route} label="route.ts" /></TabsContent>\n  <TabsContent value="client"><CodeBlock code={client} label="chat.tsx" /></TabsContent>\n</Tabs>'}>
        <Tabs defaultValue="route" class="w-full max-w-xl">
          <TabsList><TabsTrigger value="route">route.ts</TabsTrigger><TabsTrigger value="client">chat.tsx</TabsTrigger><TabsTrigger value="env">.env.local</TabsTrigger></TabsList>
          <TabsContent value="route"><CodeBlock code={'export async function GET() {\n  return Response.json({ ok: true });\n}'} label="app/api/route.ts" /></TabsContent>
          <TabsContent value="client"><CodeBlock code={'export function ChatPanel() {\n  return <p>Ready</p>;\n}'} label="components/chat-panel.tsx" /></TabsContent>
          <TabsContent value="env"><CodeBlock mode="terminal" code={'PUBLIC_API_URL=https://example.test'} label=".env.local" /></TabsContent>
        </Tabs>
      </Example>

      <SectionHeading id="message">Message</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">A code block can sit between paragraphs in a message. The block keeps its own border and background.</p>
      <Example code={'<article class="space-y-4">\n  <p>Create a route that returns JSON:</p>\n  <CodeBlock code={source} label="app/api/route.ts" />\n  <p>The client can then read the response.</p>\n</article>'}>
        <article class="w-full max-w-xl space-y-4 text-sm"><p>Return a response from the route:</p><CodeBlock code={'export function GET() {\n  return Response.json({ status: "ready" });\n}'} label="app/api/route.ts" /><p>Read the result in your page.</p></article>
      </Example>

      <SectionHeading id="typeset">Typeset</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Inside prose, a code block keeps its surface and follows the surrounding paragraph spacing.</p>
      <Example code={'<article class="prose">\n  <p>Run the command:</p>\n  <CodeBlock mode="terminal" code="pnpm dev" />\n  <p>Then open the local URL.</p>\n</article>'}>
        <article class="w-full max-w-xl space-y-4 text-sm leading-6"><p>Start the development server:</p><CodeBlock mode="terminal" code="pnpm dev" /><p>Open the local address in your browser.</p></article>
      </Example>

      <SectionHeading id="rtl">RTL</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">The surrounding header follows right-to-left direction. Code and terminal content stay left to right.</p>
      <Example code={'<div dir="rtl">\n  <CodeBlock label="الطرفية" mode="terminal" code="pnpm dev" />\n</div>'}>
        <div dir="rtl" class="w-full max-w-xl"><CodeBlock label="الطرفية" mode="terminal" code="pnpm dev" /></div>
      </Example>

      <SectionHeading id="syntax-highlighting">Syntax Highlighting</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">The shared component applies lightweight token colors to source. A language-aware highlighter hook is not available yet.</p>
      <Example code={'<CodeBlock code={json} syntaxHighlighting />'}><CodeBlock code={jsonCode} label="package.json" /></Example>

      <SectionHeading id="languages">Languages</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Language-specific parsing and an editable language registry are not part of this package yet. The current renderer treats source as text and applies its available token rules.</p>
      <Example code={'<CodeBlock code={source} label="main.py" syntaxHighlighting />'}><CodeBlock code={'def greet(name):\n    return f"Hello, {name}!"'} label="main.py" /></Example>

      <SectionHeading id="terminal-output">Terminal Output</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Use terminal mode for command output. ANSI escape color parsing is not available yet, so pass readable plain text.</p>
      <Example code={'<CodeBlock mode="terminal" code={testOutput} />'}><CodeBlock mode="terminal" code={'$ pnpm test\n✓ src/format.test.ts (4 tests)\n✗ src/stream.test.ts (1 failed)'} /></Example>

      <SectionHeading id="server-rendering">Server Rendering</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">The composed block uses semantic server-renderable markup. Syntax highlighting does not need a runtime language package.</p>
      <Example code={'<CodeBlock>\n  <CodeBlockContent lineNumbers>\n    {lines.map((line, index) => (\n      <CodeBlockLine key={index} number={index + 1}>{line}</CodeBlockLine>\n    ))}\n  </CodeBlockContent>\n</CodeBlock>'}>
        <CodeBlock class="w-full max-w-xl"><CodeBlockContent lineNumbers><CodeBlockLine number={1}>export function Status() {'{'}</CodeBlockLine><CodeBlockLine number={2}>  return "ready";</CodeBlockLine><CodeBlockLine number={3}>{'}'}</CodeBlockLine></CodeBlockContent></CodeBlock>
      </Example>

      <SectionHeading id="streaming">Streaming</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Update the string prop as output arrives. A signal can provide the current value without storing a second copy in component state.</p>
      <Example code={'const output = useSignal("Waiting for output…");\n<CodeBlock mode="terminal" code={output.value} />'}>
        <StreamingExample />
      </Example>

      <SectionHeading id="markdown">Markdown</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">A Markdown renderer can map fenced code blocks to CodeBlock. Keep inline code as inline text and use the language label as the block title.</p>
      <Example code={'function MarkdownCode({ code, language }: Props) {\n  return <CodeBlock code={code} label={language} />;\n}'}>
        <div class="w-full max-w-xl space-y-3 text-sm"><p>Install the package:</p><CodeBlock code="pnpm add @preact/signals" label="bash" mode="terminal" /><p>Then import the signal helper.</p></div>
      </Example>

      <SectionHeading id="accessibility">Accessibility</SectionHeading>
      <ul class="mt-3 list-disc space-y-2 ps-5 text-sm leading-6 text-muted-foreground">
        <li>The code area is a focusable pre element. It stays left to right, including inside an RTL page.</li>
        <li>The copy button has an accessible name and announces a successful copy.</li>
        <li>Keep line numbers hidden from assistive technology. Do not rely on line color alone to show a diff.</li>
        <li>Give any expansion control an expanded state and connect it to the content region.</li>
      </ul>

      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <ApiSection id="codeblock" title="CodeBlock" description="The CodeBlock displays text or composed code parts." rows={[
        ["code", "string", "-"],
        ["mode", '"code" | "terminal"', '"code"'],
        ["variant", '"default" | "destructive" | "muted" | "plain"', '"default"'],
        ["lineNumbers", "boolean", "false"],
        ["startLine", "number", "1"],
        ["wrap", "boolean", "false"],
        ["showWrapToggle", "boolean", "false"],
        ["downloadable", "boolean", "false"],
        ["downloadFileName", "string", "label or code.txt"],
        ["copyable", "boolean", "true"],
        ["syntaxHighlighting", "boolean", "true"],
        ["label", "string", "-"],
        ["collapsible", "boolean", "false"],
        ["collapsedHeight", "number", "108"],
        ["expandedHeight", "number", "80vh"],
        ["expandControl", '"header" | "footer" | "both"', '"both"'],
        ["copyPosition", '"top" | "center"', '"top"'],
      ]} />
      <ApiSection id="codeblockheader" title="CodeBlockHeader" description="The header row for a label and action buttons." rows={[["class", "string", "-"], ["children", "ComponentChildren", "-"]]} />
      <ApiSection id="codeblocktitle" title="CodeBlockTitle" description="A short title or file name. Long labels truncate." rows={[["class", "string", "-"], ["children", "ComponentChildren", "-"]]} />
      <ApiSection id="codeblockactions" title="CodeBlockActions" description="Groups code block actions. As a direct child of CodeBlock, it floats over the content." rows={[["class", "string", "-"], ["children", "ComponentChildren", "-"]]} />
      <ApiSection id="codeblockcopybutton" title="CodeBlockCopyButton" description="Copies text or calls a function to get the latest text when clicked." rows={[["value", "string | (() => string)", "Required"], ["aria-label", "string", '"Copy"']]} />
      <ApiSection id="codeblockcontent" title="CodeBlockContent" description="A focusable preformatted content region. Its direction stays left to right." rows={[["children", "ComponentChildren", "-"], ["wrap", "boolean", "false"], ["lineNumbers", "boolean", "false"], ["startLine", "number", "1"], ["tabIndex", "number", "0"], ["class", "string", "-"]]} />
      <ApiSection id="codeblockline" title="CodeBlockLine" description="The CodeBlockLine displays a source line with an optional number and change state." rows={[
        ["number", "number", "-"],
        ["variant", '"default" | "added" | "removed" | "highlighted"', '"default"'],
      ]} />
      <ApiSection id="codeblockfooter" title="CodeBlockFooter" description="A row below the content for controls or status text." rows={[["class", "string", "-"], ["children", "ComponentChildren", "-"]]} />
    </ComponentPageLayout>
  );
}
