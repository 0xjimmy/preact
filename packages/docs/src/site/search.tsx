import { CommandGroup, CommandItem } from "@0xjimmy/preact-ui-components";
import { DOCS } from "../docs/registry";
import { AI_DOCS } from "../pages/ai";

import { guides, navigation } from "./navigation";

const pages = [
  ...guides, ...navigation.slice(3),
  ["Scroll Fade", "/docs/utils/scroll-fade"], ["Shimmer", "/docs/utils/shimmer"],
] as const;
const entries = [
  { group: "Pages", items: pages },
  { group: "Components", items: DOCS.map(({ slug, title }) => [title, `/docs/components/${slug}`] as const) },
  { group: "AI Elements", items: AI_DOCS.map(({ slug, title }) => [`AI ${title}`, `/docs/ai-elements/${slug}`] as const) },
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
