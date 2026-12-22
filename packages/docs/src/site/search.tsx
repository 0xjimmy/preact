import { CommandGroup, CommandItem } from "@0xjimmy/preact/ui";
import { mainLinks, sections, type Link } from "./navigation";
import { aiLinks, componentLinks } from "./catalog";

const entries: [string, readonly Link[]][] = [
  ["Pages", [["Home", "/"], ...mainLinks]],
  ...mainLinks
    .filter(([, root]) => sections[root].length > 1)
    .map(([label, root]): [string, readonly Link[]] => [label === "Components" ? "UI guides" : label, sections[root].slice(1)]),
  ["Components", componentLinks],
  ["AI Elements", aiLinks.map(([title, href]) => ["AI " + title, href])],
];

export function SearchResults({ onSelect }: { onSelect: (href: string) => void }) {
  return (
    <>
      {entries.map(([group, items]) => (
        <CommandGroup key={group} heading={group}>
          {items.map(([label, href]) => (
            <CommandItem key={href} value={label} onSelect={() => onSelect(href)}>
              {label}
            </CommandItem>
          ))}
        </CommandGroup>
      ))}
    </>
  );
}
