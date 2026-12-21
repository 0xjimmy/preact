import { CommandGroup, CommandItem } from "@preact-shad/ui";
import { DOCS } from "../docs/registry";
import { AI_DOCS } from "../pages/ai";

const pages = [
  ["Introduction", "/docs"], ["Installation", "/docs/installation"], ["Theming", "/docs/theming"],
  ["Dark mode", "/docs/dark-mode"], ["Types", "/docs/types"], ["Commands", "/docs/cli"],
  ["Registry", "/docs/registry"], ["Create", "/create"],
  ["Typeset", "/typeset"], ["Blocks", "/blocks"], ["Scroll Fade", "/docs/utils/scroll-fade"], ["Shimmer", "/docs/utils/shimmer"],
] as const;
const entries = [
  { group: "Pages", items: pages },
  { group: "Components", items: DOCS.map(({ slug, title }) => [title, `/docs/components/base/${slug}`] as const) },
  { group: "AI Elements", items: AI_DOCS.map(({ slug, title }) => [`AI ${title}`, `/docs/ai-elements/base/${slug}`] as const) },
];

export function SearchResults({ onSelect }: { onSelect: (href: string) => void }) {
  return (
    <>
      {entries.map(({ group, items }) => items.length > 0 && (
        <CommandGroup key={group} heading={group}>
          {items.map(([label, href]) => (
            <CommandItem key={href} value={label} onSelect={() => onSelect(href)}>{label}</CommandItem>
          ))}
        </CommandGroup>
      ))}
    </>
  );
}
