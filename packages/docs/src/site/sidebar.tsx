import { ai, components } from "../../.generated/navigation.json";
import { Separator, SidebarContent, SidebarGroup, SidebarGroupLabel } from "@0xjimmy/preact-ui-components";
import { usePath } from "./location";
import { framework, guides, navigation } from "./navigation";

type Link = readonly [label: string, href: string];
const mobile = navigation.filter(([title]) => title !== "Docs" && title !== "Components");
const groups: readonly [string, readonly Link[]][] = [
  ["Sections", guides],
  ["Framework", framework],
  ["Components", components.map(({ title, slug }) => [title, "/docs/components/" + slug])],
  ["AI Elements", ai.map(({ title, slug }) => [title, "/docs/ai-elements/" + slug])],
];

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePath();
  function link([label, href]: Link) {
    return (
      <a key={href} class="site-nav-link" href={href} onClick={onNavigate} aria-current={path === href ? "page" : undefined}>
        {label}
      </a>
    );
  }
  return (
    <SidebarContent aria-label="Documentation" class={onNavigate ? "gap-5" : "ms-2 w-56 gap-6 overflow-visible p-0 ps-2.5 pb-10"}>
      {groups.map(([title, links], index) => (
        <SidebarGroup key={title} aria-label={title} class={!onNavigate && index === 0 ? "px-2 pt-12" : "px-2"}>
          <SidebarGroupLabel class="h-7 text-[0.8rem]">{title}</SidebarGroupLabel>
          {onNavigate && index === 0 && mobile.map(link)}
          {links.map(link)}
        </SidebarGroup>
      ))}
    </SidebarContent>
  );
}

export function Sidebar() {
  return (
    <aside data-slot="site-docs-sidebar" class="sticky top-[calc(4rem+0.6rem)] hidden h-[calc(100svh-10rem)] w-56 shrink-0 overflow-hidden lg:block xl:w-72">
      <Separator
        orientation="vertical"
        class="pointer-events-none absolute end-0 top-12 h-full w-px bg-transparent bg-[linear-gradient(to_bottom,transparent_0%,var(--border)_10%,var(--border)_90%,transparent_100%)]"
      />
      <div class="h-full w-full overflow-x-hidden overflow-y-auto overscroll-contain scroll-fade scrollbar-none">
        <SidebarNav />
      </div>
    </aside>
  );
}
