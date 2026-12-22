import { useSignal } from "@preact/signals";
import { BookOpen, ChevronRight, GalleryVerticalEnd, PanelLeft, Settings, Terminal, Map, PieChart, Frame, Bot } from "lucide-preact";
import { Button } from "../ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "../ui/sidebar";
import { Skeleton } from "../ui/skeleton";
import { cn } from "../../lib/utils";
import { Separator } from "../ui/separator";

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
  { title: "Platform", items: [{ label: "Playground", Icon: Terminal }, { label: "Models", Icon: Bot }, { label: "Documentation", Icon: BookOpen }, { label: "Settings", Icon: Settings }] },
  { title: "Projects", items: [{ label: "Design Engineering", Icon: Frame }, { label: "Sales & Marketing", Icon: PieChart }, { label: "Travel", Icon: Map }] },
] as const;
const documents = [
  { title: "Getting Started", pages: ["Installation", "Project Structure"] },
  { title: "Build Your Application", pages: ["Routing", "Data Fetching", "Rendering", "Caching", "Styling", "Optimizing", "Configuring", "Testing", "Authentication", "Deploying", "Upgrading", "Examples"] },
  { title: "API Reference", pages: ["Components", "File Conventions", "Functions"] },
];
const projects = ["History", "Starred", "Settings"] as const;

export function PrimarySidebarBlock({ variant = "sidebar-01" }: { variant?: Variant }) {
  const current = useSignal("Data Fetching");
  const compact = useSignal(false);
  const mini = variant === "sidebar-07" && compact.value;
  const docs = variant === "sidebar-03";
  function choose(name: string) { current.value = name; }
  function links() {
    return (
      <ul class="ms-4 grid gap-1 border-s ps-2">
        {projects.map((name) => <li key={name}><SidebarMenuButton onClick={() => choose(name)}>{name}</SidebarMenuButton></li>)}
      </ul>
    );
  }
  function menu(items: typeof sections[number]["items"]) {
    return <SidebarMenu>{items.map(({ label, Icon }) => (
      <SidebarMenuItem key={label}>
        {label === "Playground" && variant === "sidebar-06" ? (
          <DropdownMenu>
            <DropdownMenuTrigger class="w-full"><Icon />{label}</DropdownMenuTrigger>
            <DropdownMenuContent>
              {projects.map((name) => <DropdownMenuItem key={name} onSelect={() => choose(name)}>{name}</DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : label === "Playground" && (variant === "sidebar-07" || variant === "sidebar-05") && !mini ? (
          <details open data-collapsible="" class="text-sm"><summary class="flex cursor-pointer items-center gap-2 px-2 py-2"><Icon class="size-4" />{label}</summary>{links()}</details>
        ) : (
          <>
            <SidebarMenuButton title={label} class={mini ? "justify-center px-0" : "h-auto min-h-8 whitespace-normal text-start"} aria-label={mini ? label : undefined} aria-current={current.value === label ? "page" : undefined}
              onClick={() => choose(label)}><Icon />{!mini && label}</SidebarMenuButton>
            {label === "Playground" && variant === "sidebar-04" && links()}
          </>
        )}
      </SidebarMenuItem>
    ))}</SidebarMenu>;
  }
  return (
    <SidebarProvider class={variant === "sidebar-04" || variant === "sidebar-08" ? "h-dvh gap-2 bg-muted/40 p-2" : "h-dvh"}>
      <Sidebar class={cn("overflow-clip", mini ? "w-12 sm:w-12" : "w-40 sm:w-64", variant === "sidebar-04" && "rounded-lg border shadow-sm")}>
        <SidebarHeader class="flex h-16 shrink-0 items-center gap-2 px-2">
          <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><GalleryVerticalEnd class="size-4" /></span>
          {!mini && <div class="grid min-w-0 text-sm"><strong class="truncate font-medium">{docs ? "Documentation" : "Acme Inc"}</strong><span class="text-xs">{docs ? "v1.0.0" : "Enterprise"}</span></div>}
        </SidebarHeader>
        <SidebarContent class="flex-1 gap-5 overflow-x-hidden" aria-label="Workspace">
          {docs ? documents.map(({ title, pages }) => <SidebarGroup key={title}>
            <SidebarGroupLabel class="text-sm text-foreground">{title}</SidebarGroupLabel>
            <SidebarMenu class="ms-4 border-s ps-2">{pages.map(page => <SidebarMenuItem key={page}>
              <SidebarMenuButton class="h-auto whitespace-normal text-start" aria-current={current.value === page ? "page" : undefined} onClick={() => choose(page)}>{page}</SidebarMenuButton>
            </SidebarMenuItem>)}</SidebarMenu>
          </SidebarGroup>) : sections.map(({ title, items }) => <SidebarGroup key={title}>
            {variant === "sidebar-02" ? <details open data-collapsible="">
              <summary class="cursor-pointer px-2 py-1 text-xs text-muted-foreground">{title}</summary>
              {menu(items)}
            </details> : <>{!mini && <SidebarGroupLabel>{title}</SidebarGroupLabel>}{menu(items)}</>}
          </SidebarGroup>)}
        </SidebarContent>
        {!docs && !mini && <SidebarFooter class="grid gap-0.5 text-sm"><strong class="font-medium">Alex Morgan</strong><span class="truncate text-xs text-muted-foreground">alex@example.com</span></SidebarFooter>}
      </Sidebar>
      <SidebarInset class={cn("flex flex-col overflow-auto", variant === "sidebar-08" && "rounded-xl border shadow-sm")}>
        <header class="flex h-16 shrink-0 items-center gap-3 border-b px-3 text-sm">
          {variant === "sidebar-07" ? <Button type="button" variant="ghost" size="icon-sm" aria-label="Toggle compact sidebar"
            aria-pressed={mini} onClick={() => { compact.value = !compact.peek(); }}><PanelLeft /></Button> : <SidebarTrigger size="icon-sm"><PanelLeft /></SidebarTrigger>}
          <Separator orientation="vertical" class="h-4!" />
          <span class="hidden truncate text-muted-foreground md:block">Build Your Application</span>
          <ChevronRight class="hidden size-4 text-muted-foreground md:block" />
          <span class="truncate">{current.value}</span>
        </header>
        <div class="flex flex-1 flex-col gap-4 p-4" aria-hidden="true">
          <div class="grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map(i => <Skeleton key={i} class="aspect-video animate-none rounded-xl bg-muted/60" />)}
          </div>
          <Skeleton class="min-h-52 flex-1 animate-none rounded-xl bg-muted/60" />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
