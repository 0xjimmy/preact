import type { ComponentChildren } from "preact";
import { useSignal } from "@preact/signals";
import {
  Bookmark, CodeBlock, Copy, Info, NativeSelect, Search, X, toast,
  ContextMenu, ContextMenuCheckboxItem, ContextMenuContent, ContextMenuGroup, ContextMenuItem,
  ContextMenuLabel, ContextMenuRadioGroup, ContextMenuRadioItem, ContextMenuSeparator, ContextMenuShortcut,
  ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger, ContextMenuTrigger,
  type ContextMenuContentProps,
  Menubar, MenubarCheckboxItem, MenubarContent, MenubarGroup, MenubarItem, MenubarLabel, MenubarMenu, MenubarRadioGroup,
  MenubarRadioItem, MenubarSeparator, MenubarShortcut, MenubarSub, MenubarSubContent, MenubarSubTrigger, MenubarTrigger,
} from "@preact-shad/ui";
import type { ComponentDoc } from "../../docs/registry";
import { Preview, SectionHeading } from "../../site/page";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";

function Example({ title, code, children }: { title: string; code: string; children: ComponentChildren }) {
  return <section><SectionHeading id={title.toLowerCase().replaceAll(" ", "-")}>{title}</SectionHeading><Preview code={code} className="mt-3">{children}</Preview></section>;
}

type ContextMode = "basic" | "full" | "submenu" | "shortcuts" | "groups" | "icons" | "checkboxes" | "radio" | "destructive" | "sides" | "rtl";

function ContextDemo({ mode = "full" }: { mode?: ContextMode }) {
  const bookmarks = useSignal(true);
  const activity = useSignal(false);
  const person = useSignal("oliver");
  const side = useSignal<ContextMenuContentProps["side"]>("right");
  const rtl = mode === "rtl";
  return (
    <div class="flex max-w-full flex-col items-center gap-3" dir={rtl ? "rtl" : undefined}>
      {mode === "sides" && <label class="flex items-center gap-2 text-sm">Menu side
        <NativeSelect onChange={(event) => {
          const value = event.currentTarget.value;
          if (value === "top" || value === "bottom" || value === "left" || value === "right") side.value = value;
        }}>
          <option value="right">Right</option><option value="left">Left</option><option value="top">Top</option><option value="bottom">Bottom</option>
        </NativeSelect>
      </label>}
      <ContextMenu>
        <ContextMenuTrigger class="flex h-36 w-72 max-w-full items-center justify-center rounded-md border border-dashed p-4 text-sm" lang={rtl ? "ar" : undefined}>
          {rtl ? "انقر بزر الفأرة الأيمن هنا" : "Right click here"}
        </ContextMenuTrigger>
        <ContextMenuContent aria-label={rtl ? "إجراءات السياق" : "Context actions"} {...(mode === "sides" && side.value ? { side: side.value } : {})}>
          {rtl ? <>
            <ContextMenuItem>رجوع</ContextMenuItem>
            <ContextMenuItem>إعادة تحميل</ContextMenuItem>
            <ContextMenuSub><ContextMenuSubTrigger>المزيد</ContextMenuSubTrigger><ContextMenuSubContent><ContextMenuItem>الإعدادات</ContextMenuItem></ContextMenuSubContent></ContextMenuSub>
          </> : <>
            {(mode === "full" || mode === "basic" || mode === "shortcuts" || mode === "sides") && <>
              <ContextMenuItem onSelect={() => { toast("Back selected"); }}>Back{mode !== "basic" && <ContextMenuShortcut>⌘[</ContextMenuShortcut>}</ContextMenuItem>
              <ContextMenuItem disabled>Forward{mode !== "basic" && <ContextMenuShortcut>⌘]</ContextMenuShortcut>}</ContextMenuItem>
              <ContextMenuItem onSelect={() => { toast("Reload selected"); }}>Reload{mode !== "basic" && <ContextMenuShortcut>⌘R</ContextMenuShortcut>}</ContextMenuItem>
            </>}
            {(mode === "full" || mode === "submenu") && <ContextMenuSub>
              <ContextMenuSubTrigger>More tools</ContextMenuSubTrigger>
              <ContextMenuSubContent>
                <ContextMenuItem onSelect={() => { toast("Saved page"); }}>Save page</ContextMenuItem>
                <ContextMenuItem>Developer tools</ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem>View source</ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>}
            {mode === "groups" && <>
              <ContextMenuGroup><ContextMenuLabel>Document</ContextMenuLabel><ContextMenuItem>Open</ContextMenuItem><ContextMenuItem>Rename</ContextMenuItem></ContextMenuGroup>
              <ContextMenuSeparator />
              <ContextMenuGroup><ContextMenuLabel>Share</ContextMenuLabel><ContextMenuItem>Copy link</ContextMenuItem><ContextMenuItem>Invite people</ContextMenuItem></ContextMenuGroup>
            </>}
            {mode === "icons" && <>
              <ContextMenuItem><Search />Find</ContextMenuItem>
              <ContextMenuItem><Copy />Copy link</ContextMenuItem>
              <ContextMenuItem><Bookmark />Bookmark page</ContextMenuItem>
            </>}
            {(mode === "full" || mode === "checkboxes") && <>
              {mode === "full" && <ContextMenuSeparator />}
              <ContextMenuCheckboxItem checked={bookmarks.value} onChange={(next) => { bookmarks.value = next; }}>Show bookmarks</ContextMenuCheckboxItem>
              <ContextMenuCheckboxItem checked={activity.value} onChange={(next) => { activity.value = next; }}>Show activity</ContextMenuCheckboxItem>
            </>}
            {(mode === "full" || mode === "radio") && <>
              {mode === "full" && <ContextMenuSeparator />}
              <ContextMenuLabel inset>People</ContextMenuLabel>
              <ContextMenuRadioGroup value={person} onValueChange={(next) => { person.value = next; }}>
                <ContextMenuRadioItem value="oliver">Oliver</ContextMenuRadioItem>
                <ContextMenuRadioItem value="marcus">Marcus</ContextMenuRadioItem>
              </ContextMenuRadioGroup>
            </>}
            {mode === "destructive" && <><ContextMenuItem>Rename</ContextMenuItem><ContextMenuSeparator /><ContextMenuItem variant="destructive" onSelect={() => { toast("Delete selected"); }}><X />Delete file</ContextMenuItem></>}
          </>}
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}

const contextCode = `<ContextMenu>
  <ContextMenuTrigger>Right click here</ContextMenuTrigger>
  <ContextMenuContent aria-label="Context actions">
    <ContextMenuItem>Back</ContextMenuItem>
    <ContextMenuItem disabled>Forward</ContextMenuItem>
    <ContextMenuItem>Reload</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>`;
export const contextMenuDoc: ComponentDoc = {
  slug: "context-menu", title: "Context Menu", category: "Navigation",
  description: "Show actions for an area when the user opens its context menu.",
  exportName: "ContextMenu", preview: () => <ContextDemo />, code: contextCode,
};

const contextExamples = [
  { mode: "basic", title: "Basic", code: contextCode },
  { mode: "submenu", title: "Submenu", code: '<ContextMenuSub><ContextMenuSubTrigger>More tools</ContextMenuSubTrigger><ContextMenuSubContent><ContextMenuItem>Save page</ContextMenuItem></ContextMenuSubContent></ContextMenuSub>' },
  { mode: "shortcuts", title: "Shortcuts", code: '<ContextMenuItem>Reload<ContextMenuShortcut>⌘R</ContextMenuShortcut></ContextMenuItem>' },
  { mode: "groups", title: "Groups", code: '<ContextMenuGroup><ContextMenuLabel>Document</ContextMenuLabel><ContextMenuItem>Open</ContextMenuItem></ContextMenuGroup>' },
  { mode: "icons", title: "Icons", code: '<ContextMenuItem><Search />Find</ContextMenuItem>' },
  { mode: "checkboxes", title: "Checkboxes", code: '<ContextMenuCheckboxItem checked={bookmarks.value} onChange={setBookmarks}>Show bookmarks</ContextMenuCheckboxItem>' },
  { mode: "radio", title: "Radio", code: '<ContextMenuRadioGroup value={person} onValueChange={setPerson}><ContextMenuRadioItem value="oliver">Oliver</ContextMenuRadioItem></ContextMenuRadioGroup>' },
  { mode: "destructive", title: "Destructive", code: '<ContextMenuItem variant="destructive">Delete file</ContextMenuItem>' },
  { mode: "sides", title: "Sides", code: '<ContextMenuContent side="left" align="start">…</ContextMenuContent>' },
  { mode: "rtl", title: "RTL", code: '<div dir="rtl"><ContextMenu>…</ContextMenu></div>' },
] as const satisfies readonly { mode: ContextMode; title: string; code: string }[];

function MenuUsage({ source, composition }: { source: string; composition: string }) {
  return <>
    <SectionHeading id="usage">Usage</SectionHeading>
    <CodeBlock variant="muted" code={source} class="mt-3" />
    <SectionHeading id="composition">Composition</SectionHeading>
    <CodeBlock syntaxHighlighting={false} code={composition} class="mt-3" />
  </>;
}

export function ContextMenuComponentPage() {
  return <ComponentPageLayout slug={contextMenuDoc.slug} title={contextMenuDoc.title} description={contextMenuDoc.description}
    preview={<ContextDemo />} previewCode={contextCode}
    sections={["Installation", "Usage", "Composition", ...contextExamples.map(({ title }) => title), "API Reference"]}>
    <MenuUsage source={contextCode} composition={"ContextMenu\n├── ContextMenuTrigger\n└── ContextMenuContent\n    ├── ContextMenuGroup\n    ├── ContextMenuItem\n    └── ContextMenuSub"} />
    <p class="mt-3 text-sm text-muted-foreground">Use a secondary click, the context-menu key, or Shift+F10 to open the menu. Use arrow keys to move between actions and Escape to return to the trigger.</p>
    {contextExamples.map(({ mode, title, code }) => <Example key={mode} title={title} code={code}><ContextDemo mode={mode} /></Example>)}
    <SectionHeading id="api-reference">API Reference</SectionHeading>
    <ApiSection id="context-menu-content" title="ContextMenuContent" description="The menu panel placed at the activation point." rows={[
      ["side", '"top" | "right" | "bottom" | "left"', "Inline end"],
      ["sideOffset", "number", "4"],
      ["align", '"start" | "center" | "end"', '"start"'],
    ]} />
    <ApiSection id="context-menu-item" title="ContextMenuItem" description="An action in the menu." rows={[["variant", '"default" | "destructive"', '"default"'], ["disabled", "boolean", "false"], ["onSelect", "(event) => void", "-"]]} />
  </ComponentPageLayout>;
}

type MenubarMode = "full" | "checkbox" | "radio" | "submenu" | "icons" | "rtl";

function MenubarDemo({ mode = "full" }: { mode?: MenubarMode }) {
  const bookmarks = useSignal(true);
  const activity = useSignal(false);
  const profile = useSignal("oliver");
  const rtl = mode === "rtl";
  return (
    <div dir={rtl ? "rtl" : undefined}>
      <Menubar aria-label={rtl ? "قائمة التطبيق" : "Application menu"}>
        <MenubarMenu value="file">
          <MenubarTrigger>{rtl ? "ملف" : "File"}</MenubarTrigger>
          <MenubarContent aria-label={rtl ? "ملف" : "File"}>
            <MenubarGroup>
              <MenubarItem onSelect={() => { toast("New tab selected"); }}>{mode === "icons" && <Bookmark />}{rtl ? "علامة تبويب جديدة" : "New Tab"}<MenubarShortcut>⌘T</MenubarShortcut></MenubarItem>
              <MenubarItem>{rtl ? "نافذة جديدة" : "New Window"}<MenubarShortcut>⌘N</MenubarShortcut></MenubarItem>
              <MenubarItem disabled>New Private Window</MenubarItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>{rtl ? "مشاركة" : "Share"}</MenubarSubTrigger>
              <MenubarSubContent><MenubarItem>Email link</MenubarItem><MenubarItem>Messages</MenubarItem><MenubarItem>Notes</MenubarItem></MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem>Print<MenubarShortcut>⌘P</MenubarShortcut></MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu value="edit">
          <MenubarTrigger>{rtl ? "تحرير" : "Edit"}</MenubarTrigger>
          <MenubarContent aria-label={rtl ? "تحرير" : "Edit"}>
            <MenubarItem>Undo<MenubarShortcut>⌘Z</MenubarShortcut></MenubarItem>
            <MenubarItem>Redo<MenubarShortcut>⇧⌘Z</MenubarShortcut></MenubarItem>
            <MenubarSeparator />
            <MenubarItem>{mode === "icons" && <Copy />}Copy</MenubarItem>
            <MenubarItem>Paste</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu value="view">
          <MenubarTrigger>{rtl ? "عرض" : "View"}</MenubarTrigger>
          <MenubarContent aria-label={rtl ? "عرض" : "View"}>
            <MenubarCheckboxItem checked={bookmarks.value} onChange={(next) => { bookmarks.value = next; }}>Show bookmarks</MenubarCheckboxItem>
            <MenubarCheckboxItem checked={activity.value} onChange={(next) => { activity.value = next; }}>Show activity</MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarItem>Reload<MenubarShortcut>⌘R</MenubarShortcut></MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu value="profiles">
          <MenubarTrigger>{rtl ? "الملفات الشخصية" : "Profiles"}</MenubarTrigger>
          <MenubarContent aria-label={rtl ? "الملفات الشخصية" : "Profiles"}>
            <MenubarLabel inset>Profiles</MenubarLabel>
            <MenubarRadioGroup value={profile} onValueChange={(next) => { profile.value = next; }}>
              <MenubarRadioItem value="oliver">Oliver</MenubarRadioItem>
              <MenubarRadioItem value="marcus">Marcus</MenubarRadioItem>
              <MenubarRadioItem value="guest">Guest</MenubarRadioItem>
            </MenubarRadioGroup>
            <MenubarSeparator />
            <MenubarItem>{mode === "icons" && <Info />}Manage profiles</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>
  );
}

const menubarCode = `<Menubar aria-label="Application menu">
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent aria-label="File">
      <MenubarItem>New Tab<MenubarShortcut>⌘T</MenubarShortcut></MenubarItem>
      <MenubarItem>New Window</MenubarItem>
      <MenubarSeparator />
      <MenubarItem>Print</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
</Menubar>`;
export const menubarDoc: ComponentDoc = {
  slug: "menubar", title: "Menubar", category: "Navigation",
  description: "Group application commands in a horizontal bar with keyboard and pointer navigation.",
  exportName: "Menubar", preview: () => <MenubarDemo />, code: menubarCode,
};
const menubarExamples = [
  { title: "Checkbox", mode: "checkbox", code: '<MenubarCheckboxItem checked={bookmarks.value} onChange={setBookmarks}>Show bookmarks</MenubarCheckboxItem>' },
  { title: "Radio", mode: "radio", code: '<MenubarRadioGroup value={profile} onValueChange={setProfile}><MenubarRadioItem value="oliver">Oliver</MenubarRadioItem></MenubarRadioGroup>' },
  { title: "Submenu", mode: "submenu", code: '<MenubarSub><MenubarSubTrigger>Share</MenubarSubTrigger><MenubarSubContent><MenubarItem>Email link</MenubarItem></MenubarSubContent></MenubarSub>' },
  { title: "With Icons", mode: "icons", code: '<MenubarItem><Copy />Copy</MenubarItem>' },
  { title: "RTL", mode: "rtl", code: '<div dir="rtl"><Menubar>…</Menubar></div>' },
] as const satisfies readonly { title: string; mode: MenubarMode; code: string }[];

export function MenubarComponentPage() {
  return <ComponentPageLayout slug={menubarDoc.slug} title={menubarDoc.title} description={menubarDoc.description}
    preview={<MenubarDemo />} previewCode={menubarCode}
    sections={["Installation", "Usage", "Composition", ...menubarExamples.map(({ title }) => title), "API Reference"]}>
    <MenuUsage source={menubarCode} composition={"Menubar\n└── MenubarMenu\n    ├── MenubarTrigger\n    └── MenubarContent\n        ├── MenubarItem\n        └── MenubarSub"} />
    <p class="mt-3 text-sm text-muted-foreground">Use Left and Right to move between menus. Use Up and Down to open a menu and move through its actions. Escape closes the current menu.</p>
    {menubarExamples.map(({ mode, title, code }) => <Example key={mode} title={title} code={code}><MenubarDemo mode={mode} /></Example>)}
    <SectionHeading id="api-reference">API Reference</SectionHeading>
    <ApiSection id="menubar-menu" title="MenubarMenu" description="A group with one trigger and its content." rows={[["value", "string", "Generated ID"]]} />
    <ApiSection id="menubar-content" title="MenubarContent" description="The command panel." rows={[["align", '"start" | "center" | "end"', '"start"'], ["sideOffset", "number", "4"]]} />
  </ComponentPageLayout>;
}
