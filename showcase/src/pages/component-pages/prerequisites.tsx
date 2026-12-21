import { useSignal } from "@preact/signals";
import { Bookmark, Bold, CodeBlock, Italic, Toggle } from "@preact-shad/ui";
import { ApiSection, ComponentPageLayout, type ComponentPageLayoutProps } from "../component-page-layout";
import { Preview, SectionHeading } from "../../site/page";

const TOGGLE_SECTIONS = ["Installation", "Usage", "Outline", "With Text", "Size", "Disabled", "RTL", "API Reference", "Toggle"] as const;

function ToggleExample() {
  const pressed = useSignal(false);
  return <Toggle pressed={pressed} aria-label="Toggle bookmark"><Bookmark />{pressed.value ? "Bookmarked" : "Bookmark"}</Toggle>;
}

export function ToggleComponentPage() {
  const code = `import { Toggle } from "@/components/ui/toggle";\nimport { Bookmark } from "lucide-preact";\n\nexport function ToggleDemo() {\n  return (\n    <Toggle aria-label="Toggle bookmark">\n      <Bookmark />\n    </Toggle>\n  );\n}`;
  const outlineCode = `import { Bold, Italic } from "lucide-preact";\nimport { Toggle } from "@/components/ui/toggle";\n\n<Toggle variant="outline" aria-label="Toggle italic"><Italic /></Toggle>\n<Toggle aria-label="Toggle bold"><Bold /></Toggle>`;
  const textCode = `import { Italic } from "lucide-preact";\nimport { Toggle } from "@/components/ui/toggle";\n\n<Toggle aria-label="Toggle italic"><Italic /> Italic</Toggle>`;
  const sizeCode = `<Toggle size="sm" aria-label="Toggle small"><Bold /></Toggle>\n<Toggle aria-label="Toggle default"><Bold /></Toggle>\n<Toggle size="lg" aria-label="Toggle large"><Bold /></Toggle>`;
  const disabledCode = `<Toggle disabled aria-label="Toggle disabled"><Bold /></Toggle>\n<Toggle disabled variant="outline" aria-label="Toggle disabled outline"><Bold /></Toggle>`;
  const rtlCode = `<div dir="rtl" class="flex items-center gap-2">\n  <Toggle aria-label="تبديل إشارة مرجعية"><Bookmark /> حفظ</Toggle>\n  <Toggle variant="outline" aria-label="تبديل الخط العريض"><Bold /> عريض</Toggle>\n</div>`;
  const sections: ComponentPageLayoutProps["sections"] = TOGGLE_SECTIONS;
  return (
    <ComponentPageLayout slug="toggle" title="Toggle" description="A two-state button that can be either on or off." sections={sections} previewCode={code} preview={<ToggleExample />}>
      <SectionHeading id="usage">Usage</SectionHeading>
      <div class="flex flex-col gap-3 pt-3"><CodeBlockImport /><CodeBlockUsage /></div>

      <SectionHeading id="outline">Outline</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Use the outline variant to show a border around the toggle.</p>
      <Preview code={outlineCode} minHeight="min-h-40" className="mt-4 mb-12">
        <div class="flex items-center gap-2"><Toggle variant="outline" aria-label="Toggle italic"><Italic /></Toggle><Toggle aria-label="Toggle bold"><Bold /></Toggle></div>
      </Preview>

      <SectionHeading id="with-text">With Text</SectionHeading>
      <Preview code={textCode} minHeight="min-h-40" className="mt-4 mb-12"><Toggle aria-label="Toggle italic"><Italic /> Italic</Toggle></Preview>

      <SectionHeading id="size">Size</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Use the size prop to change the size of the toggle.</p>
      <Preview code={sizeCode} minHeight="min-h-40" className="mt-4 mb-12"><div class="flex items-center gap-2"><Toggle size="sm" aria-label="Toggle small"><Bold /></Toggle><Toggle aria-label="Toggle default"><Bold /></Toggle><Toggle size="lg" aria-label="Toggle large"><Bold /></Toggle></div></Preview>

      <SectionHeading id="disabled">Disabled</SectionHeading>
      <Preview code={disabledCode} minHeight="min-h-40" className="mt-4 mb-12"><div class="flex items-center gap-2"><Toggle disabled aria-label="Toggle disabled"><Bold /></Toggle><Toggle disabled variant="outline" aria-label="Toggle disabled outline"><Bold /></Toggle></div></Preview>

      <SectionHeading id="rtl">RTL</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Toggle labels and icons follow the text direction of their parent element.</p>
      <Preview code={rtlCode} minHeight="min-h-40" className="mt-4 mb-12"><div dir="rtl" class="flex items-center gap-2"><Toggle aria-label="تبديل إشارة مرجعية"><Bookmark /> حفظ</Toggle><Toggle variant="outline" aria-label="تبديل الخط العريض"><Bold /> عريض</Toggle></div></Preview>

      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <ApiSection id="toggle" title="Toggle" description="The Toggle component is a two-state button that can be either on or off." rows={[["variant", '"default" | "outline"', '"default"'], ["size", '"default" | "sm" | "lg"', '"default"'], ["pressed", "boolean | Signal<boolean>", "false"], ["defaultPressed", "boolean", "false"], ["onPressedChange", "(pressed: boolean) => void", "-"]]} />
    </ComponentPageLayout>
  );
}

function CodeBlockImport() {
  return <CodeBlock code={'import { Toggle } from "@/components/ui/toggle";'} />;
}

function CodeBlockUsage() {
  return <CodeBlock code="<Toggle>Toggle</Toggle>" />;
}
