import { useSignal } from "@preact/signals";
import { BookOpen, CircleHelp, Folder, Settings } from "lucide-preact";
import { Button } from "../ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "../ui/sidebar";
import { Typography } from "../ui/typography";

export const primarySidebarVariants = [
  ["sidebar-01", "A simple sidebar with navigation grouped by section."],
  ["sidebar-02", "A sidebar with collapsible sections."],
  ["sidebar-03", "A sidebar with submenus."],
  ["sidebar-04", "A floating sidebar with submenus."],
  ["sidebar-05", "A sidebar with collapsible submenus."],
  ["sidebar-06", "A sidebar with submenus as dropdowns."],
  ["sidebar-07", "A sidebar that collapses to icons."],
  ["sidebar-08", "An inset sidebar with secondary navigation."],
] as const;
type Variant = typeof primarySidebarVariants[number][0];

const sections = [
  { title: "Workspace", items: [{ label: "Overview", Icon: BookOpen }, { label: "Projects", Icon: Folder }] },
  { title: "Account", items: [{ label: "Settings", Icon: Settings }, { label: "Help", Icon: CircleHelp }] },
] as const;
const projects = ["Active", "Archived"] as const;

export function PrimarySidebarBlock({ variant = "sidebar-01" }: { variant?: Variant }) {
  const current = useSignal("Overview");
  const compact = useSignal(false);
  const mini = variant === "sidebar-07" && compact.value;
  const submenus = ["sidebar-03", "sidebar-04", "sidebar-05", "sidebar-06"].includes(variant);
  function choose(name: string) { current.value = name; }
  function links() {
    return (
      <ul class="grid gap-1 border-s ps-2">
        {projects.map((name) => <li key={name}><SidebarMenuButton onClick={() => choose(name)}>{name}</SidebarMenuButton></li>)}
      </ul>
    );
  }
  function menu(items: typeof sections[number]["items"]) {
    return <SidebarMenu>{items.map(({ label, Icon }) => (
      <SidebarMenuItem key={label}>
        {label === "Projects" && submenus && variant === "sidebar-06" ? (
          <DropdownMenu>
            <DropdownMenuTrigger class="w-full"><Icon />{label}</DropdownMenuTrigger>
            <DropdownMenuContent>
              {projects.map((name) => <DropdownMenuItem key={name} onSelect={() => choose(name)}>{name}</DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : label === "Projects" && submenus && variant === "sidebar-05" ? (
          <details class="px-2 py-1 text-sm"><summary class="cursor-pointer">{label}</summary>{links()}</details>
        ) : (
          <>
            <SidebarMenuButton title={label} aria-label={mini ? label : undefined} aria-current={current.value === label ? "page" : undefined}
              onClick={() => choose(label)}><Icon />{!mini && label}</SidebarMenuButton>
            {label === "Projects" && submenus && links()}
          </>
        )}
      </SidebarMenuItem>
    ))}</SidebarMenu>;
  }
  return (
    <SidebarProvider class={variant === "sidebar-04" ? "min-h-64 rounded-lg bg-muted/40 p-2" : "min-h-64 rounded-lg border"}>
      <Sidebar class={mini ? "w-12 sm:w-12" : variant === "sidebar-04" ? "rounded-lg border shadow-sm" : undefined}>
        <SidebarHeader>{mini ? <BookOpen aria-label="Workspace" /> : <strong>Workspace</strong>}</SidebarHeader>
        <SidebarContent class={variant === "sidebar-06" ? "overflow-visible" : undefined} aria-label="Workspace">
          {sections.map(({ title, items }) => <SidebarGroup key={title}>
            {variant === "sidebar-02" ? <details open>
              <summary class="cursor-pointer px-2 text-xs text-muted-foreground">{title}</summary>
              {menu(items)}
            </details> : <>{!mini && <SidebarGroupLabel>{title}</SidebarGroupLabel>}{menu(items)}</>}
          </SidebarGroup>)}
        </SidebarContent>
        {variant === "sidebar-08" && <SidebarFooter class="text-xs">Help and support</SidebarFooter>}
      </Sidebar>
      <SidebarInset class={variant === "sidebar-08" ? "m-2 grid content-start gap-4 rounded-lg border p-4" : "grid content-start gap-4 p-4"}>
        {variant === "sidebar-07" ? <Button type="button" variant="ghost" size="sm" class="justify-self-start"
          aria-pressed={mini} onClick={() => { compact.value = !compact.peek(); }}>{mini ? "Expand" : "Icons only"}</Button> : <SidebarTrigger />}
        <Typography as="h3">{current.value}</Typography>
        <Typography variant="muted">Select a section in the sidebar.</Typography>
      </SidebarInset>
    </SidebarProvider>
  );
}
