import { ai as AI_DOCS, components as DOCS } from "../../.generated/navigation.json";
import { Separator, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@0xjimmy/preact-ui-components";
import { usePath } from "./location";
import type { ComponentChildren } from "preact";

import { framework, guides, navigation } from "./navigation";

const COMPONENTS = DOCS.map(({ slug, title }): readonly [string, string] => [slug, title]).sort((a, b) => a[1].localeCompare(b[1]));
const AI_ELEMENTS = AI_DOCS.map(({ slug, title }): readonly [string, string] => [slug, title]);

function Link({ href, children, onNavigate }: { href: string; children: ComponentChildren; onNavigate?: (() => void) | undefined }) {
  const path = usePath();
  const active = path === href;
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild class="h-[30px] w-fit border border-transparent px-2 text-[0.8rem] font-medium aria-[current=page]:border-accent aria-[current=page]:bg-accent">
        <a href={href} data-prefetch="intent" onClick={onNavigate} aria-current={active ? "page" : undefined}>
          {children}
        </a>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function NavGroup({ title, items, path, onNavigate }: { title: string; items: readonly (readonly [string, string])[]; path: string; onNavigate?: (() => void) | undefined }) {
  return (
    <SidebarGroup aria-label={title} class="px-2">
      <SidebarGroupLabel class="h-7 text-[0.8rem]">{title}</SidebarGroupLabel>
      <SidebarMenu>
        {items.map(([slug, label]) => (
          <Link key={slug} href={`${path}/${slug}`} onNavigate={onNavigate}>
            {label}
          </Link>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <SidebarContent aria-label="Documentation" class={onNavigate === undefined ? "ms-2 w-56 gap-6 overflow-visible p-0 ps-2.5 pb-10" : "gap-5"}>
      <SidebarGroup aria-label="Sections" class={onNavigate === undefined ? "px-2 pt-12" : "px-2"}>
        <SidebarGroupLabel class="h-7 text-[0.8rem]">Sections</SidebarGroupLabel>
        <SidebarMenu>
          {onNavigate !== undefined &&
            navigation
              .filter(([title]) => title !== "Docs" && title !== "Components")
              .map(([label, href]) => (
                <Link key={href} href={href} onNavigate={onNavigate}>
                  {label}
                </Link>
              ))}
          {guides.map(([label, href]) => (
            <Link key={href} href={href} onNavigate={onNavigate}>
              {label}
            </Link>
          ))}
        </SidebarMenu>
      </SidebarGroup>
      <SidebarGroup aria-label="Framework" class="px-2">
        <SidebarGroupLabel class="h-7 text-[0.8rem]">Framework</SidebarGroupLabel>
        <SidebarMenu>
          {framework.map(([label, href]) => (
            <Link key={href} href={href} onNavigate={onNavigate}>
              {label}
            </Link>
          ))}
        </SidebarMenu>
      </SidebarGroup>
      <NavGroup title="Components" items={COMPONENTS} path="/docs/components" onNavigate={onNavigate} />
      <NavGroup title="AI Elements" items={AI_ELEMENTS} path="/docs/ai-elements" onNavigate={onNavigate} />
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
