import { CodeBlock, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@0xjimmy/preact-ui-components";
import { ArticlePage } from "../../site/article";
import { Prose, SectionHeading } from "../../site/page";
import { typesetImport } from "./export-panel";
import { defaultTypeset, typesetPreset } from "./model";

const sections = [
  ["principles", "Principles"], ["features", "Features"],
  ["building-your-typeset", "Building your typeset"], ["custom-typesets", "Custom typesets"],
  ["custom-themes", "Custom themes"], ["accessibility-and-dark-mode", "Accessibility and dark mode"],
  ["responsive-table", "Responsive table"], ["overrides", "Overrides"],
  ["opting-out", "Opting out"], ["streaming", "Streaming"], ["prior-art", "Prior art"],
] as const;

export function TypesetDocsPage() {
  return (
    <ArticlePage title="Typeset" description="Style HTML and rendered Markdown with one CSS file that you own." sections={sections.map(([id, label]) => ({ id, label }))}>
      <Prose>
        <p>Typeset applies a consistent type scale to plain HTML. Use the same stylesheet for articles, documentation, and chat answers. Give each use its own preset if it needs different spacing.</p>
        <CodeBlock code={typesetPreset(defaultTypeset)} label="typeset-preset.css" />

        <SectionHeading id="principles">Principles</SectionHeading>
        <p>Size controls the base text. Leading controls the space between lines. Flow controls the space between blocks. Typeset derives the remaining dimensions from those values.</p>

        <SectionHeading id="features">Features</SectionHeading>
        <ul class="list-disc ps-5">
          <li>Apply the styles to semantic HTML without a Markdown or UI dependency.</li>
          <li>Use the app's colors, fonts, and radius.</li>
          <li>Set the line width in the layout that contains the text.</li>
          <li>Append streamed content without changing the space above existing blocks.</li>
        </ul>

        <SectionHeading id="building-your-typeset">Building your typeset</SectionHeading>
        <p>Open the <a href="/typeset">Typeset editor</a>. Set the fonts and spacing. Test the settings against more than one sample.</p>
        <p>Copy <code>typeset.css</code> from the Docs panel. Put it beside your main stylesheet and import it after Tailwind.</p>
        <CodeBlock code={typesetImport} label="index.css" />
        <p>Copy the preset and apply its class to the element that contains the rendered HTML.</p>
        <CodeBlock code={'<article class="typeset typeset-docs max-w-[37em]">\n  {content}\n</article>'} />

        <SectionHeading id="custom-typesets">Custom typesets</SectionHeading>
        <p>Use more than one preset in your app. Keep a narrow measure and tighter flow for chat. Use a roomier preset for long articles.</p>
        <CodeBlock code={`.typeset-chat {
  --typeset-size: 0.9375rem;
  --typeset-leading: 1.6;
  --typeset-flow: 1em;
}

.typeset-article {
  --typeset-size: 1.125rem;
  --typeset-leading: 1.75;
  --typeset-flow: 1.5em;
}`} />

        <SectionHeading id="custom-themes">Custom themes</SectionHeading>
        <p>Typeset reads the app's foreground, muted foreground, border, ring, and radius variables. To use the styles outside the app theme, set those variables on the parent element.</p>
        <CodeBlock code={`.typeset-article {
  --color-foreground: oklch(0.2 0 0);
  --color-muted-foreground: oklch(0.43 0 0);
  --color-border: oklch(0.88 0 0);
}`} />

        <SectionHeading id="accessibility-and-dark-mode">Accessibility and dark mode</SectionHeading>
        <p>Keep the heading order and use real list, table, and link elements. Set readable foreground and background colors in both theme modes. The stylesheet includes focus and forced-color styles.</p>

        <SectionHeading id="responsive-table">Responsive table</SectionHeading>
        <p>Keep wide data tables in a horizontal scroll area when they cannot fit the page. Give each column a header.</p>
        <div class="overflow-auto rounded-md border">
          <Table><TableHeader><TableRow><TableHead>Value</TableHead><TableHead>Purpose</TableHead></TableRow></TableHeader><TableBody>
            <TableRow><TableCell>Measure</TableCell><TableCell>Line width in the preview.</TableCell></TableRow>
            <TableRow><TableCell>Leading</TableCell><TableCell>Line height relative to the text size.</TableCell></TableRow>
            <TableRow><TableCell>Flow</TableCell><TableCell>Space between blocks.</TableCell></TableRow>
          </TableBody></Table>
        </div>

        <SectionHeading id="overrides">Overrides</SectionHeading>
        <p>Add Tailwind utility classes to an element when it needs a different value. The Typeset stylesheet stays in the components layer.</p>
        <CodeBlock code={'<blockquote class="border-l-4">A short quotation.</blockquote>'} />

        <SectionHeading id="opting-out">Opting out</SectionHeading>
        <p>Add <code>data-not-typeset</code> or <code>not-typeset</code> to a section that owns its styles. Library components with <code>data-slot</code> already opt out.</p>
        <CodeBlock code={'<div data-not-typeset>\n  <Button>Copy link</Button>\n</div>'} />

        <SectionHeading id="streaming">Streaming</SectionHeading>
        <p>Update the current paragraph as text arrives. Append the next block when it is ready. Keep live-region behavior in the application and avoid announcing the same content twice.</p>

        <SectionHeading id="prior-art">Prior art</SectionHeading>
        <p>See <a href="https://ui.shadcn.com/docs/typeset">the upstream Typeset design</a> for the typography rules and original examples.</p>
      </Prose>
    </ArticlePage>
  );
}
