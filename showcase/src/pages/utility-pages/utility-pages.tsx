import type { ComponentChildren } from "preact";
import { CodeBlock } from "@preact-shad/ui";
import scrollFadeSource from "@preact-shad/ui/styles/scroll-fade.css?raw";
import shimmerSource from "@preact-shad/ui/styles/shimmer.css?raw";
import { MarkerShimmerPreview, markerShimmerCode } from "./shimmer-preview";
import { ArticlePage } from "../../site/article";
import { InstallationTabs, Preview, Prose, SectionHeading } from "../../site/page";

const tags = [
  "Design", "Engineering", "Marketing", "Product", "Research", "Sales",
  "Support", "Operations", "Finance", "Legal", "People", "Security",
];

const rtlTags = [
  "التصميم", "الهندسة", "التسويق", "المنتج", "البحث", "المبيعات",
  "الدعم", "العمليات", "المالية", "القانون", "الموارد البشرية", "الأمن",
];

function ScrollDemo({
  fade,
  layout,
}: {
  fade: string;
  layout: "vertical" | "short" | "horizontal" | "rtl";
}) {
  const horizontal = layout === "horizontal" || layout === "rtl";
  const labels = horizontal
    ? layout === "rtl" ? rtlTags : tags
    : Array.from({ length: layout === "short" ? 3 : 12 }, (_, index) => `Item ${index + 1}`);

  return (
    <div class="w-full max-w-xs rounded-2xl border">
      <ul
        tabIndex={layout === "short" ? undefined : 0}
        aria-label={layout === "rtl" ? "الأقسام" : horizontal ? "Departments" : "Example items"}
        dir={layout === "rtl" ? "rtl" : undefined}
        lang={layout === "rtl" ? "ar" : undefined}
        class={[
          "flex gap-1.5 rounded-2xl p-1.5 scrollbar-none",
          horizontal ? "overflow-x-auto" : "flex-col overflow-y-auto",
          layout === "vertical" ? "h-72" : "",
          fade,
        ].join(" ")}
      >
        {labels.map((label) => <li key={label} class="shrink-0 whitespace-nowrap rounded-lg bg-muted px-3 py-2.5 text-sm">{label}</li>)}
      </ul>
    </div>
  );
}

type UtilitySlug = "scroll-fade" | "shimmer";

function UtilityDocs({
  slug,
  description,
  code,
  preview,
  children,
}: {
  slug: UtilitySlug;
  description: string;
  code: string;
  preview: ComponentChildren;
  children: ComponentChildren;
}) {
  return (
    <ArticlePage title={slug} description={description} sections={[
      { id: "installation", label: "Installation" }, { id: "usage", label: "Usage" }, { id: "fallback", label: "Fallback" }, { id: "rtl", label: "RTL" },
    ]}>
        <Preview code={code}>{preview}</Preview>
        <Prose>
          <SectionHeading id="installation">Installation</SectionHeading>
          <InstallationTabs slug={slug}>
            <p>Copy the stylesheet to your project.</p>
            <CodeBlock code={slug === "scroll-fade" ? scrollFadeSource : shimmerSource} label={`${slug}.css`} lineNumbers collapsible collapsedHeight={216} />
          </InstallationTabs>
          <p>The base theme already imports this utility. For standalone use, add this import to src/index.css.</p>
          <CodeBlock code={`@import "./styles/${slug}.css";`} variant="muted" />
          {children}
        </Prose>
    </ArticlePage>
  );
}

function Example({
  heading,
  code,
  children,
}: {
  heading: string;
  code: string;
  children: ComponentChildren;
}) {
  return (
    <section class="flex flex-col gap-3">
      <SectionHeading id={heading.toLowerCase().replaceAll(/[^a-z0-9 ]/g, "").replaceAll(" ", "-")}>{heading}</SectionHeading>
      <Preview code={code}>{children}</Preview>
    </section>
  );
}

export function ScrollFadePage() {
  return (
    <UtilityDocs
      slug="scroll-fade"
      description="Fade the edges of a scroll container to show that more content is available."
      code={'<ul class="scroll-fade h-72 overflow-y-auto">…</ul>'}
      preview={<ScrollDemo fade="scroll-fade" layout="vertical" />}
    >
      <SectionHeading id="usage">Usage</SectionHeading>
      <p>Apply <code>scroll-fade</code> or <code>scroll-fade-y</code> to the scroll container. The start edge is clear at the start. The end edge becomes clear when you reach the end. The mask fades the content, so it works on any background.</p>

      <Example heading="No Overflow, No Fade" code={'<ul class="scroll-fade overflow-y-auto">…</ul>'}>
        <ScrollDemo fade="scroll-fade" layout="short" />
      </Example>
      <Example heading="Horizontal Scrolling" code={'<ul class="scroll-fade-x flex overflow-x-auto">…</ul>'}>
        <ScrollDemo fade="scroll-fade-x" layout="horizontal" />
      </Example>
      <Example heading="Edge Fades" code={'<ul class="scroll-fade-b h-72 overflow-y-auto">…</ul>'}>
        <ScrollDemo fade="scroll-fade-b" layout="vertical" />
      </Example>
      <p>Use <code>scroll-fade-t</code>, <code>scroll-fade-b</code>, <code>scroll-fade-l</code>, and <code>scroll-fade-r</code> for physical edges. Use <code>scroll-fade-s</code> and <code>scroll-fade-e</code> for the inline start and end edges.</p>

      <Example heading="Fade Size" code={'<ul class="scroll-fade scroll-fade-t-2 scroll-fade-b-24 h-72 overflow-y-auto">…</ul>'}>
        <ScrollDemo fade="scroll-fade scroll-fade-t-2 scroll-fade-b-24" layout="vertical" />
      </Example>
      <p>The default fade covers 12% of the container, up to 40px. Use the spacing scale or an arbitrary percentage or length. Use <code>--scroll-fade-reveal</code> to adjust the 96px scroll range over which the fade changes.</p>

      <Example heading="Disabling the Fade" code={'<ul class="scroll-fade md:scroll-fade-none h-72 overflow-y-auto">…</ul>'}>
        <ScrollDemo fade="scroll-fade md:scroll-fade-none" layout="vertical" />
      </Example>
      <SectionHeading id="fallback">Fallback</SectionHeading>
      <p>Browsers without scroll-driven animations show a static fade. The system needs no JavaScript.</p>

      <Example heading="RTL" code={'<ul dir="rtl" class="scroll-fade-x flex overflow-x-auto">…</ul>'}>
        <ScrollDemo fade="scroll-fade-x" layout="rtl" />
      </Example>
    </UtilityDocs>
  );
}

const shimmerExamples = [
  { heading: "Color", classes: "shimmer shimmer-color-blue-500/60" },
  { heading: "Duration", classes: "shimmer shimmer-duration-1000" },
  { heading: "Spread", classes: "shimmer shimmer-spread-24" },
  { heading: "Angle", classes: "shimmer shimmer-angle-45" },
  { heading: "Reverse", classes: "shimmer shimmer-reverse" },
  { heading: "Play Once", classes: "shimmer shimmer-duration-1100 shimmer-once" },
  { heading: "Disabling the Shimmer", classes: "shimmer md:shimmer-none" },
] as const;

export function ShimmerPage() {
  return (
    <UtilityDocs
      slug="shimmer"
      description="Apply a moving highlight to text."
      code={'<p class="shimmer text-muted-foreground">Generating response…</p>'}
      preview={<p class="shimmer text-sm text-muted-foreground">Generating response…</p>}
    >
      <SectionHeading id="usage">Usage</SectionHeading>
      <p>Apply <code>shimmer</code> to a text element. The default highlight uses the text color. The effect does not change the text or its accessible name.</p>
      <Example heading="With Marker" code={markerShimmerCode}><MarkerShimmerPreview /></Example>
      {shimmerExamples.map(({ heading, classes }) => {
        const label = heading === "Play Once" ? "Response generated." : "Generating response…";
        return (
          <Example key={heading} heading={heading} code={`<p class="${classes}">${label}</p>`}>
            <p class={`text-sm text-muted-foreground ${classes}`}>{label}</p>
          </Example>
        );
      })}
      <SectionHeading id="fallback">Fallback</SectionHeading>
      <p>Browsers without the required text clipping and relative color support display plain text.</p>
      <SectionHeading id="reduced-motion">Reduced Motion</SectionHeading>
      <p>The text does not animate when the user requests reduced motion.</p>
      <Example heading="RTL" code={'<p dir="rtl" class="shimmer">جارٍ إنشاء الرد…</p>'}>
        <p dir="rtl" lang="ar" class="shimmer text-sm text-muted-foreground">جارٍ إنشاء الرد…</p>
      </Example>
    </UtilityDocs>
  );
}
