import { useSignal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger, Avatar, AvatarFallback, AvatarImage, Bookmark,
  Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Checkbox,
  Collapsible, CollapsibleContent, CollapsibleTrigger,
  CodeBlock, ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger,
  Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger,
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
  HoverCard, HoverCardContent, HoverCardTrigger,
  CheckCircle, ChevronDown, Circle, Info, Input, Kbd, Label, Moon, Popover, PopoverContent, PopoverTrigger, Sun, Terminal, X,
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Tabs, TabsContent, TabsList, TabsTrigger,
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
  buttonVariants, clearToasts, dismissToast, toast,
} from "@preact-shad/ui";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";
import { Preview, SectionHeading } from "../../site/page";

const accordionSections = ["Installation", "Usage", "Composition", "Basic", "Multiple", "Disabled", "Borders", "Card", "RTL", "API Reference", "Accordion", "AccordionItem", "AccordionTrigger", "AccordionContent"] as const;
const collapsibleSections = ["Installation", "Usage", "Composition", "Controlled State", "Basic", "Settings Panel", "File Tree", "RTL", "API Reference", "Collapsible", "CollapsibleTrigger", "CollapsibleContent"] as const;
const dropdownSections = ["Installation", "Usage", "Composition", "Basic", "Submenu", "Shortcuts", "Icons", "Checkboxes", "Checkboxes Icons", "Radio Group", "Radio Icons", "Destructive", "Avatar", "Complex", "Inside a Dialog", "RTL", "API Reference", "DropdownMenu", "DropdownMenuTrigger", "DropdownMenuContent", "DropdownMenuItem", "DropdownMenuRadioGroup", "DropdownMenuRadioItem", "DropdownMenuSub"] as const;
const hoverCardSections = ["Installation", "Usage", "Composition", "Trigger Delays", "Positioning", "Basic", "Sides", "RTL", "API Reference", "HoverCard", "HoverCardTrigger", "HoverCardContent"] as const;
const popoverSections = ["Installation", "Usage", "Composition", "Basic", "Align", "With Form", "Inside a Dialog", "RTL", "API Reference", "Popover", "PopoverTrigger", "PopoverContent"] as const;
const tabsSections = ["Installation", "Usage", "Composition", "Line", "Vertical", "Disabled", "Icons", "RTL", "API Reference", "Tabs", "TabsList", "TabsTrigger", "TabsContent"] as const;
const toastSections = ["Installation", "Usage", "Types", "Action", "Promise", "API Reference", "Toaster", "toast"] as const;
const tooltipSections = ["Installation", "Usage", "Composition", "Side", "With Keyboard Shortcut", "Disabled Button", "RTL", "API Reference", "Tooltip", "TooltipTrigger", "TooltipContent", "TooltipProvider"] as const;

function Example({ code, children, minHeight = "min-h-40" }: { code: string; children: ComponentChildren; minHeight?: string }) {
  return <Preview code={code} minHeight={minHeight} className="mt-4 mb-12">{children}</Preview>;
}

function Composition({ tree }: { tree: string }) {
  return <><p class="mt-4 text-sm leading-5 text-muted-foreground">Use the following composition to build the component.</p><CodeBlock class="mt-4 mb-12" variant="muted" lineNumbers={false} code={tree} /></>;
}

function Usage({ code, children }: { code: string; children: string }) {
  return <div class="flex flex-col gap-3 pt-3"><CodeBlock code={code} variant="muted" lineNumbers={false} /><CodeBlock code={children} variant="muted" lineNumbers={false} /></div>;
}

export function AccordionPage() {
  const rtl = useSignal(false);
  const questions = [
    ["shipping", "What are your shipping options?", "We offer standard (5–7 days), express (2–3 days), and overnight shipping. Free shipping on international orders."],
    ["returns", "What is your return policy?", "Return unused items in their original packaging within 30 days. Refunds take 5–7 business days."],
    ["support", "How can I contact customer support?", "Contact us by email, live chat, or phone. We respond within 24 hours on business days."],
  ] as const;
  const previewCode = `<Accordion type="single" collapsible defaultValue="shipping">
${questions.map(([id, title, text]) => `  <AccordionItem value="${id}">
    <AccordionTrigger>${title}</AccordionTrigger>
    <AccordionContent>${text}</AccordionContent>
  </AccordionItem>`).join("\n")}
</Accordion>`;
  return <ComponentPageLayout slug="accordion" title="Accordion" description="A vertically stacked set of interactive headings that each reveal a section of content." sections={accordionSections} previewCode={previewCode}
    preview={<Accordion class="w-full max-w-sm" type="single" defaultValue="shipping">{questions.map(([id, title, text]) => (
      <AccordionItem key={id} value={id}><AccordionTrigger>{title}</AccordionTrigger><AccordionContent>{text}</AccordionContent></AccordionItem>
    ))}</Accordion>}>
    <SectionHeading id="usage">Usage</SectionHeading><Usage code={'import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";'} children={'<Accordion type="single" collapsible>\n  <AccordionItem value="item-1">\n    <AccordionTrigger>Question</AccordionTrigger>\n    <AccordionContent>Answer</AccordionContent>\n  </AccordionItem>\n</Accordion>'} />
    <SectionHeading id="composition">Composition</SectionHeading><Composition tree={'Accordion\n└── AccordionItem\n    ├── AccordionTrigger\n    └── AccordionContent'} />
    <SectionHeading id="basic">Basic</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">A basic accordion that shows one item at a time. The first item is open by default.</p><Example code={previewCode}><Accordion class="w-full max-w-lg" type="single"><AccordionItem open><AccordionTrigger>What is Preact?</AccordionTrigger><AccordionContent>Preact is a fast, small alternative to React with the same modern API.</AccordionContent></AccordionItem><AccordionItem><AccordionTrigger>What are signals?</AccordionTrigger><AccordionContent>Signals provide reactive values that update the parts of the UI that use them.</AccordionContent></AccordionItem><AccordionItem><AccordionTrigger>Can I use TypeScript?</AccordionTrigger><AccordionContent>Yes. The components use strict TypeScript types.</AccordionContent></AccordionItem></Accordion></Example>
    <SectionHeading id="multiple">Multiple</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Use the multiple type to open more than one item at a time.</p><Example code={'<Accordion type="multiple">\n  <AccordionItem open>...</AccordionItem>\n  <AccordionItem open>...</AccordionItem>\n</Accordion>'}><Accordion class="w-full max-w-lg" type="multiple"><AccordionItem open><AccordionTrigger>Shipping</AccordionTrigger><AccordionContent>Free shipping on orders over $50.</AccordionContent></AccordionItem><AccordionItem open><AccordionTrigger>Returns</AccordionTrigger><AccordionContent>Return unused items within 30 days.</AccordionContent></AccordionItem><AccordionItem><AccordionTrigger>Support</AccordionTrigger><AccordionContent>Contact support for help with your order.</AccordionContent></AccordionItem></Accordion></Example>
    <SectionHeading id="disabled">Disabled</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Disable an item when its content is not available.</p><Example code={'<AccordionItem disabled>\n  <AccordionTrigger>Unavailable</AccordionTrigger>\n  <AccordionContent>Not available yet.</AccordionContent>\n</AccordionItem>'}><Accordion class="w-full max-w-lg" type="single"><AccordionItem><AccordionTrigger>Available item</AccordionTrigger><AccordionContent>This item can be opened.</AccordionContent></AccordionItem><AccordionItem disabled><AccordionTrigger>Disabled item</AccordionTrigger><AccordionContent>This item cannot be opened.</AccordionContent></AccordionItem></Accordion></Example>
    <SectionHeading id="borders">Borders</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Add a border around the accordion and keep separators between items.</p><Example code={'<Accordion class="rounded-lg border px-4">\n  <AccordionItem>...</AccordionItem>\n</Accordion>'}><Accordion class="w-full max-w-lg rounded-lg border px-4" type="single"><AccordionItem><AccordionTrigger>Shipping</AccordionTrigger><AccordionContent>Orders ship in one to two business days.</AccordionContent></AccordionItem><AccordionItem><AccordionTrigger>Returns</AccordionTrigger><AccordionContent>Returns are accepted within 30 days.</AccordionContent></AccordionItem></Accordion></Example>
    <SectionHeading id="card">Card</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Wrap the accordion in a Card component.</p><Example code={'<Card><CardContent class="p-0">\n  <Accordion>...</Accordion>\n</CardContent></Card>'}><Card class="w-full max-w-lg"><CardContent class="p-0"><Accordion type="single"><AccordionItem><AccordionTrigger class="px-4">Account</AccordionTrigger><AccordionContent class="px-4">Manage your account preferences.</AccordionContent></AccordionItem><AccordionItem><AccordionTrigger class="px-4">Billing</AccordionTrigger><AccordionContent class="px-4">View invoices and payment methods.</AccordionContent></AccordionItem></Accordion></CardContent></Card></Example>
    <SectionHeading id="rtl">RTL</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Accordion labels and content follow the direction of the parent.</p><Example code={'<div dir="rtl"><Accordion>...</Accordion></div>'}><div class="flex w-full flex-col gap-3"><Button type="button" variant="outline" size="sm" class="self-end" onClick={() => { rtl.value = !rtl.value; }}>{rtl.value ? "LTR" : "RTL"}</Button><div dir={rtl.value ? "rtl" : "ltr"}><Accordion class="w-full max-w-lg" type="single"><AccordionItem open><AccordionTrigger>هل هو متاح للجميع؟</AccordionTrigger><AccordionContent>نعم، يدعم استخدام لوحة المفاتيح وقارئات الشاشة.</AccordionContent></AccordionItem><AccordionItem><AccordionTrigger>هل يمكن تخصيصه؟</AccordionTrigger><AccordionContent>نعم، يمكن تخصيص الأنماط والمحتوى.</AccordionContent></AccordionItem></Accordion></div></div></Example>
    <SectionHeading id="api-reference">API Reference</SectionHeading><ApiSection id="accordion" title="Accordion" description="An accordion displays a list of interactive headings that reveal content." rows={[["type", '"single" | "multiple"', '"single"'], ["collapsible", "boolean", "true"]]} /><ApiSection id="accordionitem" title="AccordionItem" description="An individual accordion item that can be open or closed." rows={[["disabled", "boolean", "false"], ["open", "boolean", "false"]]} /><ApiSection id="accordiontrigger" title="AccordionTrigger" description="The button-like summary element that toggles an accordion item." rows={[["children", "ComponentChildren", "-"]]} /><ApiSection id="accordioncontent" title="AccordionContent" description="The content shown while an accordion item is open." rows={[["children", "ComponentChildren", "-"]]} />
  </ComponentPageLayout>;
}

function OrderCollapsible() {
  return <Collapsible class="w-full max-w-[350px]">
    <CollapsibleTrigger class="block w-full text-start" aria-label="Toggle details">
      <span class="mb-2 flex items-center justify-between gap-4 px-4">
        <span class="text-sm font-semibold">Order #4189</span>
        <ChevronDown aria-hidden="true" class="size-4 transition-transform group-open/collapsible:rotate-180 motion-reduce:transition-none" />
      </span>
      <span class="flex items-center justify-between rounded-md border px-4 py-2 text-sm">
        <span class="text-muted-foreground">Status</span><span class="font-medium">Shipped</span>
      </span>
    </CollapsibleTrigger>
    <CollapsibleContent class="mt-2 grid gap-2 text-sm">
      <div class="rounded-md border px-4 py-2"><p class="font-medium">Shipping address</p><p class="text-muted-foreground">100 Market St, San Francisco</p></div>
      <div class="rounded-md border px-4 py-2"><p class="font-medium">Items</p><p class="text-muted-foreground">2x Studio Headphones</p></div>
    </CollapsibleContent>
  </Collapsible>;
}

export function CollapsiblePage() {
  const open = useSignal(false);
  const rtl = useSignal(false);
  const previewCode = `<Collapsible>
  <CollapsibleTrigger aria-label="Toggle details">
    <span>Order #4189</span>
    <span>Status: Shipped</span>
  </CollapsibleTrigger>
  <CollapsibleContent>
    <p>Shipping address: 100 Market St, San Francisco</p>
    <p>Items: 2x Studio Headphones</p>
  </CollapsibleContent>
</Collapsible>`;
  return <ComponentPageLayout slug="collapsible" title="Collapsible" description="An interactive component which expands and collapses content." sections={collapsibleSections} previewCode={previewCode} preview={<OrderCollapsible />}>
    <SectionHeading id="usage">Usage</SectionHeading><Usage code={'import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";'} children={'<Collapsible>\n  <CollapsibleTrigger>Toggle</CollapsibleTrigger>\n  <CollapsibleContent>Content</CollapsibleContent>\n</Collapsible>'} />
    <SectionHeading id="composition">Composition</SectionHeading><Composition tree={'Collapsible\n├── CollapsibleTrigger\n└── CollapsibleContent'} />
    <SectionHeading id="controlled-state">Controlled State</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Use the open prop and onOpenChange callback to control the state.</p><Example code={'const open = signal(false);\n<Collapsible open={open} onOpenChange={(value) => (open.value = value)}>...</Collapsible>'}><div class="grid w-full max-w-sm gap-3"><Button variant="outline" size="sm" onClick={() => { open.value = !open.value; }}>Set {open.value ? "closed" : "open"}</Button><Collapsible open={open} onOpenChange={(value) => { open.value = value; }} class="rounded-lg border px-4 py-2"><CollapsibleTrigger class="font-medium">Settings</CollapsibleTrigger><CollapsibleContent class="grid gap-2 py-3 text-sm text-muted-foreground"><label class="flex items-center gap-2"><Checkbox defaultChecked /> Email notifications</label><label class="flex items-center gap-2"><Checkbox /> Weekly summary</label></CollapsibleContent></Collapsible></div></Example>
    <SectionHeading id="basic">Basic</SectionHeading><Example code={previewCode}><Collapsible class="w-full max-w-sm rounded-lg border px-4 py-2"><CollapsibleTrigger class="font-medium">Show details</CollapsibleTrigger><CollapsibleContent class="py-3 text-sm text-muted-foreground">More information appears here when you open this section.</CollapsibleContent></Collapsible></Example>
    <SectionHeading id="settings-panel">Settings Panel</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Use a trigger button to reveal additional settings.</p><Example code={'<Collapsible>\n  <CollapsibleTrigger>Advanced settings</CollapsibleTrigger>\n  <CollapsibleContent>...</CollapsibleContent>\n</Collapsible>'}><Collapsible class="w-full max-w-sm rounded-lg border p-4"><CollapsibleTrigger class="flex w-full items-center justify-between text-start"><span><span class="block text-sm font-medium">Advanced settings</span><span class="block text-sm text-muted-foreground">Configure optional settings.</span></span><span class="rounded-md border px-3 py-1.5 text-sm">Edit</span></CollapsibleTrigger><CollapsibleContent class="mt-4 border-t pt-4 text-sm text-muted-foreground">Additional settings go here.</CollapsibleContent></Collapsible></Example>
    <SectionHeading id="file-tree">File Tree</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Use nested collapsibles to build a file tree.</p><Example code={'<Collapsible defaultOpen>\n  <CollapsibleTrigger>src</CollapsibleTrigger>\n  <CollapsibleContent>\n    <CollapsibleTrigger>components</CollapsibleTrigger>\n  </CollapsibleContent>\n</Collapsible>'}><Collapsible defaultOpen class="w-full max-w-sm text-sm"><CollapsibleTrigger class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 font-medium hover:bg-accent">▾ src</CollapsibleTrigger><CollapsibleContent class="ms-4 border-s ps-3"><Collapsible defaultOpen><CollapsibleTrigger class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent">▾ components</CollapsibleTrigger><CollapsibleContent class="ms-4 border-s ps-3 text-muted-foreground"><div class="px-2 py-1">button.tsx</div><div class="px-2 py-1">card.tsx</div></CollapsibleContent></Collapsible><div class="px-2 py-1 text-muted-foreground">index.ts</div></CollapsibleContent></Collapsible></Example>
    <SectionHeading id="rtl">RTL</SectionHeading><Example code={'<div dir="rtl"><Collapsible>...</Collapsible></div>'}><div class="flex w-full flex-col gap-3"><Button variant="outline" size="sm" class="self-end" onClick={() => { rtl.value = !rtl.value; }}>{rtl.value ? "LTR" : "RTL"}</Button><div dir={rtl.value ? "rtl" : "ltr"}><Collapsible class="w-full max-w-sm rounded-lg border p-4"><CollapsibleTrigger class="font-medium">الإعدادات</CollapsibleTrigger><CollapsibleContent class="pt-3 text-sm text-muted-foreground">يمكنك تغيير إعدادات حسابك هنا.</CollapsibleContent></Collapsible></div></div></Example>
    <SectionHeading id="api-reference">API Reference</SectionHeading><ApiSection id="collapsible" title="Collapsible" description="A container that can show or hide content." rows={[["open", "boolean | Signal<boolean>", "-"], ["defaultOpen", "boolean", "false"], ["disabled", "boolean", "false"], ["onOpenChange", "(open: boolean) => void", "-"]]} /><ApiSection id="collapsibletrigger" title="CollapsibleTrigger" description="A summary element that toggles the collapsible content." rows={[["children", "ComponentChildren", "-"]]} /><ApiSection id="collapsiblecontent" title="CollapsibleContent" description="The region shown while the Collapsible is open." rows={[["children", "ComponentChildren", "-"]]} />
  </ComponentPageLayout>;
}

export function DropdownMenuPage() {
  const rtl = useSignal(false);
  const menuTheme = useSignal("system");
  const previewCode = `<DropdownMenu>\n  <DropdownMenuTrigger>Open</DropdownMenuTrigger>\n  <DropdownMenuContent>\n    <DropdownMenuLabel>My Account</DropdownMenuLabel>\n    <DropdownMenuSeparator />\n    <DropdownMenuItem>Profile</DropdownMenuItem>\n    <DropdownMenuItem>Billing</DropdownMenuItem>\n  </DropdownMenuContent>\n</DropdownMenu>`;
  return <ComponentPageLayout slug="dropdown-menu" title="Dropdown Menu" description="Displays a menu to the user, triggered by a button." sections={dropdownSections} previewCode={previewCode} preview={<DropdownMenu><DropdownMenuTrigger class="inline-flex h-9 items-center justify-center rounded-md border bg-background px-4 py-2 text-sm font-medium shadow-xs hover:bg-accent">Open menu</DropdownMenuTrigger><DropdownMenuContent align="start" class="w-52"><DropdownMenuLabel>My Account</DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuItem>Profile<DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut></DropdownMenuItem><DropdownMenuItem>Billing<DropdownMenuShortcut>⌘B</DropdownMenuShortcut></DropdownMenuItem><DropdownMenuItem>Settings<DropdownMenuShortcut>⌘S</DropdownMenuShortcut></DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem variant="destructive">Sign out</DropdownMenuItem></DropdownMenuContent></DropdownMenu>}>
    <SectionHeading id="usage">Usage</SectionHeading><Usage code={'import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";'} children={'<DropdownMenu>\n  <DropdownMenuTrigger>Open</DropdownMenuTrigger>\n  <DropdownMenuContent><DropdownMenuItem>Profile</DropdownMenuItem></DropdownMenuContent>\n</DropdownMenu>'} />
    <SectionHeading id="composition">Composition</SectionHeading><Composition tree={'DropdownMenu\n├── DropdownMenuTrigger\n└── DropdownMenuContent\n    ├── DropdownMenuLabel\n    ├── DropdownMenuItem\n    └── DropdownMenuSeparator'} />
    <SectionHeading id="basic">Basic</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">A basic dropdown menu with labels and separators.</p><Example code={previewCode}><DropdownMenu><DropdownMenuTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">Open menu</DropdownMenuTrigger><DropdownMenuContent class="w-48"><DropdownMenuLabel>Workspace</DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuItem>Overview</DropdownMenuItem><DropdownMenuItem>Members</DropdownMenuItem><DropdownMenuItem>Settings</DropdownMenuItem></DropdownMenuContent></DropdownMenu></Example>
    <SectionHeading id="submenu">Submenu</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Use nested menus to group secondary actions.</p><Example code={'<DropdownMenuSub>\n  <DropdownMenuSubTrigger>Move to project</DropdownMenuSubTrigger>\n  <DropdownMenuSubContent>\n    <DropdownMenuItem>Personal</DropdownMenuItem>\n    <DropdownMenuItem>Work</DropdownMenuItem>\n  </DropdownMenuSubContent>\n</DropdownMenuSub>'}><DropdownMenu><DropdownMenuTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">Move to</DropdownMenuTrigger><DropdownMenuContent class="w-52"><DropdownMenuItem>Inbox</DropdownMenuItem><DropdownMenuItem>Archive</DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuSub><DropdownMenuSubTrigger>Move to project</DropdownMenuSubTrigger><DropdownMenuSubContent><DropdownMenuItem>Personal</DropdownMenuItem><DropdownMenuItem>Work</DropdownMenuItem></DropdownMenuSubContent></DropdownMenuSub></DropdownMenuContent></DropdownMenu></Example>
    <SectionHeading id="shortcuts">Shortcuts</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Add keyboard hints with DropdownMenuShortcut.</p><Example code={'<DropdownMenuItem>Settings<DropdownMenuShortcut>⌘S</DropdownMenuShortcut></DropdownMenuItem>'}><DropdownMenu><DropdownMenuTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">Open menu</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>Profile<DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut></DropdownMenuItem><DropdownMenuItem>Settings<DropdownMenuShortcut>⌘S</DropdownMenuShortcut></DropdownMenuItem></DropdownMenuContent></DropdownMenu></Example>
    <SectionHeading id="icons">Icons</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Combine icons with labels for quick scanning.</p><Example code={'<DropdownMenuItem><Info /> Help center</DropdownMenuItem>'}><DropdownMenu><DropdownMenuTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">Open menu</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem><Info /> Help center</DropdownMenuItem><DropdownMenuItem><Info /> Feedback</DropdownMenuItem></DropdownMenuContent></DropdownMenu></Example>
    <SectionHeading id="checkboxes">Checkboxes</SectionHeading><Example code={'<DropdownMenuCheckboxItem checked={email.value} onChange={(value) => (email.value = value)}>Email notifications</DropdownMenuCheckboxItem>'}><CheckboxMenuExample /></Example>
    <SectionHeading id="checkboxes-icons">Checkboxes Icons</SectionHeading><Example code={checkboxIconsCode}><CheckboxIconsExample /></Example>
    <SectionHeading id="radio-group">Radio Group</SectionHeading><Example code={'<DropdownMenuRadioGroup value={theme.value} onValueChange={(value) => (theme.value = value)}>{/* radio options */}</DropdownMenuRadioGroup>'}><DropdownMenu><DropdownMenuTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">Theme</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuLabel>Theme</DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuRadioGroup value={menuTheme} onValueChange={(value) => { menuTheme.value = value; }}><DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem><DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem><DropdownMenuRadioItem value="system">System</DropdownMenuRadioItem></DropdownMenuRadioGroup></DropdownMenuContent></DropdownMenu></Example>
    <SectionHeading id="radio-icons">Radio Icons</SectionHeading><Example code={radioIconsCode}><RadioIconsExample /></Example>
    <SectionHeading id="destructive">Destructive</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Use the destructive variant for irreversible actions.</p><Example code={'<DropdownMenuItem variant="destructive">Delete project</DropdownMenuItem>'}><DropdownMenu><DropdownMenuTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">Project</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>Rename</DropdownMenuItem><DropdownMenuItem variant="destructive">Delete project</DropdownMenuItem></DropdownMenuContent></DropdownMenu></Example>
    <SectionHeading id="avatar">Avatar</SectionHeading><Example code={avatarMenuCode}><AvatarMenuExample /></Example>
    <SectionHeading id="complex">Complex</SectionHeading><Example code={previewCode}><DropdownMenu><DropdownMenuTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">Account</DropdownMenuTrigger><DropdownMenuContent class="w-60"><DropdownMenuLabel>jane@example.com</DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuItem>Profile<DropdownMenuShortcut>⌘P</DropdownMenuShortcut></DropdownMenuItem><DropdownMenuItem>Billing<DropdownMenuShortcut>⌘B</DropdownMenuShortcut></DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem variant="destructive">Sign out</DropdownMenuItem></DropdownMenuContent></DropdownMenu></Example>
    <SectionHeading id="inside-a-dialog">Inside a Dialog</SectionHeading>
    <p class="text-sm leading-6">Open a menu in the card. The menu can extend past the card and the dialog while staying part of the modal.</p>
    <Example code={'<DialogContent>\n  <Card class="overflow-hidden">\n    <DropdownMenu>…</DropdownMenu>\n    <Select>…</Select>\n    <ContextMenu>…</ContextMenu>\n  </Card>\n</DialogContent>'}><MenuLayersDemo /></Example>
    <SectionHeading id="rtl">RTL</SectionHeading><Example code={'<div dir="rtl"><DropdownMenu>...</DropdownMenu></div>'}><div class="flex w-full flex-col gap-3"><Button variant="outline" size="sm" class="self-end" onClick={() => { rtl.value = !rtl.value; }}>{rtl.value ? "LTR" : "RTL"}</Button><div dir={rtl.value ? "rtl" : "ltr"}><DropdownMenu><DropdownMenuTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">القائمة</DropdownMenuTrigger><DropdownMenuContent align="start"><DropdownMenuLabel>الحساب</DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuItem>الملف الشخصي</DropdownMenuItem><DropdownMenuItem>الإعدادات</DropdownMenuItem></DropdownMenuContent></DropdownMenu></div></div></Example>
    <SectionHeading id="api-reference">API Reference</SectionHeading><ApiSection id="dropdownmenu" title="DropdownMenu" description="A root that manages the menu open state." rows={[["open", "boolean | Signal<boolean>", "-"], ["defaultOpen", "boolean", "false"], ["onOpenChange", "(open: boolean) => void", "-"]]} /><ApiSection id="dropdownmenutrigger" title="DropdownMenuTrigger" description="The element that toggles the menu." rows={[["children", "ComponentChildren", "-"]]} /><ApiSection id="dropdownmenucontent" title="DropdownMenuContent" description="The popup container for menu items." rows={[["align", '"start" | "center" | "end"', '"start"'], ["sideOffset", "number", "4"]]} /><ApiSection id="dropdownmenuitem" title="DropdownMenuItem" description="An action inside the menu." rows={[["variant", '"default" | "destructive"', '"default"'], ["onSelect", "(event) => void", "-"]]} /><ApiSection id="dropdownmenuradiogroup" title="DropdownMenuRadioGroup" description="A group that keeps one menu radio item selected." rows={[["value", "string | Signal<string>", "-"], ["defaultValue", "string", '""'], ["onValueChange", "(value: string) => void", "-"]]} /><ApiSection id="dropdownmenuradioitem" title="DropdownMenuRadioItem" description="A selectable option inside a radio group." rows={[["value", "string", "required"]]} /><ApiSection id="dropdownmenusub" title="DropdownMenuSub" description="A nested menu with its own trigger and content." rows={[["children", "ComponentChildren", "-"]]} />
  </ComponentPageLayout>;
}

function MenuLayersDemo() {
  return <Dialog>
    <DialogTrigger variant="outline">Open menu dialog</DialogTrigger>
    <DialogContent>
      <DialogTitle>Menus in a clipped card</DialogTitle>
      <DialogDescription>Open the actions or select a project. Right-click the card or use Shift+F10 for its context menu.</DialogDescription>
      <Card class="overflow-hidden p-3">
        <ContextMenu class="w-full">
          <ContextMenuTrigger class="rounded-md border border-dashed p-2 text-sm">Project card</ContextMenuTrigger>
          <ContextMenuContent><ContextMenuItem>View project</ContextMenuItem><ContextMenuItem>Duplicate project</ContextMenuItem></ContextMenuContent>
        </ContextMenu>
        <div class="flex flex-wrap items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger class={buttonVariants({ variant: "outline" })}>Project actions</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Rename project</DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>Move project</DropdownMenuSubTrigger>
                <DropdownMenuSubContent><DropdownMenuItem>Personal space</DropdownMenuItem><DropdownMenuItem>Team space</DropdownMenuItem></DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenu>
          <Select defaultValue="alpha">
            <SelectTrigger aria-label="Project"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="alpha">Project Alpha</SelectItem><SelectItem value="beta">Project Beta</SelectItem></SelectContent>
          </Select>
        </div>
      </Card>
    </DialogContent>
  </Dialog>;
}

function CheckboxMenuExample() {
  const email = useSignal(true);
  const desktop = useSignal(false);
  return <DropdownMenu><DropdownMenuTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">Notifications</DropdownMenuTrigger><DropdownMenuContent class="w-56"><DropdownMenuLabel>Notify me about</DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuCheckboxItem checked={email.value} onChange={(checked) => { email.value = checked; }}>Email updates</DropdownMenuCheckboxItem><DropdownMenuCheckboxItem checked={desktop.value} onChange={(checked) => { desktop.value = checked; }}>Desktop alerts</DropdownMenuCheckboxItem></DropdownMenuContent></DropdownMenu>;
}

const checkboxIconsCode = `<DropdownMenuCheckboxItem checked={bookmarks.value} onChange={(checked) => { bookmarks.value = checked; }}>
  <Bookmark aria-hidden="true" class="size-4 shrink-0" />
  Bookmark updates
</DropdownMenuCheckboxItem>`;

function CheckboxIconsExample() {
  const bookmarks = useSignal(true);
  const terminal = useSignal(false);
  return <DropdownMenu>
    <DropdownMenuTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">Notification preferences</DropdownMenuTrigger>
    <DropdownMenuContent class="w-56" aria-label="Notification preferences">
      <DropdownMenuLabel>Notify me about</DropdownMenuLabel>
      <DropdownMenuCheckboxItem checked={bookmarks.value} onChange={(checked) => { bookmarks.value = checked; }}>
        <Bookmark aria-hidden="true" class="size-4 shrink-0" />Bookmark updates
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem checked={terminal.value} onChange={(checked) => { terminal.value = checked; }}>
        <Terminal aria-hidden="true" class="size-4 shrink-0" />Terminal output
      </DropdownMenuCheckboxItem>
    </DropdownMenuContent>
  </DropdownMenu>;
}

const radioIconsCode = `<DropdownMenuRadioGroup value={mode} onValueChange={(value) => { mode.value = value; }}>
  <DropdownMenuRadioItem value="light"><Sun aria-hidden="true" />Light</DropdownMenuRadioItem>
  <DropdownMenuRadioItem value="dark"><Moon aria-hidden="true" />Dark</DropdownMenuRadioItem>
  <DropdownMenuRadioItem value="system"><Circle aria-hidden="true" />System</DropdownMenuRadioItem>
</DropdownMenuRadioGroup>`;

function RadioIconsExample() {
  const mode = useSignal("light");
  return <DropdownMenu>
    <DropdownMenuTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">Appearance</DropdownMenuTrigger>
    <DropdownMenuContent class="w-44" aria-label="Appearance">
      <DropdownMenuLabel>Display mode</DropdownMenuLabel>
      <DropdownMenuRadioGroup value={mode} onValueChange={(value) => { mode.value = value; }}>
        <DropdownMenuRadioItem value="light"><Sun aria-hidden="true" />Light</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="dark"><Moon aria-hidden="true" />Dark</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="system"><Circle aria-hidden="true" />System</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>;
}

const avatarMenuCode = `<DropdownMenu>
  <DropdownMenuTrigger aria-label="Open account menu">
    <Avatar>
      <AvatarImage src="/demo-avatars/02.png" alt="" />
      <AvatarFallback>OL</AvatarFallback>
    </Avatar>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end" aria-label="Account actions">
    <DropdownMenuItem onSelect={openAccount}><CheckCircle aria-hidden="true" />Account</DropdownMenuItem>
    <DropdownMenuItem onSelect={signOut}><X aria-hidden="true" />Sign out</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`;

function AvatarMenuExample() {
  return <DropdownMenu>
    <DropdownMenuTrigger aria-label="Open account menu" class="rounded-full focus-visible:outline-2 focus-visible:outline-ring">
      <Avatar>
        <AvatarImage src="/demo-avatars/02.png" alt="" />
        <AvatarFallback>OL</AvatarFallback>
      </Avatar>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="w-44" aria-label="Account actions">
      <DropdownMenuItem onSelect={() => { toast("Account selected"); }}><CheckCircle aria-hidden="true" />Account</DropdownMenuItem>
      <DropdownMenuItem onSelect={() => { toast("Billing selected"); }}><Info aria-hidden="true" />Billing</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={() => { toast("Sign out selected"); }}><X aria-hidden="true" />Sign out</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>;
}

export function HoverCardPage() {
  const rtl = useSignal(false);
  const previewCode = `<HoverCard>\n  <HoverCardTrigger as="button">Hover Here</HoverCardTrigger>\n  <HoverCardContent>\n    <p class="font-medium">@nextjs</p>\n    <p class="text-sm text-muted-foreground">The React framework, created and maintained by @vercel.</p>\n  </HoverCardContent>\n</HoverCard>`;
  return <ComponentPageLayout slug="hover-card" title="Hover Card" description="For sighted users to preview content behind a link." sections={hoverCardSections} previewCode={previewCode}
    preview={<HoverCard openDelay={10} closeDelay={100}><HoverCardTrigger as="button" class="text-sm font-medium underline underline-offset-4">Hover Here</HoverCardTrigger><HoverCardContent class="grid gap-1 text-sm"><p class="font-semibold">@nextjs</p><p>The React framework, created and maintained by @vercel.</p><p class="mt-1 text-xs text-muted-foreground">Joined December 2021</p></HoverCardContent></HoverCard>}>
    <SectionHeading id="usage">Usage</SectionHeading><Usage code={'import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";'} children={'<HoverCard><HoverCardTrigger href="/profile">@preact</HoverCardTrigger><HoverCardContent>...</HoverCardContent></HoverCard>'} />
    <SectionHeading id="composition">Composition</SectionHeading><Composition tree={'HoverCard\n├── HoverCardTrigger\n└── HoverCardContent'} />
    <SectionHeading id="trigger-delays">Trigger Delays</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Set openDelay and closeDelay to control when the card opens and closes.</p><Example code={'<HoverCard openDelay={500} closeDelay={300}>...</HoverCard>'}><HoverCard openDelay={500} closeDelay={300}><HoverCardTrigger href="#delay">Hover to preview</HoverCardTrigger><HoverCardContent><p class="font-medium">Delayed preview</p><p class="text-sm text-muted-foreground">This card opens after a short delay.</p></HoverCardContent></HoverCard></Example>
    <SectionHeading id="positioning">Positioning</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Use side and align to control the content position.</p><Example code={'<HoverCardContent side="top" align="start">...</HoverCardContent>'}><HoverCard><HoverCardTrigger href="#position">Hover me</HoverCardTrigger><HoverCardContent side="top" align="start"><p class="font-medium">Preview above</p><p class="text-sm text-muted-foreground">Positioned at the start edge.</p></HoverCardContent></HoverCard></Example>
    <SectionHeading id="basic">Basic</SectionHeading><Example code={previewCode}><HoverCard><HoverCardTrigger href="#preact" class="text-sm font-medium underline underline-offset-4">@preact</HoverCardTrigger><HoverCardContent><div class="grid gap-2"><p class="font-medium">Preact</p><p class="text-sm text-muted-foreground">Fast 3kB alternative to React with the same modern API.</p></div></HoverCardContent></HoverCard></Example>
    <SectionHeading id="sides">Sides</SectionHeading><Example code={'<HoverCardContent side="top">...</HoverCardContent>\n<HoverCardContent side="right">...</HoverCardContent>\n<HoverCardContent side="bottom">...</HoverCardContent>\n<HoverCardContent side="left">...</HoverCardContent>'}><div class="flex flex-wrap items-center justify-center gap-6 p-8"><HoverCard><HoverCardTrigger href="#top">Top</HoverCardTrigger><HoverCardContent side="top">Above</HoverCardContent></HoverCard><HoverCard><HoverCardTrigger href="#right">Right</HoverCardTrigger><HoverCardContent side="right">On the right</HoverCardContent></HoverCard><HoverCard><HoverCardTrigger href="#bottom">Bottom</HoverCardTrigger><HoverCardContent side="bottom">Below</HoverCardContent></HoverCard><HoverCard><HoverCardTrigger href="#left">Left</HoverCardTrigger><HoverCardContent side="left">On the left</HoverCardContent></HoverCard></div></Example>
    <SectionHeading id="rtl">RTL</SectionHeading><Example code={'<div dir="rtl"><HoverCard>...</HoverCard></div>'}><div class="flex w-full flex-col gap-3"><Button variant="outline" size="sm" class="self-end" onClick={() => { rtl.value = !rtl.value; }}>{rtl.value ? "LTR" : "RTL"}</Button><div dir={rtl.value ? "rtl" : "ltr"}><HoverCard><HoverCardTrigger href="#rtl-card">@المستخدم</HoverCardTrigger><HoverCardContent><p class="font-medium">المستخدم</p><p class="text-sm text-muted-foreground">مستخدم نشط منذ عام 2023.</p></HoverCardContent></HoverCard></div></div></Example>
    <SectionHeading id="api-reference">API Reference</SectionHeading><ApiSection id="hovercard" title="HoverCard" description="A content preview that opens when a pointer or keyboard user focuses a trigger." rows={[["openDelay", "number", "700"], ["closeDelay", "number", "300"]]} /><ApiSection id="hovercardtrigger" title="HoverCardTrigger" description="A link that opens the hover card." rows={[["href", "string", "-"]]} /><ApiSection id="hovercardcontent" title="HoverCardContent" description="The preview content positioned beside the trigger." rows={[["side", '"top" | "right" | "bottom" | "left"', '"bottom"'], ["align", '"start" | "center" | "end"', '"center"']]} />
  </ComponentPageLayout>;
}

export function PopoverPage() {
  const rtl = useSignal(false);
  const dimensions = [["width", "Width", "100%"], ["max-width", "Max. width", "300px"], ["height", "Height", "25px"], ["max-height", "Max. height", "none"]] as const;
  const previewCode = `<Popover>
  <PopoverTrigger>Open popover</PopoverTrigger>
  <PopoverContent aria-label="Dimensions">
    <h4>Dimensions</h4>
    <p>Set the dimensions for the layer.</p>
    <Label for="popover-width">Width</Label>
    <Input id="popover-width" defaultValue="100%" />
  </PopoverContent>
</Popover>`;
  return <ComponentPageLayout slug="popover" title="Popover" description="Displays rich content in a portal-like surface, triggered by a button." sections={popoverSections} previewCode={previewCode}
    preview={<Popover><PopoverTrigger class="inline-flex h-9 items-center rounded-md border bg-background px-4 text-sm font-medium shadow-xs">Open popover</PopoverTrigger><PopoverContent aria-label="Dimensions" class="w-80 max-w-[calc(100vw-1rem)]">
      <div class="grid gap-4"><div class="grid gap-1"><h4 class="font-medium leading-none">Dimensions</h4><p class="text-sm text-muted-foreground">Set the dimensions for the layer.</p></div>
        <div class="grid gap-2">{dimensions.map(([key, label, value]) => <div key={key} class="grid grid-cols-3 items-center gap-3"><Label for={`popover-${key}`}>{label}</Label><Input id={`popover-${key}`} defaultValue={value} class="col-span-2 h-8" /></div>)}</div>
      </div></PopoverContent></Popover>}>
    <SectionHeading id="usage">Usage</SectionHeading><Usage code={'import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";'} children={'<Popover><PopoverTrigger>Open</PopoverTrigger><PopoverContent>...</PopoverContent></Popover>'} />
    <SectionHeading id="composition">Composition</SectionHeading><Composition tree={'Popover\n├── PopoverTrigger\n└── PopoverContent'} />
    <SectionHeading id="basic">Basic</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">A simple popover with a header, title and description.</p><Example code={previewCode}><Popover><PopoverTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">Open popover</PopoverTrigger><PopoverContent class="w-64"><div class="grid gap-2"><h4 class="font-medium leading-none">Dimensions</h4><p class="text-sm text-muted-foreground">Set the width and height.</p></div></PopoverContent></Popover></Example>
    <SectionHeading id="align">Align</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Use align to position the popover relative to its trigger.</p><Example code={'<PopoverContent align="start">...</PopoverContent>\n<PopoverContent align="center">...</PopoverContent>\n<PopoverContent align="end">...</PopoverContent>'}><div class="flex flex-wrap gap-3"><Popover><PopoverTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">Start</PopoverTrigger><PopoverContent align="start">Aligned to the start.</PopoverContent></Popover><Popover><PopoverTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">Center</PopoverTrigger><PopoverContent align="center">Centered.</PopoverContent></Popover><Popover><PopoverTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">End</PopoverTrigger><PopoverContent align="end">Aligned to the end.</PopoverContent></Popover></div></Example>
    <SectionHeading id="with-form">With Form</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Place form fields inside a popover.</p><Example code={'<PopoverContent><form class="grid gap-3">\n  <Label for="width">Width</Label><Input id="width" />\n  <Button type="submit">Save</Button>\n</form></PopoverContent>'}><Popover><PopoverTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">Edit dimensions</PopoverTrigger><PopoverContent class="w-72"><form class="grid gap-3" onSubmit={(event) => { event.preventDefault(); toast("Dimensions saved"); }}><div class="grid gap-1"><Label for="popover-form-width">Width</Label><Input id="popover-form-width" defaultValue="320" /></div><div class="grid gap-1"><Label for="popover-form-height">Height</Label><Input id="popover-form-height" defaultValue="180" /></div><Button size="sm" type="submit">Save</Button></form></PopoverContent></Popover></Example>
    <SectionHeading id="inside-a-dialog">Inside a Dialog</SectionHeading>
    <p class="mt-4 text-sm text-muted-foreground">The popover and tooltip can extend outside a clipped card without leaving the dialog.</p>
    <Example code={'<DialogContent><Card class="overflow-hidden"><Popover>…</Popover><Tooltip>…</Tooltip></Card></DialogContent>'}>
      <Dialog>
        <DialogTrigger variant="outline">Open overlay test</DialogTrigger>
        <DialogContent>
          <DialogTitle>Overlays in a clipped card</DialogTitle>
          <DialogDescription>Open the popover or focus the help button.</DialogDescription>
          <Card class="overflow-hidden p-3">
            <div class="flex items-center gap-2">
              <Popover>
                <PopoverTrigger class={buttonVariants({ variant: "outline" })}>Edit label</PopoverTrigger>
                <PopoverContent align="start" aria-label="Edit label">
                  <label class="grid gap-2 text-sm">Label<Input defaultValue="Example" /></label>
                </PopoverContent>
              </Popover>
              <Tooltip>
                <TooltipTrigger class={buttonVariants({ variant: "ghost" })}>Help</TooltipTrigger>
                <TooltipContent side="bottom">Change the label used in this card.</TooltipContent>
              </Tooltip>
            </div>
          </Card>
        </DialogContent>
      </Dialog>
    </Example>
    <SectionHeading id="rtl">RTL</SectionHeading><Example code={'<div dir="rtl"><Popover>...</Popover></div>'}><div class="flex w-full flex-col gap-3"><Button variant="outline" size="sm" class="self-end" onClick={() => { rtl.value = !rtl.value; }}>{rtl.value ? "LTR" : "RTL"}</Button><div dir={rtl.value ? "rtl" : "ltr"}><Popover><PopoverTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">الأبعاد</PopoverTrigger><PopoverContent><h4 class="font-medium">حجم العنصر</h4><p class="mt-2 text-sm text-muted-foreground">اضبط العرض والارتفاع.</p></PopoverContent></Popover></div></div></Example>
    <SectionHeading id="api-reference">API Reference</SectionHeading><ApiSection id="popover" title="Popover" description="A positioned surface that opens from a trigger." rows={[["open", "boolean | Signal<boolean>", "-"], ["defaultOpen", "boolean", "false"], ["onOpenChange", "(open: boolean) => void", "-"]]} /><ApiSection id="popovertrigger" title="PopoverTrigger" description="The element that toggles the popover." rows={[["children", "ComponentChildren", "-"]]} /><ApiSection id="popovercontent" title="PopoverContent" description="The popover panel." rows={[["align", '"start" | "center" | "end"', '"center"'], ["side", '"top" | "bottom" | "left" | "right"', '"bottom"']]} />
  </ComponentPageLayout>;
}

export function TabsPage() {
  const rtl = useSignal(false);
  const boards = [
    ["Overview", "View your key metrics and recent project activity. Track progress across all your active projects.", "You have 12 active projects and 3 pending tasks."],
    ["Analytics", "Track performance and user engagement metrics. Monitor trends and identify growth opportunities.", "Page views are up 25% compared to last month."],
    ["Reports", "Generate and download your detailed reports. Export data in multiple formats for analysis.", "You have 5 reports ready and available to export."],
    ["Settings", "Manage your account preferences and options.", "Configure notifications, security, and themes."],
  ] as const;
  const previewCode = `<Tabs defaultValue="overview" class="w-full max-w-[400px]">
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="analytics">Analytics</TabsTrigger>
    <TabsTrigger value="reports">Reports</TabsTrigger>
    <TabsTrigger value="settings">Settings</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">View your key metrics and recent project activity.</TabsContent>
  <TabsContent value="analytics">Track performance and user engagement metrics.</TabsContent>
  <TabsContent value="reports">Generate and download your detailed reports.</TabsContent>
  <TabsContent value="settings">Manage your account preferences and options.</TabsContent>
</Tabs>`;
  return <ComponentPageLayout slug="tabs" title="Tabs" description="A set of layered sections of content, known as tab panels." sections={tabsSections} previewCode={previewCode}
    preview={<Tabs defaultValue="overview" class="w-full max-w-[400px]"><TabsList class="max-w-full">{boards.map(([title]) => <TabsTrigger key={title} value={title.toLowerCase()}>{title}</TabsTrigger>)}</TabsList>
      {boards.map(([title, detail, body]) => <TabsContent key={title} value={title.toLowerCase()}><Card class="gap-3 py-4"><CardHeader class="px-4"><CardTitle>{title}</CardTitle><CardDescription>{detail}</CardDescription></CardHeader><CardContent class="px-4 text-sm text-muted-foreground">{body}</CardContent></Card></TabsContent>)}</Tabs>}>
    <SectionHeading id="usage">Usage</SectionHeading><Usage code={'import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";'} children={'<Tabs defaultValue="account">\n  <TabsList><TabsTrigger value="account">Account</TabsTrigger></TabsList>\n  <TabsContent value="account">Account settings.</TabsContent>\n</Tabs>'} />
    <SectionHeading id="composition">Composition</SectionHeading><Composition tree={'Tabs\n├── TabsList\n│   └── TabsTrigger\n└── TabsContent'} />
    <SectionHeading id="line">Line</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Use the line variant for tabs without a filled list background.</p><Example code={'<TabsList variant="line">...</TabsList>'}><Tabs defaultValue="overview" class="w-full max-w-md"><TabsList variant="line" class="h-auto justify-start gap-6 rounded-none border-b p-0"><TabsTrigger value="overview" class="h-10 flex-none rounded-none border-b-2 border-transparent bg-transparent px-0 data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none">Overview</TabsTrigger><TabsTrigger value="activity" class="h-10 flex-none rounded-none border-b-2 border-transparent bg-transparent px-0 data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none">Activity</TabsTrigger><TabsTrigger value="settings" class="h-10 flex-none rounded-none border-b-2 border-transparent bg-transparent px-0 data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none">Settings</TabsTrigger></TabsList><TabsContent value="overview" class="pt-4 text-sm">An overview of your account activity.</TabsContent><TabsContent value="activity" class="pt-4 text-sm">Recent activity for your account.</TabsContent><TabsContent value="settings" class="pt-4 text-sm">Manage your account settings.</TabsContent></Tabs></Example>
    <SectionHeading id="vertical">Vertical</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Use vertical orientation to place the tabs beside their panels.</p><Example code={'<Tabs orientation="vertical" defaultValue="account">\n  <TabsList>...</TabsList>\n  <TabsContent value="account">...</TabsContent>\n</Tabs>'}><Tabs orientation="vertical" defaultValue="account" class="w-full max-w-lg flex-row"><TabsList class="h-fit flex-col"><TabsTrigger value="account">Account</TabsTrigger><TabsTrigger value="password">Password</TabsTrigger><TabsTrigger value="billing">Billing</TabsTrigger></TabsList><div class="flex-1"><TabsContent value="account" class="rounded-md border p-4 text-sm">Manage your account profile.</TabsContent><TabsContent value="password" class="rounded-md border p-4 text-sm">Update your password.</TabsContent><TabsContent value="billing" class="rounded-md border p-4 text-sm">View your billing details.</TabsContent></div></Tabs></Example>
    <SectionHeading id="disabled">Disabled</SectionHeading><Example code={'<TabsTrigger value="disabled" disabled>Disabled</TabsTrigger>'}><Tabs defaultValue="account"><TabsList><TabsTrigger value="account">Account</TabsTrigger><TabsTrigger value="disabled" disabled>Disabled</TabsTrigger><TabsTrigger value="billing">Billing</TabsTrigger></TabsList><TabsContent value="account" class="pt-4 text-sm">Account panel.</TabsContent><TabsContent value="billing" class="pt-4 text-sm">Billing panel.</TabsContent></Tabs></Example>
    <SectionHeading id="icons">Icons</SectionHeading><Example code={'<TabsTrigger value="account"><UserRound /> Account</TabsTrigger>'}><Tabs defaultValue="account"><TabsList><TabsTrigger value="account"><Info /> Account</TabsTrigger><TabsTrigger value="security">Security</TabsTrigger><TabsTrigger value="settings">Settings</TabsTrigger></TabsList><TabsContent value="account" class="pt-4 text-sm">Your account details.</TabsContent><TabsContent value="security" class="pt-4 text-sm">Security options.</TabsContent><TabsContent value="settings" class="pt-4 text-sm">Settings panel.</TabsContent></Tabs></Example>
    <SectionHeading id="rtl">RTL</SectionHeading><Example code={'<div dir="rtl"><Tabs>...</Tabs></div>'}><div class="flex w-full flex-col gap-3"><Button variant="outline" size="sm" class="self-end" onClick={() => { rtl.value = !rtl.value; }}>{rtl.value ? "LTR" : "RTL"}</Button><div dir={rtl.value ? "rtl" : "ltr"}><Tabs defaultValue="overview" class="w-full max-w-md"><TabsList variant="line" class="h-auto justify-start gap-6 rounded-none border-b p-0"><TabsTrigger value="overview" class="h-10 flex-none rounded-none border-b-2 border-transparent bg-transparent px-0 data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none">نظرة عامة</TabsTrigger><TabsTrigger value="activity" class="h-10 flex-none rounded-none border-b-2 border-transparent bg-transparent px-0 data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none">النشاط</TabsTrigger></TabsList><TabsContent value="overview" class="pt-4 text-sm">إعدادات الحساب.</TabsContent><TabsContent value="activity" class="pt-4 text-sm">النشاط الأخير.</TabsContent></Tabs></div></div></Example>
    <SectionHeading id="api-reference">API Reference</SectionHeading><ApiSection id="tabs" title="Tabs" description="A set of tabs that controls which content panel is visible." rows={[["value", "string | Signal<string>", "-"], ["defaultValue", "string", "-"], ["orientation", '"horizontal" | "vertical"', '"horizontal"'], ["onValueChange", "(value: string) => void", "-"]]} /><ApiSection id="tabslist" title="TabsList" description="The container for tab triggers." rows={[["variant", '"default" | "line"', '"default"'], ["activateOnFocus", "boolean", "false"]]} /><ApiSection id="tabstrigger" title="TabsTrigger" description="The control that selects a tab panel." rows={[["value", "string", "required"], ["disabled", "boolean", "false"]]} /><ApiSection id="tabscontent" title="TabsContent" description="The panel shown for its matching tab value." rows={[["value", "string", "required"]]} />
  </ComponentPageLayout>;
}

export function ToastPage() {
  const previewCode = `import { toast } from "@/components/ui/toast";\n\ntoast({ title: "Your changes have been saved." });`;
  const trigger = (variant: "default" | "destructive" | "success") => toast({ title: variant === "success" ? "Event has been created" : variant === "destructive" ? "Unable to save changes" : "Your changes have been saved.", ...(variant === "success" ? { description: "Sunday, December 08, 2026 at 9:00 AM." } : variant === "destructive" ? { description: "Check your connection and try again." } : {}), variant });
  return <ComponentPageLayout slug="toast" title="Toast" description="A succinct message that is displayed temporarily." sections={toastSections} previewCode={previewCode} preview={<div class="flex flex-wrap gap-2"><Button variant="outline" onClick={() => trigger("default")}>Show toast</Button><Button variant="outline" onClick={() => trigger("success")}>Success</Button><Button variant="outline" onClick={() => trigger("destructive")}>Destructive</Button></div>}>
    <SectionHeading id="usage">Usage</SectionHeading><Usage code={'import { toast } from "@/components/ui/toast";'} children={'toast({ title: "Changes saved", description: "Your profile was updated." });'} />
    <SectionHeading id="types">Types</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Use a variant to communicate success or an error.</p><Example code={'toast({ title: "Changes saved", variant: "success" });\ntoast({ title: "Unable to save", variant: "destructive" });'}><div class="flex flex-wrap gap-2"><Button variant="outline" onClick={() => trigger("default")}>Default toast</Button><Button variant="outline" onClick={() => trigger("success")}>Success toast</Button><Button variant="outline" onClick={() => trigger("destructive")}>Error toast</Button></div></Example>
    <SectionHeading id="action">Action</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Add an action to let users respond to the message.</p><Example code={'toast({ title: "File deleted", action: { label: "Undo", onClick: restore } });'}><div class="flex flex-wrap gap-2"><Button variant="outline" onClick={() => toast({ title: "File deleted", description: "The file was moved to trash.", action: { label: "Undo", onClick: () => toast("File restored") } })}>Delete file</Button></div></Example>
    <SectionHeading id="promise">Promise</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Show loading, success and error states while an asynchronous operation runs.</p><Example code={'toast.promise(saveSettings(), { loading: "Saving…", success: "Settings saved", error: "Could not save settings" });'}><div class="flex flex-wrap gap-2"><Button variant="outline" onClick={() => { const id = toast({ title: "Saving settings…", duration: 0 }); window.setTimeout(() => { dismissToast(id); toast({ title: "Settings saved", variant: "success" }); }, 1200); }}>Simulate save</Button><Button variant="secondary" size="sm" onClick={() => clearToasts()}>Clear notifications</Button></div></Example>
    <SectionHeading id="api-reference">API Reference</SectionHeading><ApiSection id="toaster" title="Toaster" description="The viewport that renders active toast messages." rows={[["position", '"top-left" | "top-right" | "bottom-left" | "bottom-right" | "top-center" | "bottom-center"', '"bottom-right"']]} /><ApiSection id="toast" title="toast" description="A function that creates a toast and returns its id." rows={[["title", "string", "-"], ["description", "string", "-"], ["variant", '"default" | "success" | "destructive"', '"default"'], ["duration", "number", "5000"]]} />
  </ComponentPageLayout>;
}

export function TooltipPage() {
  const rtl = useSignal(false);
  const previewCode = `<TooltipProvider>\n  <Tooltip>\n    <TooltipTrigger asChild>\n      <Button variant="outline">Hover</Button>\n    </TooltipTrigger>\n    <TooltipContent>\n      Add to library\n    </TooltipContent>\n  </Tooltip>\n</TooltipProvider>`;
  return <ComponentPageLayout slug="tooltip" title="Tooltip" description="A popup that displays information related to an element on hover or focus." sections={tooltipSections} previewCode={previewCode} preview={<TooltipProvider><Tooltip><TooltipTrigger class="inline-flex h-9 items-center rounded-md border bg-background px-4 text-sm">Hover</TooltipTrigger><TooltipContent>Add to library</TooltipContent></Tooltip></TooltipProvider>}>
    <SectionHeading id="usage">Usage</SectionHeading><Usage code={'import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";'} children={'<TooltipProvider><Tooltip><TooltipTrigger>Hover</TooltipTrigger><TooltipContent>Add to library</TooltipContent></Tooltip></TooltipProvider>'} />
    <SectionHeading id="composition">Composition</SectionHeading><Composition tree={'TooltipProvider\n└── Tooltip\n    ├── TooltipTrigger\n    └── TooltipContent'} />
    <SectionHeading id="side">Side</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Use side to change where the tooltip appears.</p><Example code={'<TooltipContent side="top">Top</TooltipContent>\n<TooltipContent side="right">Right</TooltipContent>\n<TooltipContent side="bottom">Bottom</TooltipContent>\n<TooltipContent side="left">Left</TooltipContent>'}><div class="flex flex-wrap items-center justify-center gap-5 p-8"><Tooltip><TooltipTrigger class="rounded-md border px-3 py-1.5 text-sm">Top</TooltipTrigger><TooltipContent side="top">Top tooltip</TooltipContent></Tooltip><Tooltip><TooltipTrigger class="rounded-md border px-3 py-1.5 text-sm">Right</TooltipTrigger><TooltipContent side="right">Right tooltip</TooltipContent></Tooltip><Tooltip><TooltipTrigger class="rounded-md border px-3 py-1.5 text-sm">Bottom</TooltipTrigger><TooltipContent side="bottom">Bottom tooltip</TooltipContent></Tooltip><Tooltip><TooltipTrigger class="rounded-md border px-3 py-1.5 text-sm">Left</TooltipTrigger><TooltipContent side="left">Left tooltip</TooltipContent></Tooltip></div></Example>
    <SectionHeading id="with-keyboard-shortcut">With Keyboard Shortcut</SectionHeading><Example code={'<TooltipContent>Save changes <Kbd>⌘S</Kbd></TooltipContent>'}><Tooltip><TooltipTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">Save</TooltipTrigger><TooltipContent>Save changes <Kbd class="ms-1 border border-primary-foreground/30">⌘S</Kbd></TooltipContent></Tooltip></Example>
    <SectionHeading id="disabled-button">Disabled Button</SectionHeading><p class="mt-4 text-sm leading-5 text-muted-foreground">Wrap a disabled button in a span so it can receive pointer events.</p><Example code={'<Tooltip><TooltipTrigger asChild><span><Button disabled>Disabled</Button></span></TooltipTrigger>...</Tooltip>'}><Tooltip><TooltipTrigger asChild class="inline-flex"><span tabIndex={0}><Button disabled>Disabled</Button></span></TooltipTrigger><TooltipContent>This action is unavailable.</TooltipContent></Tooltip></Example>
    <SectionHeading id="rtl">RTL</SectionHeading><Example code={'<div dir="rtl"><Tooltip>...</Tooltip></div>'}><div class="flex w-full flex-col gap-3"><Button variant="outline" size="sm" class="self-end" onClick={() => { rtl.value = !rtl.value; }}>{rtl.value ? "LTR" : "RTL"}</Button><div dir={rtl.value ? "rtl" : "ltr"}><Tooltip><TooltipTrigger class="inline-flex h-9 items-center rounded-md border px-4 text-sm">حفظ</TooltipTrigger><TooltipContent side="top">حفظ التغييرات</TooltipContent></Tooltip></div></div></Example>
    <SectionHeading id="api-reference">API Reference</SectionHeading><ApiSection id="tooltip" title="Tooltip" description="A short description shown on pointer hover or keyboard focus." rows={[["open", "boolean | Signal<boolean>", "-"], ["defaultOpen", "boolean", "false"], ["onOpenChange", "(open: boolean) => void", "-"]]} /><ApiSection id="tooltiptrigger" title="TooltipTrigger" description="The interactive element that opens the tooltip." rows={[["asChild", "boolean", "false"]]} /><ApiSection id="tooltipcontent" title="TooltipContent" description="The tooltip message." rows={[["side", '"top" | "right" | "bottom" | "left"', '"top"'], ["sideOffset", "number", "4"]]} /><ApiSection id="tooltipprovider" title="TooltipProvider" description="Provides shared tooltip delay settings." rows={[["delayDuration", "number", "500"]]} />
  </ComponentPageLayout>;
}

export const interactionComponentPages = {
  accordion: AccordionPage,
  collapsible: CollapsiblePage,
  "dropdown-menu": DropdownMenuPage,
  "hover-card": HoverCardPage,
  popover: PopoverPage,
  tabs: TabsPage,
  toast: ToastPage,
  tooltip: TooltipPage,
} as const;
