import type { ComponentChildren } from "preact";
import { CodeBlock, GitBranch, Marker, MarkerContent, MarkerIcon, Search, Spinner, toast } from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { Preview, SectionHeading } from "../../site/page";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";
import { MarkerShimmerPreview, markerShimmerCode } from "../utility-pages/shimmer-preview";

const basicMarkerCode = `<Marker>
  <MarkerIcon><GitBranch /></MarkerIcon>
  <MarkerContent>Switched to a new branch</MarkerContent>
</Marker>`;

const markerCode = `${basicMarkerCode}
<Marker role="status">
  <MarkerIcon><Spinner /></MarkerIcon>
  <MarkerContent class="shimmer">Thinking…</MarkerContent>
</Marker>
<Marker variant="separator">
  <MarkerContent>Conversation compacted</MarkerContent>
</Marker>
<Marker>
  <MarkerIcon><Search /></MarkerIcon>
  <MarkerContent>Explored 4 files</MarkerContent>
</Marker>`;

function MarkerPreview() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-8 py-12">
      <Marker>
        <MarkerIcon><GitBranch /></MarkerIcon>
        <MarkerContent>Switched to a new branch</MarkerContent>
      </Marker>
      <Marker role="status">
        <MarkerIcon><Spinner /></MarkerIcon>
        <MarkerContent class="shimmer">Thinking…</MarkerContent>
      </Marker>
      <Marker variant="separator">
        <MarkerContent>Conversation compacted</MarkerContent>
      </Marker>
      <Marker>
        <MarkerIcon><Search /></MarkerIcon>
        <MarkerContent>Explored 4 files</MarkerContent>
      </Marker>
    </div>
  );
}

export const markerDoc: ComponentDoc = {
  slug: "marker",
  title: "Marker",
  category: "Display",
  description: "Display an inline status, system note, bordered row, or labeled separator in a conversation.",
  exportName: "Marker",
  preview: MarkerPreview,
  code: markerCode,
};

const sections = [
  "Installation", "Usage", "Composition", "Features", "Variants", "Status", "Shimmer",
  "Separator", "Border", "With Icon", "Links and Buttons", "Accessibility",
  "API Reference", "Marker", "MarkerIcon", "MarkerContent",
] as const;

function MarkerExample({ title, code, children }: { title: string; code: string; children: ComponentChildren }) {
  return (
    <section>
      <SectionHeading id={title.toLowerCase().replaceAll(" ", "-")}>{title}</SectionHeading>
      <Preview code={code} className="mt-3">
        <div class="flex w-full max-w-sm flex-col gap-8 py-6">{children}</div>
      </Preview>
    </section>
  );
}

export function MarkerComponentPage() {
  return (
    <ComponentPageLayout
      slug={markerDoc.slug}
      title={markerDoc.title}
      description={markerDoc.description}
      sections={sections}
      previewCode={markerCode}
      preview={<MarkerPreview />}
    >
      <SectionHeading id="usage">Usage</SectionHeading>
      <div class="flex flex-col gap-3 pt-3">
        <CodeBlock code={'import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker";'} variant="muted" />
        <CodeBlock code={basicMarkerCode} variant="muted" />
      </div>
      <SectionHeading id="composition">Composition</SectionHeading>
      <CodeBlock code={"Marker\n├── MarkerIcon\n└── MarkerContent"} syntaxHighlighting={false} class="mt-3" />
      <SectionHeading id="features">Features</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Use a marker for a conversation status or for a labeled divider. Add a decorative icon, or use a native link or button as the root.</p>

      <MarkerExample title="Variants" code={'<Marker><MarkerContent>Inline status</MarkerContent></Marker>\n<Marker variant="border"><MarkerContent>Bordered status</MarkerContent></Marker>\n<Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>'}>
        <Marker><MarkerContent>Inline status</MarkerContent></Marker>
        <Marker variant="border"><MarkerContent>Bordered status</MarkerContent></Marker>
        <Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>
      </MarkerExample>
      <MarkerExample title="Status" code={'<Marker role="status">\n  <MarkerIcon><Spinner /></MarkerIcon>\n  <MarkerContent>Compacting conversation</MarkerContent>\n</Marker>'}>
        <Marker role="status"><MarkerIcon><Spinner /></MarkerIcon><MarkerContent>Compacting conversation</MarkerContent></Marker>
      </MarkerExample>
      <MarkerExample title="Shimmer" code={markerShimmerCode}>
        <MarkerShimmerPreview />
      </MarkerExample>
      <MarkerExample title="Separator" code={'<Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>'}>
        <Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>
      </MarkerExample>
      <MarkerExample title="Border" code={'<Marker variant="border">\n  <MarkerIcon><Search /></MarkerIcon>\n  <MarkerContent>Opened implementation notes</MarkerContent>\n</Marker>'}>
        <Marker variant="border"><MarkerIcon><Search /></MarkerIcon><MarkerContent>Opened implementation notes</MarkerContent></Marker>
      </MarkerExample>
      <MarkerExample title="With Icon" code={'<Marker class="flex-col">\n  <MarkerIcon><GitBranch /></MarkerIcon>\n  <MarkerContent>Synced branches</MarkerContent>\n</Marker>'}>
        <Marker class="flex-col"><MarkerIcon><GitBranch /></MarkerIcon><MarkerContent>Synced branches</MarkerContent></Marker>
      </MarkerExample>
      <MarkerExample title="Links and Buttons" code={'<Marker as="a" href="#usage"><MarkerContent>View usage</MarkerContent></Marker>\n<Marker as="button" onClick={notify}><MarkerContent>Revert this change</MarkerContent></Marker>'}>
        <Marker as="a" href="#usage" class="underline underline-offset-3 hover:text-foreground"><MarkerContent>View usage</MarkerContent></Marker>
        <Marker as="button" class="hover:text-foreground" onClick={() => { toast({ title: "You clicked the revert button" }); }}><MarkerContent>Revert this change</MarkerContent></Marker>
      </MarkerExample>

      <SectionHeading id="accessibility">Accessibility</SectionHeading>
      <ul class="flex list-disc flex-col gap-1 ps-5 pt-2 text-sm text-muted-foreground">
        <li>Set <code>role="status"</code> for progress updates. Keep the status text visible next to the decorative icon.</li>
        <li>Do not set <code>role="separator"</code> on a labeled divider. The label is ordinary text.</li>
        <li>For an icon-only marker that conveys meaning, use <code>role="img"</code> and give the root an accessible name.</li>
        <li>For an action, use a native button. For navigation, use a native link.</li>
      </ul>
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <ApiSection id="marker" title="Marker" description="The root marker element." rows={[
        ["variant", '"default" | "border" | "separator"', '"default"'],
        ["as", '"div" | "a" | "button"', '"div"'],
        ["class", "string", "-"],
      ]} />
      <ApiSection id="markericon" title="MarkerIcon" description="A decorative icon slot hidden from assistive technology." rows={[["class", "string", "-"]]} />
      <ApiSection id="markercontent" title="MarkerContent" description="The visible marker text." rows={[["class", "string", "-"]]} />
    </ComponentPageLayout>
  );
}
