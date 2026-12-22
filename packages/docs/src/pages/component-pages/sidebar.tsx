import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, SidebarMenuAction, SidebarMenuSub, SidebarMenuSkeleton, SidebarRail, Typography } from "@0xjimmy/preact-ui-components";
import { useSignal } from "@preact/signals";
import type { ComponentDoc } from "../../docs/registry";
import { CodeBlock, Kbd } from "@0xjimmy/preact-ui-components";
import { Preview, SectionHeading } from "../../site/page";
import { ComponentPageLayout } from "../component-page-layout";

export function SidebarExample({ dir = "ltr", initialOpen = true }: { dir?: "ltr" | "rtl"; initialOpen?: boolean }) {
  const current = useSignal("Overview");
  return <SidebarProvider class="min-h-64 w-full overflow-hidden rounded-xl border" defaultOpen={initialOpen} dir={dir}>
    <Sidebar class="max-w-[55%]">
      <SidebarHeader><strong>Workspace</strong></SidebarHeader>
      <SidebarContent aria-label="Workspace sections">
        <SidebarGroup aria-label="Projects">
          <SidebarGroupLabel>Projects</SidebarGroupLabel>
          <SidebarMenu>
            {["Overview", "Inbox", "Team"].map((name) => <SidebarMenuItem key={name}>
              <SidebarMenuButton aria-current={current.value === name ? "page" : undefined}
                onClick={() => { current.value = name; }}>
                {name}{name === "Inbox" && <SidebarMenuBadge>3</SidebarMenuBadge>}
              </SidebarMenuButton>
            </SidebarMenuItem>)}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter class="text-xs">Personal workspace</SidebarFooter>
    </Sidebar>
    <SidebarInset class="grid content-start gap-2 p-3">
      <SidebarTrigger />
      <Typography as="h3">{current.value}</Typography>
    </SidebarInset>
  </SidebarProvider>;
}

const code = `<SidebarProvider>
  <Sidebar>
    <SidebarHeader>Workspace</SidebarHeader>
    <SidebarContent aria-label="Workspace sections">…</SidebarContent>
  </Sidebar>
  <SidebarInset>
    <SidebarTrigger />
    <p>Page content</p>
  </SidebarInset>
</SidebarProvider>`;
export const sidebarDoc: ComponentDoc = {
  slug: "sidebar", title: "Sidebar", category: "Navigation", description: "Compose a collapsible navigation region next to page content.",
  exportName: "Sidebar", preview: () => <SidebarExample />, code,
};

const parts = [
  ["SidebarProvider", "sidebarprovider", "Keep the shared open state and wrap the sidebar and its inset.", "<SidebarProvider defaultOpen>…</SidebarProvider>"],
  ["Sidebar", "sidebar", "Render the navigation region as an aside.", '<Sidebar aria-label="Workspace">…</Sidebar>'],
  ["useSidebar", "usesidebar", "Read the open state or call setOpen from a control inside the provider.", "const { open, setOpen } = useSidebar();"],
  ["SidebarHeader", "sidebarheader", "Put the workspace name above the scrollable content.", "<SidebarHeader>Workspace</SidebarHeader>"],
  ["SidebarFooter", "sidebarfooter", "Put account or support links below the main navigation.", "<SidebarFooter>Support</SidebarFooter>"],
  ["SidebarContent", "sidebarcontent", "Give the navigation a name that identifies its links.", '<SidebarContent aria-label="Workspace sections">…</SidebarContent>'],
  ["SidebarGroup", "sidebargroup", "Group related entries and give the group a title.", "<SidebarGroup><SidebarGroupLabel>Projects</SidebarGroupLabel>…</SidebarGroup>"],
  ["SidebarMenu", "sidebarmenu", "Build menus as lists. Use a real link if an item changes pages.", "<SidebarMenu><SidebarMenuItem>…</SidebarMenuItem></SidebarMenu>"],
  ["SidebarMenuButton", "sidebarmenubutton", "Use a button to update the current view. Use asChild to style an anchor.", '<SidebarMenuButton asChild><a href="/docs">Docs</a></SidebarMenuButton>'],
  ["SidebarMenuAction", "sidebarmenuaction", "Use a separate action button after the main navigation control.", '<SidebarMenuAction aria-label="More actions">…</SidebarMenuAction>'],
  ["SidebarMenuSub", "sidebarmenusub", "Nest related links below a list entry.", "<SidebarMenuSub><SidebarMenuItem>Child</SidebarMenuItem></SidebarMenuSub>"],
  ["SidebarMenuBadge", "sidebarmenubadge", "Show a count at the end of a menu item.", "<SidebarMenuBadge>3</SidebarMenuBadge>"],
  ["SidebarMenuSkeleton", "sidebarmenuskeleton", "Show a region while the list loads. Announce loading with a separate status.", "<SidebarMenuSkeleton />"],
  ["SidebarTrigger", "sidebartrigger", "Toggle the region. The button reports its expanded state.", "<SidebarTrigger />"],
  ["SidebarRail", "sidebarrail", "Use an edge control that stays available after the sidebar closes.", "<SidebarRail />"],
] as const;

function SidebarPartsExample() {
  const actions = useSignal(false);
  return <SidebarProvider class="min-h-40 w-full max-w-lg rounded-md border">
    <Sidebar>
      <SidebarContent aria-label="Projects example">
        <SidebarMenu>
          <SidebarMenuItem>
            <div class="flex items-center gap-1">
              <SidebarMenuButton>Project</SidebarMenuButton>
              <SidebarMenuAction aria-pressed={actions.value} aria-label="Show project actions"
                onClick={() => { actions.value = !actions.peek(); }}>⋯</SidebarMenuAction>
            </div>
            {actions.value && <SidebarMenuSub><SidebarMenuItem class="text-sm">Archive project</SidebarMenuItem></SidebarMenuSub>}
          </SidebarMenuItem>
          <SidebarMenuItem><SidebarMenuSkeleton /></SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
    <SidebarRail />
    <SidebarInset class="p-3">Workspace content</SidebarInset>
  </SidebarProvider>;
}

export function SidebarComponentPage() {
  return (
    <ComponentPageLayout slug="sidebar" title="Sidebar" description={sidebarDoc.description}
      sections={["Installation", "Usage", "Composition", "Structure", ...parts.map(([title]) => title), "Controlled Sidebar", "Theming", "Styling", "RTL"]} previewCode={code} preview={<SidebarExample />}>
      <SectionHeading id="usage">Usage</SectionHeading>
      <CodeBlock code={code} />
      <SectionHeading id="composition">Composition</SectionHeading>
      <p>Group the header, navigation and footer in a sidebar. Put page content and the toggle in the inset.</p>
      <SectionHeading id="structure">Structure</SectionHeading>
      <Preview code={code}><SidebarPartsExample /></Preview>
      {parts.map(([title, id, note, example]) => <section key={id}>
        <SectionHeading id={id}>{title}</SectionHeading>
        <p class="py-3">{note}</p>
        <CodeBlock code={example} />
      </section>)}
      <SectionHeading id="controlled-sidebar">Controlled Sidebar</SectionHeading>
      <p>Pass an open signal or use the change callback. Use <code>defaultOpen</code> for an uncontrolled initial state.</p>
      <SectionHeading id="theming">Theming</SectionHeading>
      <p>Use semantic sidebar tokens to change navigation colors without changing the content area.</p>
      <SectionHeading id="styling">Styling</SectionHeading>
      <p>Use logical CSS properties to set width, spacing and borders. Press <Kbd>Tab</Kbd> to verify focus reaches the controls.</p>
      <SectionHeading id="rtl">RTL</SectionHeading>
      <Preview code={'<SidebarProvider dir="rtl">…</SidebarProvider>'}><SidebarExample dir="rtl" /></Preview>
    </ComponentPageLayout>
  );
}
