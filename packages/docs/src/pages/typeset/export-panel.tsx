import type { ReadonlySignal } from "@preact/signals";
import { Badge, Button, CodeBlock, CodeBlockCopyButton, Tabs, TabsContent, TabsList, TabsTrigger } from "@0xjimmy/preact-ui-components";
import { typesetClass, typesetFonts, typesetPreset, type TypesetSettings } from "./model";
import { css as stylesheet } from "../../../.generated/typeset.json";

export const typesetImport = '@import "tailwindcss";\n@import "./typeset.css";';

const downloadStylesheet = `data:text/css;charset=utf-8,${encodeURIComponent(stylesheet)}`;

export function TypesetExportPanel({ settings }: { settings: ReadonlySignal<TypesetSettings> }) {
  const value = settings.value;
  const fonts = `<link rel="stylesheet" href="${typesetFonts(value).replaceAll("&", "&amp;")}" />`;
  const preset = typesetPreset(value);
  const wrapper = `<article class="${typesetClass(value)}">\n  {content}\n</article>`;
  const prompt = `Add Typeset to this Tailwind CSS and Preact project.

1. Place the Typeset stylesheet beside the main CSS file. Import it after Tailwind.
2. Load these selected font families, or use the fallback stacks:
${fonts}
3. Add this preset to the main stylesheet:
${preset}
4. Wrap the rendered HTML in a semantic element:
${wrapper}

Keep interactive components outside the Typeset styles or add data-not-typeset.`;
  return (
    <Tabs defaultValue="docs" class="min-h-0 gap-0">
      <div class="flex shrink-0 items-center justify-between gap-2 border-b px-4 py-3">
        <TabsList class="h-8" aria-label="Typeset output">
          <TabsTrigger value="docs">Docs</TabsTrigger>
          <TabsTrigger value="prompt">Prompt</TabsTrigger>
        </TabsList>
        <Badge variant="outline">Preact</Badge>
      </div>
      <TabsContent value="docs" class="grid min-h-0 gap-6 overflow-auto p-4 [scrollbar-width:thin] md:p-6">
        <section class="flex min-w-0 flex-col gap-2">
          <h3 class="text-sm font-semibold">1. Create typeset.css</h3>
          <p class="text-sm text-muted-foreground">Copy the stylesheet beside your main CSS file. Import it after Tailwind.</p>
          <div class="flex items-center gap-1">
            <CodeBlockCopyButton value={stylesheet} label="Copy typeset.css" variant="outline" size="sm" class="h-7 text-xs text-foreground" />
            <Button asChild size="sm" variant="ghost">
              <a href={downloadStylesheet} download="typeset.css">
                Download
              </a>
            </Button>
          </div>
          <CodeBlock code={typesetImport} variant="muted" syntaxHighlighting={false} copyable={false} />
        </section>
        <section class="flex min-w-0 flex-col gap-2">
          <h3 class="text-sm font-semibold">2. Add the fonts</h3>
          <p class="text-sm text-muted-foreground">
            Load the font files you use, or put this link in the head of <code>index.html</code>.
          </p>
          <CodeBlock code={fonts} variant="muted" codeClassName="pe-12" wrap syntaxHighlighting={false} />
        </section>
        <section class="flex min-w-0 flex-col gap-2">
          <h3 class="text-sm font-semibold">3. Create your custom typeset</h3>
          <CodeBlock code={preset} variant="muted" codeClassName="pe-12" wrap syntaxHighlighting={false} />
        </section>
        <section class="flex min-w-0 flex-col gap-2">
          <h3 class="text-sm font-semibold">4. Wrap your content</h3>
          <CodeBlock code={wrapper} variant="muted" codeClassName="pe-12" wrap syntaxHighlighting={false} />
        </section>
      </TabsContent>
      <TabsContent value="prompt" class="min-h-0 min-w-0 overflow-auto p-4 md:p-6">
        <p class="mb-2.5 text-sm text-muted-foreground">Copy the prompt with the values you selected into your coding agent.</p>
        <CodeBlock code={prompt} variant="muted" syntaxHighlighting={false} wrap />
      </TabsContent>
    </Tabs>
  );
}
