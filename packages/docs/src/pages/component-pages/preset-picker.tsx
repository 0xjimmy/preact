import { useSignal } from "@preact/signals";
import { PresetPicker } from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { SectionHeading } from "../../site/page";
import { ComponentPageLayout } from "../component-page-layout";

const options = [
  { label: "Compact", value: "compact" },
  { label: "Regular", value: "regular" },
  { label: "Spacious", value: "spacious" },
] as const;

const code = `import { useSignal } from "@preact/signals";
import { PresetPicker } from "@/components/ui/preset-picker";

const options = [
  { label: "Compact", value: "compact" },
  { label: "Regular", value: "regular" },
  { label: "Spacious", value: "spacious" },
] as const;

const value = useSignal<(typeof options)[number]["value"]>("regular");
const locked = useSignal(false);

<PresetPicker label="Spacing" options={options} value={value.value}
  onValueChange={(next) => { value.value = next; }}
  locked={locked.value}
  onToggleLock={() => { locked.value = !locked.peek(); }} />`;

function PresetPickerExample() {
  const value = useSignal<(typeof options)[number]["value"]>("regular");
  const preview = useSignal<(typeof options)[number]["value"] | undefined>(undefined);
  const locked = useSignal(false);
  return <div class="grid w-full max-w-56 gap-4">
    <PresetPicker label="Spacing" options={options} value={value.value}
      onValueChange={(next) => { value.value = next; }} onPreview={(next) => { preview.value = next; }}
      locked={locked.value} onToggleLock={() => { locked.value = !locked.peek(); }} />
    <p class="text-sm text-muted-foreground">Applied: {value.value}. Preview: {preview.value ?? value.value}.</p>
  </div>;
}

export const presetPickerDoc: ComponentDoc = {
  slug: "preset-picker", title: "Preset Picker", category: "Forms",
  description: "Choose a preset with an optional lock and temporary preview.",
  exportName: "PresetPicker", preview: PresetPickerExample, code,
};

export function PresetPickerPage() {
  return <ComponentPageLayout slug="preset-picker" title="Preset Picker" description={presetPickerDoc.description}
    preview={<PresetPickerExample />} previewCode={code} sections={["Installation", "Usage"]}>
    <SectionHeading id="usage">Usage</SectionHeading>
    <p>Use the selected value to apply a setting. Use the optional preview callback to show a value without changing the selection. A lock describes the setting to the parent, which controls how to use locked values.</p>
  </ComponentPageLayout>;
}
