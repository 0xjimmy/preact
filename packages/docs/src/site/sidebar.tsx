import { aiLinks, componentLinks } from "./catalog";
import { Separator, SidebarContent, SidebarGroup, SidebarGroupLabel } from "@0xjimmy/preact/ui";
import { usePath } from "./location";
import { mainLinks, sectionFor, sections, type Link } from "./navigation";

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePath();
  const section = sectionFor(path);
  const groups: [string, readonly Link[]][] = [];
  if (onNavigate) groups.push(["Sections", [["Home", "/"], ...mainLinks]]);
  if (section) {
    const label = mainLinks.find(([, root]) => root === section)![0];
    const links = sections[section];
    if (!onNavigate || links.length > 1) groups.push([section === "/components" ? "UI guides" : label, onNavigate ? links.slice(1) : links]);
    if (section === "/components") groups.push(["Components", componentLinks], ["AI Elements", aiLinks]);
  }
  return (
    <SidebarContent aria-label="Documentation" class={onNavigate ? "gap-5" : "ms-2 w-56 gap-6 overflow-visible p-0 ps-2.5 pb-10"}>
      {groups.map(([title, links], index) => (
        <SidebarGroup key={title} aria-label={title} class={!onNavigate && index === 0 ? "px-2 pt-12" : "px-2"}>
          <SidebarGroupLabel class="h-7 text-[0.8rem]">{title}</SidebarGroupLabel>
          {links.map(([label, href]) => (
            <a key={href} class="site-nav-link" href={href} onClick={onNavigate} aria-current={path === href ? "page" : onNavigate && href === section ? "location" : undefined}>
              {label}
            </a>
          ))}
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
      <div
        class="relative h-full w-full overflow-x-hidden overflow-y-auto overscroll-contain scroll-fade scrollbar-none"
        ref={(list) => {
          // Keep the selected component visible without scrolling the document or moving focus.
          const active = list?.querySelector<HTMLElement>('[aria-current="page"]');
          if (list && active && active.offsetTop + active.offsetHeight > list.clientHeight) list.scrollTop = active.offsetTop - list.clientHeight / 2;
        }}
      >
        <SidebarNav />
      </div>
    </aside>
  );
}
