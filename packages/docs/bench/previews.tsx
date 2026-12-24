import { chartPreviews } from "./charts";
import { ResourcePicker } from "../src/pages/component-pages/combobox-drawer";
import { Preview, Toaster } from "@0xjimmy/preact-ui-components";
import type { ComponentChildren } from "preact";
import { DOCS, getDoc } from "../src/docs/registry";
import { AI_DOCS } from "../src/pages/ai";
import { blockIds, BlockExample } from "../src/pages/blocks";
import { ScrollDemo } from "../src/pages/utility-pages/utility-pages";
import { MarkerShimmerPreview } from "../src/pages/utility-pages/shimmer-preview";
import { ThemeToggle } from "../src/site/header";

const ControlsDemo = getDoc("docs-controls")!.preview;
const ToastDemo = getDoc("toast")!.preview;
const toastPreview = () => (
  <>
    <ToastDemo />
    <Toaster />
  </>
);

export const previews = new Map<string, () => ComponentChildren>([
  ...chartPreviews,
  ...DOCS.map((doc) => [doc.slug, doc.preview] as const),
  ...AI_DOCS.map((doc) => ["ai-" + doc.slug, doc.preview] as const),
  ...blockIds.map((id) => [id, () => <BlockExample id={id} />] as const),
  ["combobox", () => <ResourcePicker />],
  ["scroll-fade", () => <ScrollDemo fade="scroll-fade" layout="vertical" />],
  ["shimmer", () => <MarkerShimmerPreview />],
  [
    "docs-controls",
    () => (
      <Preview code="<Button>Example</Button>">
        <ControlsDemo />
      </Preview>
    ),
  ],
  ["theme", () => <ThemeToggle />],
  ["styles", getDoc("theme-swatches")!.preview],
  ["toast", toastPreview],
  ["sonner", toastPreview],
]);
