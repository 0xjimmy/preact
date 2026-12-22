import { useSignal } from "@preact/signals";
import { Card, CardContent, CodeBlock, DirectionProvider, NativeSelect, useDirection, type Direction } from "@0xjimmy/preact-ui-components";
import { ComponentPageLayout } from "../component-page-layout";
import { SectionHeading } from "../../site/page";
import type { ComponentDoc } from "../../docs/registry";

function DirectionLabel() {
  const direction = useDirection();
  return direction === "rtl" ? <p lang="ar">اتجاه القراءة من اليمين إلى اليسار.</p> : <p>Read from left to right.</p>;
}

function DirectionExample() {
  const direction = useSignal<Direction>("rtl");
  return (
    <div class="grid w-full max-w-sm gap-3">
      <label class="flex items-center justify-between gap-2 text-sm">
        Language
        <NativeSelect defaultValue="rtl" onChange={(event) => {
          direction.value = event.currentTarget.value === "rtl" ? "rtl" : "ltr";
        }}>
          <option value="rtl">Arabic</option>
          <option value="ltr">English</option>
        </NativeSelect>
      </label>
      <DirectionProvider direction={direction}>
        <Card class="text-start">
          <CardContent><DirectionLabel /></CardContent>
        </Card>
      </DirectionProvider>
    </div>
  );
}

export const directionDoc: ComponentDoc = {
  slug: "direction",
  title: "Direction",
  category: "Display",
  description: "Set the text direction for a region and its components.",
  exportName: "DirectionProvider",
  preview: DirectionExample,
  code: `import { DirectionProvider, useDirection } from "@/components/ui/direction";

function DirectionLabel() {
  return <p>Text direction: {useDirection()}</p>;
}

export function Example() {
  return (
    <DirectionProvider direction="rtl">
      <DirectionLabel />
    </DirectionProvider>
  );
}`,
};

export function DirectionComponentPage() {
  return (
    <ComponentPageLayout slug="direction" title="Direction" description={directionDoc.description}
      sections={["Installation", "Usage", "useDirection"]} previewCode={directionDoc.code ?? ""} preview={<DirectionExample />}>
      <SectionHeading id="usage">Usage</SectionHeading>
      <p class="py-3">Set <code>dir</code> on the document for the application default. Use DirectionProvider when one region has a different text direction.</p>
      <CodeBlock code={'<DirectionProvider direction="rtl" lang="ar">…</DirectionProvider>'} />
      <SectionHeading id="usedirection">useDirection</SectionHeading>
      <p class="py-3">Call <code>useDirection()</code> in a component inside the provider. It returns the current direction. Pass a read-only direction signal when the user can change the direction.</p>
    </ComponentPageLayout>
  );
}
