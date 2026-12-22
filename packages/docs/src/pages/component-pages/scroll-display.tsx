import { CodeBlock, Card, CardContent, Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, Table, TableBody, TableCell, TableRow, Typography } from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { Preview, SectionHeading } from "../../site/page";
import { ComponentPageLayout } from "../component-page-layout";

function CarouselDemo({ orientation = "horizontal", size = "basis-full", dir = "ltr", loop = false, spacing = false }: {
  orientation?: "horizontal" | "vertical"; size?: string; dir?: "ltr" | "rtl"; loop?: boolean; spacing?: boolean;
}) {
  const vertical = orientation === "vertical";
  return (
    <Carousel aria-label="Numbered cards" orientation={orientation} loop={loop} dir={dir}
      class={vertical ? "my-12 w-full max-w-xs" : size === "basis-full" ? "mx-auto w-full max-w-[12rem] sm:max-w-xs" : "mx-auto w-full max-w-sm"}>
      <CarouselContent class={vertical ? "h-[266px]" : undefined}>
        {[1, 2, 3, 4, 5].map((n) => <CarouselItem key={n} class={vertical ? "basis-1/2" : size} aria-label={`${n} of 5`}>
          <Card class={vertical ? "m-1 mb-3 h-[calc(100%-1rem)] justify-center py-0!" : spacing || size === "basis-full" ? "m-1 py-4!" : "m-1 me-3 py-4!"}>
            <CardContent class={vertical ? "grid place-items-center text-3xl font-semibold" : "grid aspect-square place-items-center p-6 text-4xl font-semibold"}>{n}</CardContent>
          </Card>
        </CarouselItem>)}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );
}

const carouselCode = `<Carousel aria-label="Featured books">
  <CarouselContent>
    <CarouselItem>First book</CarouselItem>
    <CarouselItem>Second book</CarouselItem>
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>`;

function CarouselPage() {
  return (
    <ComponentPageLayout slug="carousel" title="Carousel" description="Scroll through a set of slides with native scroll snap."
      preview={<CarouselDemo />} previewCode={carouselCode} sections={["Installation", "About", "Usage", "Composition", "Sizes", "Spacing", "Orientation", "Options", "Events", "RTL", "API Reference"]}>
      <SectionHeading id="about">About</SectionHeading>
      <p>Carousel uses a scrollable region and CSS scroll snap. It does not require Embla.</p>
      <SectionHeading id="usage">Usage</SectionHeading>
      <p class="py-3 text-sm text-muted-foreground">Compose the viewport, slides and navigation. Drag with a mouse, swipe on touch, or use a trackpad or arrow keys. Use Shift and the mouse wheel to scroll horizontally.</p>
      <SectionHeading id="composition">Composition</SectionHeading>
      <CodeBlock code={carouselCode} />
      <SectionHeading id="sizes">Sizes</SectionHeading>
      <Preview code={'<CarouselItem class="basis-1/2 lg:basis-1/3">…</CarouselItem>'}><CarouselDemo size="basis-1/2 lg:basis-1/3" /></Preview>
      <SectionHeading id="spacing">Spacing</SectionHeading>
      <p class="py-3 text-sm text-muted-foreground">Adjust spacing on the slide content so the snap points stay aligned with the slide sizes.</p>
      <Preview code={'<CarouselItem class="md:basis-1/3"><Card class="m-1">…</Card></CarouselItem>'}><CarouselDemo size="basis-full md:basis-1/3" spacing /></Preview>
      <SectionHeading id="orientation">Orientation</SectionHeading>
      <Preview code={'<Carousel orientation="vertical">…</Carousel>'}><CarouselDemo orientation="vertical" /></Preview>
      <SectionHeading id="options">Options</SectionHeading>
      <Preview code={'<Carousel loop>…</Carousel>'}><CarouselDemo loop /></Preview>
      <SectionHeading id="events">Events</SectionHeading>
      <p class="py-3 text-sm text-muted-foreground">Use <code>onIndexChange</code> to read the active slide when the viewport scrolls.</p>
      <SectionHeading id="rtl">RTL</SectionHeading>
      <Preview code={'<Carousel dir="rtl">…</Carousel>'}><CarouselDemo dir="rtl" /></Preview>
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <p>Set <code>orientation</code> to horizontal or vertical. Enable <code>loop</code> to wrap at the edges. Read changes with <code>onIndexChange</code>.</p>
    </ComponentPageLayout>
  );
}

function TypographyDemo({ dir = "ltr" }: { dir?: "ltr" | "rtl" }) {
  return (
    <article class="grid max-w-lg gap-4" dir={dir} lang={dir === "rtl" ? "ar" : "en"}>
      <Typography as="h2">{dir === "rtl" ? "دليل القراءة" : "A field guide to type"}</Typography>
      <Typography variant="lead">{dir === "rtl" ? "تبدأ القراءة من هنا." : "Start here. Follow the headings to find what you need."}</Typography>
      <Typography as="blockquote">{dir === "rtl" ? "تجعل العناوين النص أسهل للقراءة." : "Useful headings make long pages easier to read."}</Typography>
    </article>
  );
}
const typeCode = '<Typography as="h2">A field guide to type</Typography>';
const examples = [
  ["h1", <Typography as="h1">Page title</Typography>],
  ["h2", <Typography as="h2">Section heading</Typography>],
  ["h3", <Typography as="h3">Subheading</Typography>],
  ["h4", <Typography as="h3" variant="h4">Subsection heading</Typography>],
  ["p", <Typography>A paragraph uses a readable line height.</Typography>],
  ["blockquote", <Typography as="blockquote">Quote a short statement.</Typography>],
  ["table", <Table><TableBody><TableRow><TableCell>Metric</TableCell><TableCell>42</TableCell></TableRow></TableBody></Table>],
  ["list", <Typography as="ul"><li>First item</li><li>Second item</li></Typography>],
  ["Inline code", <Typography as="code">pnpm dev</Typography>],
  ["Lead", <Typography variant="lead">Use a lead to introduce the page.</Typography>],
  ["Large", <Typography variant="large">Large text</Typography>],
  ["Small", <Typography as="small">Small text</Typography>],
  ["Muted", <Typography variant="muted">Secondary text</Typography>],
  ["RTL", <TypographyDemo dir="rtl" />],
] as const;

function TypographyPage() {
  return (
    <ComponentPageLayout slug="typography" title="Typography" description="Style headings, paragraphs, lists and inline code."
      preview={<TypographyDemo />} previewCode={typeCode} sections={["Installation", ...examples.map(([name]) => name)]}>
      <p>For prose styles and an editor, use <a href="/typeset/docs" class="underline">Typeset</a>.</p>
      {examples.map(([name, example]) => <section key={name}>
        <SectionHeading id={name.toLowerCase().replaceAll(" ", "-")}>{name}</SectionHeading>
        <div class="rounded-lg border p-5">{example}</div>
      </section>)}
    </ComponentPageLayout>
  );
}

export const scrollDisplayDocs: readonly ComponentDoc[] = [
  { slug: "carousel", title: "Carousel", description: "Native scroll-snap slides.", category: "Display", exportName: "Carousel", preview: () => <CarouselDemo />, mini: () => <div class="w-40"><CarouselDemo /></div>, code: carouselCode },
  { slug: "typography", title: "Typography", description: "Semantic styles for page text.", category: "Display", exportName: "Typography", preview: () => <TypographyDemo />, code: typeCode },
];
export const scrollDisplayPages = { carousel: CarouselPage, typography: TypographyPage };
