import { useSignal, type Signal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import { Archive, Bell, BookOpen, CalendarDays, Copy, Ellipsis, FileText, Folder, Inbox, Search, Send, Settings, Trash } from "lucide-preact";
import { FileTree, type FileTreeNode } from "../ai/file-tree";
import { Calendar, calendarDate } from "../ui/calendar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset,
  SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "../ui/sidebar";
import { Typography } from "../ui/typography";

export const secondarySidebarIds = [
  "sidebar-09", "sidebar-10", "sidebar-11", "sidebar-12", "sidebar-13", "sidebar-14", "sidebar-15", "sidebar-16",
] as const;
export type SecondarySidebarVariant = typeof secondarySidebarIds[number];

const frame = "min-h-64 w-full rounded-lg border";
const rightPanel = "w-32 border-e-0 border-s sm:w-48";

type Entry = { label: string; Icon?: typeof BookOpen; badge?: string };
const mailFolders: readonly Entry[] = [
  { label: "Inbox", Icon: Inbox }, { label: "Drafts", Icon: FileText }, { label: "Sent", Icon: Send },
  { label: "Archive", Icon: Archive }, { label: "Trash", Icon: Trash },
];
const inbox = [
  { subject: "Design review", person: "Oliver", detail: "The updated components are ready for a review." },
  { subject: "Project update", person: "Emily", detail: "The type and color presets are in the shared workspace." },
  { subject: "New questions", person: "Marcus", detail: "Please check the notes before the next meeting." },
] as const;
const workspace: readonly Entry[] = [
  { label: "Home", Icon: BookOpen }, { label: "Project notes", Icon: Folder }, { label: "Notifications", Icon: Bell },
];
const pageActions: readonly Entry[] = [
  { label: "Customize page", Icon: Settings }, { label: "Copy link", Icon: Copy },
  { label: "Duplicate", Icon: FileText }, { label: "Move to trash", Icon: Trash },
];
const settings: readonly Entry[] = [
  { label: "Notifications", Icon: Bell }, { label: "Navigation", Icon: BookOpen },
  { label: "Appearance", Icon: Settings }, { label: "Messages", Icon: Inbox },
];
const workspaceSections = [
  { title: "Playground", entries: [{ label: "History" }, { label: "Starred" }] },
  { title: "Models", entries: [{ label: "Genesis" }, { label: "Explorer" }] },
  { title: "Documentation", entries: [{ label: "Introduction" }, { label: "Get started" }, { label: "Changelog" }] },
  { title: "Settings", entries: [{ label: "General" }, { label: "Billing" }] },
] as const;
const guideSections = [
  { title: "Getting started", entries: [{ label: "Installation" }, { label: "Project structure" }] },
  { title: "Build your application", entries: [{ label: "Routing" }, { label: "Data fetching" }, { label: "Styling" }] },
  { title: "API reference", entries: [{ label: "Components" }, { label: "File conventions" }, { label: "CLI" }] },
] as const;
const tree: readonly FileTreeNode[] = [
  { type: "folder", name: "app", path: "app", children: [
    { type: "file", name: "page.tsx", path: "app/page.tsx" },
    { type: "file", name: "layout.tsx", path: "app/layout.tsx" },
  ] },
  { type: "folder", name: "components", path: "components", children: [
    { type: "file", name: "sidebar.tsx", path: "components/sidebar.tsx" },
    { type: "file", name: "button.tsx", path: "components/button.tsx" },
  ] },
  { type: "file", name: "package.json", path: "package.json" },
  { type: "file", name: "README.md", path: "README.md" },
];

function NavList({ items, current, iconsOnly = false, onChoose }: {
  items: readonly Entry[];
  current?: string;
  iconsOnly?: boolean;
  onChoose: (value: string) => void;
}) {
  return <SidebarMenu>{items.map(({ label, Icon, badge }) => (
    <SidebarMenuItem key={label}>
      <SidebarMenuButton
        type="button"
        title={iconsOnly ? label : undefined}
        class={iconsOnly ? "justify-center px-0" : "h-auto min-h-8 whitespace-normal text-start"}
        aria-current={current === label ? "page" : undefined}
        aria-label={iconsOnly ? label : undefined}
        onClick={() => onChoose(label)}
      >{Icon && <Icon aria-hidden="true" />}{!iconsOnly && label}{badge && <SidebarMenuBadge>{badge}</SidebarMenuBadge>}</SidebarMenuButton>
    </SidebarMenuItem>
  ))}</SidebarMenu>;
}

function PanelTitle({ children, label = "Toggle sidebar", extra }: {
  children: ComponentChildren;
  label?: string;
  extra?: ComponentChildren;
}) {
  return <header class="flex min-w-0 items-center gap-2 border-b px-2 py-1">
    <SidebarTrigger aria-label={label} />
    <span class="min-w-0 truncate text-sm font-medium">{children}</span>
    {extra && <div class="ms-auto shrink-0">{extra}</div>}
  </header>;
}

function Details({ title, children }: { title: string; children?: ComponentChildren }) {
  return <section class="min-w-0 p-4">
    <Typography as="h3" class="wrap-break-word">{title}</Typography>
    {children && <div class="mt-2 min-w-0 text-sm text-muted-foreground">{children}</div>}
  </section>;
}

function NestedMail() {
  const folder = useSignal("Inbox");
  const subject = useSignal<string>(inbox[0].subject);
  const message = inbox.find((item) => item.subject === subject.value);
  return <SidebarProvider class={frame}>
    <Sidebar aria-label="Mail folders" class="w-12 sm:w-12">
      <SidebarHeader class="px-2"><Inbox class="mx-auto size-4" aria-hidden="true" /></SidebarHeader>
      <SidebarContent aria-label="Mail folders" class="px-1">
        <NavList items={mailFolders} current={folder.value} onChoose={(next) => { folder.value = next; }} iconsOnly />
      </SidebarContent>
    </Sidebar>
    <SidebarInset>
      <PanelTitle label="Toggle mail folders">Mail</PanelTitle>
      <SidebarProvider class="min-h-56">
        <Sidebar aria-label="Message list" class="w-28 sm:w-52">
          <SidebarHeader class="pb-1 text-sm font-medium">{folder.value}</SidebarHeader>
          <SidebarContent aria-label="Messages">
            <SidebarMenu>{folder.value === "Inbox" ? inbox.map(({ person, subject: title }) => (
              <SidebarMenuItem key={title}>
                <SidebarMenuButton type="button" class="flex h-auto min-h-9 flex-col items-start gap-0 whitespace-normal text-start"
                  aria-current={subject.value === title ? "page" : undefined} onClick={() => { subject.value = title; }}>
                  <span class="text-xs text-muted-foreground">{person}</span>{title}
                </SidebarMenuButton>
              </SidebarMenuItem>
            )) : <li class="px-2 py-1 text-xs text-muted-foreground">No messages</li>}</SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <PanelTitle label="Toggle message list">{folder.value}</PanelTitle>
          <Details title={folder.value === "Inbox" && message ? message.subject : folder.value}>
            {folder.value === "Inbox" ? message?.detail : "There are no messages in this folder."}
          </Details>
        </SidebarInset>
      </SidebarProvider>
    </SidebarInset>
  </SidebarProvider>;
}

function PopoverSidebar() {
  const current = useSignal("Home");
  const action = useSignal("");
  const open = useSignal(false);
  return <SidebarProvider class={frame}>
    <Sidebar aria-label="Workspace sidebar" class="w-24 sm:w-44">
      <SidebarHeader class="text-sm font-medium">Workspace</SidebarHeader>
      <SidebarContent aria-label="Workspace">
        <NavList items={workspace} current={current.value} onChoose={(next) => { current.value = next; }} />
      </SidebarContent>
    </Sidebar>
    <SidebarInset>
      <PanelTitle extra={<Popover open={open}>
        <PopoverTrigger className="inline-flex size-8 items-center justify-center rounded-md hover:bg-accent" aria-label="Page actions">
          <Ellipsis class="size-4" aria-hidden="true" />
        </PopoverTrigger>
        <PopoverContent align="end" className="w-48 p-0" aria-label="Actions sidebar">
          <SidebarProvider>
            <Sidebar aria-label="Page actions" class="w-full rounded-md border-0 sm:w-full">
              <SidebarContent aria-label="Page actions">
                <NavList items={pageActions} onChoose={(next) => { action.value = next; open.value = false; }} />
              </SidebarContent>
            </Sidebar>
          </SidebarProvider>
        </PopoverContent>
      </Popover>}>{current.value}</PanelTitle>
      <Details title={current.value}>
        <p>Open the page actions to see a sidebar in a popover.</p>
        {!!action.value && <p role="status" class="mt-2">{action.value} selected.</p>}
      </Details>
    </SidebarInset>
  </SidebarProvider>;
}

function FileSidebar() {
  const selected = useSignal("app/page.tsx");
  const changes = [{ label: "layout.tsx", Icon: FileText, badge: "M" }, { label: "sidebar.tsx", Icon: FileText, badge: "A" }];
  return <SidebarProvider class={frame}>
    <Sidebar aria-label="Project files" class="w-32 sm:w-52">
      <SidebarContent aria-label="Project files">
        <SidebarGroup>
          <SidebarGroupLabel>Changes</SidebarGroupLabel>
          <NavList items={changes} onChoose={(name) => { selected.value = name === "layout.tsx" ? "app/layout.tsx" : "components/sidebar.tsx"; }} />
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Files</SidebarGroupLabel>
          <FileTree nodes={tree} selectedPath={selected} onSelect={(path) => { selected.value = path; }} class="min-w-0" aria-label="Files" />
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
    <SidebarInset>
      <PanelTitle>Project explorer</PanelTitle>
      <Details title={selected.value}><p>Select a file or collapse a folder in the sidebar.</p></Details>
    </SidebarInset>
  </SidebarProvider>;
}

const calendars = [
  { title: "My calendars", entries: [{ label: "Personal" }, { label: "Work" }] },
  { title: "Favorites", entries: [{ label: "Team events" }, { label: "Time off" }] },
] as const;
const initialDate = calendarDate(2026, 11, 8);
const formatDate = new Intl.DateTimeFormat("en-NZ", { dateStyle: "medium", timeZone: "UTC" });

function CalendarPanel({ date, group, label = "Calendar sidebar", className }: {
  date: Signal<Date | undefined>; group: Signal<string>; label?: string; className?: string;
}) {
  return <Sidebar aria-label={label} class={className}>
    <SidebarHeader class="flex items-center gap-2 py-2 text-sm font-medium"><CalendarDays class="size-4 shrink-0" aria-hidden="true" />Calendars</SidebarHeader>
    <SidebarContent aria-label="Calendars" class="gap-1">
      <Calendar defaultMonth={initialDate} today={initialDate} selected={date} onSelect={(next) => { date.value = next; }}
        locale="en-NZ" class="w-full bg-transparent p-0 [--cell-size:1.25rem] sm:[--cell-size:1.5rem]" />
      {calendars.map(({ title, entries }) => <SidebarGroup key={title}>
        <SidebarGroupLabel>{title}</SidebarGroupLabel>
        <NavList items={entries} current={group.value} onChoose={(next) => { group.value = next; }} />
      </SidebarGroup>)}
    </SidebarContent>
  </Sidebar>;
}

function CalendarDetails({ date, group }: { date: Date | undefined; group: string }) {
  return <Details title={date ? formatDate.format(date) : "Select a date"}>
    {date ? <p>{group} calendar. No events scheduled.</p> : "Choose a day in the sidebar."}
  </Details>;
}

function CalendarSidebar() {
  const date = useSignal<Date | undefined>(initialDate);
  const group = useSignal("Personal");
  return <SidebarProvider class={frame}>
    <CalendarPanel date={date} group={group} className="w-36 sm:w-52" />
    <SidebarInset>
      <PanelTitle>Schedule</PanelTitle>
      <CalendarDetails date={date.value} group={group.value} />
    </SidebarInset>
  </SidebarProvider>;
}

function SettingsSidebar() {
  const current = useSignal("Notifications");
  const push = useSignal(true);
  return <div class="flex min-h-64 w-full items-center justify-center rounded-lg border">
    <Dialog>
      <DialogTrigger type="button">Open settings</DialogTrigger>
      <DialogContent className="gap-0 p-0">
        <DialogHeader className="border-b p-4 pe-12">
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Change your workspace preferences.</DialogDescription>
        </DialogHeader>
        <SidebarProvider class="min-h-52">
          <Sidebar aria-label="Settings navigation" class="w-28 sm:w-44">
            <SidebarContent aria-label="Settings">
              <NavList items={settings} current={current.value} onChoose={(value) => { current.value = value; }} />
            </SidebarContent>
          </Sidebar>
          <SidebarInset>
            <Details title={current.value}>
              {current.value === "Notifications"
                ? <label class="flex items-center gap-2"><input type="checkbox" checked={push} onChange={(e) => { push.value = e.currentTarget.checked; }} />Desktop alerts</label>
                : <p>Configure {current.value.toLowerCase()} settings here.</p>}
            </Details>
          </SidebarInset>
        </SidebarProvider>
      </DialogContent>
    </Dialog>
  </div>;
}

function RightSidebar() {
  const current = useSignal("Installation");
  const search = useSignal("");
  const query = search.value.trim().toLowerCase();
  return <SidebarProvider class={frame}>
    <SidebarInset>
      <PanelTitle label="Toggle right sidebar">Guide</PanelTitle>
      <Details title={current.value}><p>Use the navigation on the right to select a topic.</p></Details>
    </SidebarInset>
    <Sidebar aria-label="Guide sidebar" class={rightPanel}>
      <SidebarHeader><Input type="search" placeholder="Search" aria-label="Search guide" value={search}
        onInput={(event) => { search.value = event.currentTarget.value; }} /></SidebarHeader>
      <SidebarContent aria-label="Guide topics">{guideSections.map(({ title, entries }) => {
        const matches = entries.filter(({ label }) => label.toLowerCase().includes(query));
        return matches.length ? <SidebarGroup key={title}>
          <SidebarGroupLabel>{title}</SidebarGroupLabel>
          <NavList items={matches} current={current.value} onChoose={(value) => { current.value = value; }} />
        </SidebarGroup> : null;
      })}</SidebarContent>
    </Sidebar>
  </SidebarProvider>;
}

function TwoSidebars() {
  const current = useSignal("Home");
  const date = useSignal<Date | undefined>(initialDate);
  const group = useSignal("Personal");
  return <SidebarProvider class={frame}>
    <Sidebar aria-label="Left sidebar" class="w-12 sm:w-32">
      <SidebarHeader class="px-2 text-xs font-medium">Team</SidebarHeader>
      <SidebarContent aria-label="Workspace">
        <div class="sm:hidden"><NavList items={workspace} current={current.value} onChoose={(value) => { current.value = value; }} iconsOnly /></div>
        <div class="hidden sm:block"><NavList items={workspace} current={current.value} onChoose={(value) => { current.value = value; }} /></div>
      </SidebarContent>
    </Sidebar>
    <SidebarInset>
      <PanelTitle label="Toggle left sidebar">Workspace</PanelTitle>
      <SidebarProvider class="min-h-54">
        <SidebarInset>
          <PanelTitle label="Toggle right sidebar">{current.value}</PanelTitle>
          <CalendarDetails date={date.value} group={group.value} />
        </SidebarInset>
        <CalendarPanel date={date} group={group} label="Right sidebar" className="w-36 border-e-0 border-s sm:w-52" />
      </SidebarProvider>
    </SidebarInset>
  </SidebarProvider>;
}

function StickyHeaderSidebar() {
  const current = useSignal("Introduction");
  const search = useSignal("");
  const query = search.value.trim().toLowerCase();
  return <div class="h-72 w-full overflow-y-auto rounded-lg border">
    <SidebarProvider class="block">
      <header class="sticky top-0 z-10 flex items-center gap-2 border-b bg-background px-2 py-1">
        <SidebarTrigger />
        <BookOpen class="size-4 shrink-0" aria-hidden="true" />
        <span class="min-w-0 flex-1 truncate text-sm font-medium">Workspace guide</span>
        <label class="relative w-24 sm:w-40">
          <Search class="pointer-events-none absolute start-2 top-1/2 size-3 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input type="search" aria-label="Search workspace" placeholder="Search" class="h-7 ps-6 text-xs" value={search}
            onInput={(event) => { search.value = event.currentTarget.value; }} />
        </label>
      </header>
      <div class="flex">
        <Sidebar aria-label="Workspace guide" class="w-28 sm:w-44">
          <SidebarContent aria-label="Pinned navigation">
            {workspaceSections.map(({ title, entries }) => {
              const matches = entries.filter(({ label }) => label.toLowerCase().includes(query));
              return matches.length ? <SidebarGroup key={title}>
                <SidebarGroupLabel>{title}</SidebarGroupLabel>
                <NavList items={matches} current={current.value} onChoose={(value) => { current.value = value; }} />
              </SidebarGroup> : null;
            })}
          </SidebarContent>
          <SidebarFooter class="text-xs">Help and support</SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <Details title={current.value}><p>Scroll this panel. The site header stays at the top.</p></Details>
          {["Overview", "Workspaces", "Resources", "More help"].map((title) => <Details key={title} title={title}><p>Choose another topic from the sidebar.</p></Details>)}
        </SidebarInset>
      </div>
    </SidebarProvider>
  </div>;
}

export function SecondarySidebarBlock({ variant = "sidebar-09" }: { variant?: SecondarySidebarVariant }) {
  switch (variant) {
    case "sidebar-09": return <NestedMail />;
    case "sidebar-10": return <PopoverSidebar />;
    case "sidebar-11": return <FileSidebar />;
    case "sidebar-12": return <CalendarSidebar />;
    case "sidebar-13": return <SettingsSidebar />;
    case "sidebar-14": return <RightSidebar />;
    case "sidebar-15": return <TwoSidebars />;
    case "sidebar-16": return <StickyHeaderSidebar />;
  }
}
