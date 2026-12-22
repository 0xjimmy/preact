import { cn } from "../../lib/utils";

export type ThemeSwatch = {
  label: string;
  color: string;
};

export function ThemeSwatches({ swatches, className }: { swatches: readonly ThemeSwatch[]; className?: string }) {
  return (
    <ul data-slot="theme-swatches" aria-label="Theme colors" class={cn("grid grid-cols-[repeat(auto-fit,minmax(min(100%,6rem),1fr))] gap-3", className)}>
      {swatches.map(({ label, color }) => (
        <li key={label} class="grid min-w-0 gap-2 text-center">
          <span aria-hidden="true" class="aspect-square w-full rounded-lg border" style={{ backgroundColor: color }} />
          <code class="text-xs [overflow-wrap:anywhere]" title={label}>{label}</code>
        </li>
      ))}
    </ul>
  );
}
