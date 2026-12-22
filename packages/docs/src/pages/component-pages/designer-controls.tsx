import { useSignal } from "@preact/signals";
import { DevicePairingCard, NativeSelect, PresetControl } from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { SectionHeading } from "../../site/page";
import { ComponentPageLayout } from "../component-page-layout";
import { pairingMatrix } from "../home-preview";

const pairingCode = `import { DevicePairingCard } from "@/components/ui/device-pairing";

<DevicePairingCard rows={pairingMatrix} codeLabel="Example pairing code"
  title="Scan to connect your mobile device"
  description="Use the code from your application." />`;

function PairingExample() {
  return <DevicePairingCard rows={pairingMatrix} codeLabel="Example pairing code"
    title="Scan to connect your mobile device" description="The preview uses a static matrix. It does not pair devices." />;
}

const presetCode = `<PresetControl controlId="palette" label="Palette" locked={locked.value} onToggleLock={toggleLock}>
  <NativeSelect id="palette">
    <option>Neutral</option>
    <option>Stone</option>
  </NativeSelect>
</PresetControl>`;

function PresetExample() {
  const locked = useSignal(false);
  return <div class="w-full max-w-48">
    <PresetControl controlId="designer-palette" label="Palette" locked={locked.value}
      onToggleLock={() => { locked.value = !locked.peek(); }}>
      <NativeSelect id="designer-palette" class="h-12 pt-4 pe-12">
        <option>Neutral</option><option>Stone</option><option>Mauve</option>
      </NativeSelect>
    </PresetControl>
    <p role="status" class="mt-2 text-xs text-muted-foreground">{locked.value ? "Palette locked." : "Palette unlocked."}</p>
  </div>;
}

export const designerControlsDocs: readonly ComponentDoc[] = [
  { slug: "device-pairing", title: "Device Pairing", category: "Display", description: "Render a supplied code in a card with pairing instructions.",
    exportName: "DevicePairingCard", preview: PairingExample, code: pairingCode },
  { slug: "preset-control", title: "Preset Control", category: "Forms", description: "Label a setting and let the user lock it.",
    exportName: "PresetControl", preview: PresetExample, code: presetCode },
];
function PairingPage() {
  return <ComponentPageLayout slug="device-pairing" title="Device Pairing" description="Render a supplied code in a card with pairing instructions."
    preview={<PairingExample />} previewCode={pairingCode} sections={["Installation", "Usage"]}>
    <SectionHeading id="usage">Usage</SectionHeading>
    <p>Pass the matrix as rows of zeros and ones. Use a meaningful label for the code. Generate pairing data in your own application.</p>
  </ComponentPageLayout>;
}
function PresetPage() {
  return <ComponentPageLayout slug="preset-control" title="Preset Control" description="Label a setting and let the user lock it."
    preview={<PresetExample />} previewCode={presetCode} sections={["Installation", "Usage"]}>
    <SectionHeading id="usage">Usage</SectionHeading>
    <p>Set the control ID and label. Keep the lock state in the parent. The control does not change the selected setting when the user locks it.</p>
  </ComponentPageLayout>;
}

export const designerControlsPages = { "device-pairing": PairingPage, "preset-control": PresetPage };
