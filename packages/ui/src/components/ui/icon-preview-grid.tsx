import type { ComponentChildren } from "preact";
import { cn } from "../../lib/utils";

export type IconPreview = { name: string; icon: ComponentChildren };

export function IconPreviewGrid({ icons, className }: { icons: readonly IconPreview[]; className?: string }) {
  return (
    <ul data-slot="icon-preview-grid" aria-label="Icon samples" class={cn("grid grid-cols-8 place-items-center gap-y-3.5", className)}>
      {icons.map(({ name, icon }) => (
        <li key={name} class="relative grid size-[34px] max-w-full place-items-center rounded-lg border [&_svg]:size-4" title={name}>
          <span class="sr-only">{name}</span>
          {icon}
        </li>
      ))}
    </ul>
  );
}
