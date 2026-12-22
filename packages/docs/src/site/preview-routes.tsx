import type { ComponentChildren } from "preact";
import { cn, defaultTheme, Toaster } from "@0xjimmy/preact-ui-components";
import { parsePreset, presetAttributes, presetTokens, type Preset } from "@0xjimmy/preact-ui-components/preset";
import type { ComponentDoc } from "../docs/registry";
import { useQuery } from "./location";

export const initialPreset: Preset = {
  style: "rhea",
  baseColor: defaultTheme.baseColor,
  radius: defaultTheme.radius,
  theme: "neutral",
  chartColor: "neutral",
  heading: "default",
  body: "default",
  menu: "solid",
  menuAccent: "subtle",
};

export function PresetFrame({ preset, children }: { preset: Preset; children: ComponentChildren }) {
  return (
    <div
      {...presetAttributes(preset)}
      class={cn(
        "@container relative size-full overflow-auto bg-background text-foreground [scrollbar-width:none] [&_[data-slot=card-title]]:font-[var(--preset-heading-font)]",
        preset.style === "rhea" && "[&_[data-slot=card]]:rounded-[calc(var(--radius)*2.4)]!",
      )}
      style={{ ...presetTokens(preset), fontFamily: "var(--preset-body-font)" }}
    >
      {children}
    </div>
  );
}

function Example({ children }: { children: ComponentChildren }) {
  const { query } = useQuery();
  return (
    <main aria-label="Theme preview" class="h-dvh min-w-0">
      <PresetFrame preset={parsePreset(query["preset"] ?? "") ?? initialPreset}>
        <div class="grid min-h-full place-items-center p-6">{children}</div>
        <Toaster />
      </PresetFrame>
    </main>
  );
}

export function previewPages(examples: readonly ComponentDoc[]) {
  return examples.map(({ slug, title, preview: Preview }) => ({
    path: "/preview/base/" + slug + "-example",
    title: title + " preview",
    render: () => (
      <Example>
        <Preview />
      </Example>
    ),
  }));
}
