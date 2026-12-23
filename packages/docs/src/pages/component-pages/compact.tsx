import { useSignal } from "@preact/signals";
import type { ComponentChildren, JSX } from "preact";
import {
  Avatar, AvatarFallback, Button, ButtonGroup, ButtonGroupSeparator, ButtonGroupText,
  Check, CheckCircle, ChevronLeft, ChevronRight, CodeBlock,
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent,
  DropdownMenuSubTrigger, DropdownMenuTrigger, Ellipsis,
  Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle,
  Info, Input, InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput,
  InputGroupText, InputGroupTextarea, Item, ItemActions, ItemContent, ItemDescription,
  ItemFooter, ItemGroup, ItemHeader, ItemMedia, ItemSeparator, ItemTitle, Kbd,
  NativeSelect, NativeSelectOption, Popover, PopoverContent, PopoverTrigger,
  Search, Separator, Spinner, Terminal, Tooltip, TooltipContent, TooltipTrigger, buttonVariants,
} from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { Preview, SectionHeading } from "../../site/page";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";

function MailActions() {
  return (
    <ButtonGroup aria-label="Mail actions" class="flex-wrap gap-2">
      <ButtonGroup class="hidden sm:inline-flex" aria-label="Navigation">
        <Button type="button" variant="outline" size="icon" aria-label="Go back"><ChevronLeft aria-hidden="true" /></Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Message actions">
        <Button type="button" variant="outline">Archive</Button>
        <Button type="button" variant="outline">Report</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="More message actions">
        <Button type="button" variant="outline">Snooze</Button>
        <DropdownMenu>
          <DropdownMenuTrigger className={buttonVariants({ variant: "outline", size: "icon" })} aria-label="More options"><Ellipsis aria-hidden="true" /></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem>Mark as read</DropdownMenuItem>
            <DropdownMenuItem>Archive</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Snooze</DropdownMenuItem>
            <DropdownMenuItem>Add to calendar</DropdownMenuItem>
            <DropdownMenuItem>Add to list</DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Label as...</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuRadioGroup defaultValue="personal">
                  <DropdownMenuRadioItem value="personal">Personal</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="work">Work</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="other">Other</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">Trash</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
    </ButtonGroup>
  );
}

function SearchField({ end }: { end?: ComponentChildren }) {
  return <InputGroup><InputGroupInput type="search" aria-label="Search" placeholder="Search..." /><InputGroupAddon aria-hidden="true"><Search /></InputGroupAddon>{end && <InputGroupAddon align="inline-end">{end}</InputGroupAddon>}</InputGroup>;
}

function Composer() {
  const mode = useSignal("Auto");
  return (
    <InputGroup>
      <InputGroupTextarea placeholder="Ask, search or chat..." aria-label="Message" />
      <InputGroupAddon align="block-end">
        <InputGroupButton size="icon-xs" variant="outline" aria-label="Add attachment">+</InputGroupButton>
        <DropdownMenu>
          <DropdownMenuTrigger className="h-6 border-0 bg-transparent px-1.5 text-xs shadow-none">{mode}</DropdownMenuTrigger>
          <DropdownMenuContent>
            {["Auto", "Agent", "Manual"].map((value) => <DropdownMenuItem key={value} onSelect={() => { mode.value = value; }}>{value}</DropdownMenuItem>)}
          </DropdownMenuContent>
        </DropdownMenu>
        <InputGroupText class="ms-auto">52% used</InputGroupText>
        <Separator orientation="vertical" class="h-4" />
        <InputGroupButton variant="default" size="icon-xs" disabled aria-label="Send">↑</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}

function InputGroupDemo() {
  return <div class="grid w-full max-w-sm gap-5">
    <div class="mx-auto w-full max-w-80"><SearchField end="12 results" /></div>
    <InputGroup><InputGroupInput aria-label="Website" placeholder="example.com" /><InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon><InputGroupAddon align="inline-end"><Tooltip><TooltipTrigger className="h-6 w-6 p-0" aria-label="About the website field"><Info /></TooltipTrigger><TooltipContent>Enter the website address without its protocol.</TooltipContent></Tooltip></InputGroupAddon></InputGroup>
    <Composer />
    <InputGroup><InputGroupInput aria-label="Username" placeholder="@0xjimmy" /><InputGroupAddon align="inline-end"><Check aria-label="Available" class="rounded-full bg-primary p-0.5 text-primary-foreground" /></InputGroupAddon></InputGroup>
  </div>;
}

function EmptyProjects({ class: className }: { class?: string } = {}) {
  return (
    <Empty class={className}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Terminal aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle as="h2">No Projects Yet</EmptyTitle>
        <EmptyDescription>You have not created any projects yet. Get started by creating your first project.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div class="flex flex-wrap justify-center gap-2">
          <Button type="button">Create Project</Button>
          <Button type="button" variant="outline">
            Import Project
          </Button>
        </div>
      </EmptyContent>
      <Button variant="link" size="sm" class="text-muted-foreground" asChild>
        <a href="/components/installation">
          Component installation guide <ChevronRight aria-hidden="true" />
        </a>
      </Button>
    </Empty>
  );
}

function ItemDemo() {
  return (
    <div class="flex w-full max-w-md flex-col gap-6">
      <Item variant="outline">
        <ItemContent><ItemTitle>Basic Item</ItemTitle><ItemDescription>A simple item with title and description.</ItemDescription></ItemContent>
        <ItemActions><Button type="button" variant="outline" size="sm">Action</Button></ItemActions>
      </Item>
      <Item variant="outline" size="sm" asChild>
        <a href="/components/avatar">
          <ItemMedia variant="icon"><CheckCircle aria-hidden="true" /></ItemMedia>
          <ItemContent><ItemTitle>Your profile has been verified.</ItemTitle></ItemContent>
          <ItemActions><ChevronRight aria-hidden="true" class="size-4 rtl:rotate-180" /></ItemActions>
        </a>
      </Item>
    </div>
  );
}

const snippets = {
  "button-group": `<ButtonGroup aria-label="Message actions">
  <Button variant="outline">Archive</Button>
  <Button variant="outline">Report</Button>
</ButtonGroup>`,
  empty: `<Empty>
  <EmptyHeader>
    <EmptyMedia variant="icon"><Terminal /></EmptyMedia>
    <EmptyTitle as="h2">No Projects Yet</EmptyTitle>
    <EmptyDescription>Create or import a project to get started.</EmptyDescription>
  </EmptyHeader>
  <EmptyContent><Button>Create Project</Button></EmptyContent>
</Empty>`,
  "input-group": `<InputGroup>
  <InputGroupInput type="search" aria-label="Search" placeholder="Search..." />
  <InputGroupAddon aria-hidden="true"><Search /></InputGroupAddon>
  <InputGroupAddon align="inline-end">12 results</InputGroupAddon>
</InputGroup>`,
  item: `<Item variant="outline">
  <ItemContent>
    <ItemTitle>Basic Item</ItemTitle>
    <ItemDescription>A simple item with title and description.</ItemDescription>
  </ItemContent>
  <ItemActions><Button variant="outline" size="sm">Action</Button></ItemActions>
</Item>`,
};

type Slug = keyof typeof snippets;
type ExampleEntry = { title: string; code: string; render: () => ComponentChildren };
type ApiEntry = { title: string; description: string; rows: readonly (readonly [string, string, string])[] };
type Entry = ComponentDoc & {
  slug: Slug;
  parts: readonly string[];
  overview?: readonly (readonly [string, string])[];
  examples: readonly ExampleEntry[];
  api: readonly ApiEntry[];
};

const entries: readonly Entry[] = [
  {
    slug: "button-group", title: "Button Group", category: "Input",
    description: "Groups related buttons and controls.", exportName: "ButtonGroup", preview: MailActions,
    parts: ["ButtonGroup", "ButtonGroupText", "ButtonGroupSeparator"],
    overview: [
      ["Accessibility", "Give each group a name with aria-label or aria-labelledby. Use Tab to move between controls."],
      ["ButtonGroup vs ToggleGroup", "Use Button Group for related actions. Use Toggle Group when controls represent a selected option."],
    ],
    examples: [
      { title: "Orientation", code: '<ButtonGroup orientation="vertical" aria-label="Text alignment">\n  <Button variant="outline">Start</Button>\n  <Button variant="outline">Center</Button>\n  <Button variant="outline">End</Button>\n</ButtonGroup>', render: () => <ButtonGroup orientation="vertical" aria-label="Text alignment">{["Start", "Center", "End"].map((name) => <Button variant="outline" key={name}>{name}</Button>)}</ButtonGroup> },
      { title: "Size", code: '<ButtonGroup aria-label="Document actions">\n  <Button size="sm" variant="outline">Copy</Button>\n  <Button size="sm" variant="outline">Paste</Button>\n</ButtonGroup>', render: () => <div class="flex flex-col items-center gap-3">{(["xs", "sm", "default", "lg"] as const).map((size) => <ButtonGroup key={size} aria-label={`Document actions (${size})`}><Button size={size} variant="outline">Copy</Button><Button size={size} variant="outline">Paste</Button></ButtonGroup>)}</div> },
      { title: "Nested", code: '<ButtonGroup class="gap-2" aria-label="Message tools">\n  <ButtonGroup aria-label="Navigation">...</ButtonGroup>\n  <ButtonGroup aria-label="Message actions">...</ButtonGroup>\n</ButtonGroup>', render: MailActions },
      { title: "Separator", code: '<ButtonGroup aria-label="Record actions">\n  <Button>Save</Button>\n  <ButtonGroupSeparator />\n  <Button>Close</Button>\n</ButtonGroup>', render: () => <ButtonGroup aria-label="Record actions"><Button>Save</Button><ButtonGroupSeparator /><Button>Close</Button></ButtonGroup> },
      { title: "Split", code: '<ButtonGroup aria-label="Publish actions">\n  <Button variant="outline">Publish</Button>\n  <DropdownMenu>\n    <DropdownMenuTrigger class={buttonVariants({ variant: "outline", size: "icon" })} aria-label="More publish actions"><Ellipsis /></DropdownMenuTrigger>\n    <DropdownMenuContent>...</DropdownMenuContent>\n  </DropdownMenu>\n</ButtonGroup>', render: () => <ButtonGroup aria-label="Publish actions"><Button variant="outline">Publish</Button><DropdownMenu><DropdownMenuTrigger class={buttonVariants({ variant: "outline", size: "icon" })} aria-label="More publish actions"><Ellipsis /></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>Schedule publish</DropdownMenuItem><DropdownMenuItem>Save draft</DropdownMenuItem></DropdownMenuContent></DropdownMenu></ButtonGroup> },
      { title: "Input", code: '<ButtonGroup aria-label="Amount" class="w-full max-w-xs">\n  <ButtonGroupText asChild><label for="amount">USD</label></ButtonGroupText>\n  <Input id="amount" type="number" placeholder="0.00" />\n</ButtonGroup>', render: () => <ButtonGroup aria-label="Amount" class="w-full max-w-xs"><ButtonGroupText asChild><label for="grouped-amount">USD</label></ButtonGroupText><Input id="grouped-amount" type="number" placeholder="0.00" /></ButtonGroup> },
      { title: "Input Group", code: '<ButtonGroup aria-label="Search actions" class="w-full max-w-xs">\n  <InputGroup><InputGroupInput type="search" aria-label="Search" placeholder="Search..." /></InputGroup>\n  <Button variant="outline">Search</Button>\n</ButtonGroup>', render: () => <ButtonGroup aria-label="Search actions" class="w-full max-w-xs"><InputGroup><InputGroupInput type="search" aria-label="Search" placeholder="Search..." /></InputGroup><Button variant="outline">Search</Button></ButtonGroup> },
      { title: "Dropdown Menu", code: '<ButtonGroup aria-label="Mail actions">\n  <Button variant="outline">Archive</Button>\n  <DropdownMenu>...</DropdownMenu>\n</ButtonGroup>', render: MailActions },
      { title: "Select", code: '<ButtonGroup aria-label="Message recipient" class="w-full max-w-xs">\n  <NativeSelect aria-label="Contact method">\n    <NativeSelectOption value="email">Email</NativeSelectOption>\n    <NativeSelectOption value="phone">Phone</NativeSelectOption>\n  </NativeSelect>\n  <Input aria-label="Recipient" placeholder="Name or address" />\n</ButtonGroup>', render: () => <ButtonGroup aria-label="Message recipient" class="w-full max-w-xs"><NativeSelect aria-label="Contact method"><NativeSelectOption value="email">Email</NativeSelectOption><NativeSelectOption value="phone">Phone</NativeSelectOption></NativeSelect><Input aria-label="Recipient" placeholder="Name or address" /></ButtonGroup> },
      { title: "Popover", code: '<ButtonGroup aria-label="Share actions">\n  <Button variant="outline">Share</Button>\n  <Popover>\n    <PopoverTrigger class={buttonVariants({ variant: "outline", size: "icon" })} aria-label="Share settings"><Ellipsis /></PopoverTrigger>\n    <PopoverContent>...</PopoverContent>\n  </Popover>\n</ButtonGroup>', render: () => <ButtonGroup aria-label="Share actions"><Button variant="outline">Share</Button><Popover><PopoverTrigger class={buttonVariants({ variant: "outline", size: "icon" })} aria-label="Share settings"><Ellipsis /></PopoverTrigger><PopoverContent align="end"><Input aria-label="Invite email" type="email" placeholder="Email address" /></PopoverContent></Popover></ButtonGroup> },
      { title: "RTL", code: '<div dir="rtl"><ButtonGroup aria-label="إجراءات الرسائل">...</ButtonGroup></div>', render: () => <div dir="rtl"><ButtonGroup aria-label="إجراءات الرسائل"><Button variant="outline">أرشفة</Button><Button variant="outline">إبلاغ</Button></ButtonGroup></div> },
    ],
    api: [
      { title: "ButtonGroup", description: "Groups adjacent controls.", rows: [["orientation", '"horizontal" | "vertical"', '"horizontal"'], ["aria-label", "string", "-"]] },
      { title: "ButtonGroupSeparator", description: "Separates adjacent controls in the group.", rows: [["orientation", '"horizontal" | "vertical"', '"vertical"'], ["decorative", "boolean", "true"]] },
      { title: "ButtonGroupText", description: "Adds text or an icon to a group. Use asChild to render a label.", rows: [["asChild", "boolean", "false"]] },
    ],
  },
  {
    slug: "empty", title: "Empty", category: "Display",
    description: "Displays a message and actions when no content is available.", exportName: "Empty", preview: () => <EmptyProjects />,
    parts: ["Empty", "EmptyHeader", "EmptyMedia", "EmptyTitle", "EmptyDescription", "EmptyContent"],
    examples: [
      { title: "Outline", code: '<Empty class="border"><EmptyHeader>...</EmptyHeader></Empty>', render: () => <Empty class="border"><EmptyHeader><EmptyMedia variant="icon"><Terminal aria-hidden="true" /></EmptyMedia><EmptyTitle>Cloud Storage Empty</EmptyTitle><EmptyDescription>Upload files to your cloud storage to access them anywhere.</EmptyDescription></EmptyHeader><EmptyContent><Button type="button" variant="outline">Upload Files</Button></EmptyContent></Empty> },
      { title: "Background", code: '<Empty class="bg-muted/50"><EmptyHeader>...</EmptyHeader></Empty>', render: () => <Empty class="min-h-64 bg-muted/50"><EmptyHeader><EmptyMedia variant="icon"><Info aria-hidden="true" /></EmptyMedia><EmptyTitle>No Notifications</EmptyTitle><EmptyDescription>You are all caught up. New notifications will appear here.</EmptyDescription></EmptyHeader><EmptyContent><Button type="button" variant="outline">Refresh</Button></EmptyContent></Empty> },
      { title: "Avatar", code: '<EmptyMedia><Avatar><AvatarFallback>JD</AvatarFallback></Avatar></EmptyMedia>', render: () => <Empty><EmptyHeader><EmptyMedia><Avatar><AvatarFallback>JD</AvatarFallback></Avatar></EmptyMedia><EmptyTitle>No activity yet</EmptyTitle><EmptyDescription>Updates from this person will appear here.</EmptyDescription></EmptyHeader></Empty> },
      { title: "Avatar Group", code: '<EmptyMedia><div class="flex [&>*+*]:-ms-2">...</div></EmptyMedia>', render: () => <Empty><EmptyHeader><EmptyMedia><div class="flex [&>*+*]:-ms-2">{["JD", "AC", "LM"].map((name) => <Avatar key={name} class="ring-2 ring-background"><AvatarFallback>{name}</AvatarFallback></Avatar>)}</div></EmptyMedia><EmptyTitle>No team members</EmptyTitle><EmptyDescription>Invite someone to join your project.</EmptyDescription></EmptyHeader></Empty> },
      { title: "InputGroup", code: '<EmptyContent>\n  <InputGroup><InputGroupInput aria-label="Search" /></InputGroup>\n</EmptyContent>', render: () => <Empty><EmptyHeader><EmptyMedia variant="icon"><Search /></EmptyMedia><EmptyTitle>No results found</EmptyTitle><EmptyDescription>Try a different search.</EmptyDescription></EmptyHeader><EmptyContent><SearchField /></EmptyContent></Empty> },
      { title: "RTL", code: '<div dir="rtl"><Empty>...</Empty></div>', render: () => <div dir="rtl" class="w-full"><Empty><EmptyHeader><EmptyMedia variant="icon"><Terminal aria-hidden="true" /></EmptyMedia><EmptyTitle>لا توجد مشاريع</EmptyTitle><EmptyDescription>أنشئ مشروعًا للبدء.</EmptyDescription></EmptyHeader><EmptyContent><Button type="button">إنشاء مشروع</Button></EmptyContent></Empty></div> },
    ],
    api: [
      { title: "Empty", description: "Lays out the empty state.", rows: [] },
      { title: "EmptyHeader", description: "Groups the media, title, and description.", rows: [] },
      { title: "EmptyMedia", description: "Displays an icon, image, or avatar.", rows: [["variant", '"default" | "icon"', '"default"']] },
      { title: "EmptyTitle", description: "Names the empty state.", rows: [["as", '"h2" | "h3" | "h4" | "h5" | "h6"', '"h3"']] },
      { title: "EmptyDescription", description: "Explains why no content is available.", rows: [] },
      { title: "EmptyContent", description: "Contains actions or other content.", rows: [] },
    ],
  },
  {
    slug: "input-group", title: "Input Group", category: "Input",
    description: "Adds text, actions, or icons to an input or text area.", exportName: "InputGroup", preview: InputGroupDemo,
    parts: ["InputGroup", "InputGroupAddon", "InputGroupButton", "InputGroupText", "InputGroupInput", "InputGroupTextarea"],
    overview: [["Align", "Use inline-start and inline-end to place an add-on beside the control. Use block-start and block-end to place it above or below."]],
    examples: [
      { title: "Inline Start", code: '<InputGroupAddon align="inline-start"><Search /></InputGroupAddon>', render: () => <SearchField /> },
      { title: "Inline End", code: '<InputGroupAddon align="inline-end">12 results</InputGroupAddon>', render: () => <SearchField end="12 results" /> },
      { title: "Block Start", code: '<InputGroupAddon align="block-start"><label for="subject">Subject</label></InputGroupAddon>', render: () => <InputGroup><InputGroupInput id="grouped-subject" placeholder="Update for Monday" /><InputGroupAddon align="block-start"><label for="grouped-subject">Subject</label></InputGroupAddon></InputGroup> },
      { title: "Block End", code: '<InputGroupAddon align="block-end"><InputGroupButton>Attach</InputGroupButton></InputGroupAddon>', render: Composer },
      { title: "Icon", code: '<InputGroupAddon aria-hidden="true"><Search /></InputGroupAddon>', render: () => <SearchField /> },
      { title: "Text", code: '<InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>', render: () => <InputGroup><InputGroupInput aria-label="Website" placeholder="example.com" /><InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon></InputGroup> },
      { title: "Button", code: '<InputGroupAddon align="inline-end"><InputGroupButton>Go</InputGroupButton></InputGroupAddon>', render: () => <SearchField end={<InputGroupButton>Go</InputGroupButton>} /> },
      { title: "Kbd", code: '<InputGroupAddon align="inline-end"><Kbd>⌘ K</Kbd></InputGroupAddon>', render: () => <SearchField end={<Kbd>⌘ K</Kbd>} /> },
      { title: "Dropdown", code: '<InputGroupAddon align="block-end"><DropdownMenu>...</DropdownMenu></InputGroupAddon>', render: Composer },
      { title: "Spinner", code: '<InputGroupAddon align="inline-end"><Spinner aria-label="Searching" class="size-4" /></InputGroupAddon>', render: () => <SearchField end={<Spinner aria-label="Searching" class="size-4" />} /> },
      { title: "Textarea", code: '<InputGroup><InputGroupTextarea aria-label="Message" /></InputGroup>', render: Composer },
      { title: "Number Input", code: '<InputGroup>\n  <InputGroupInput aria-label="Quantity" type="number" />\n  <InputGroupAddon align="inline-end">units</InputGroupAddon>\n</InputGroup>', render: () => <InputGroup><InputGroupInput aria-label="Quantity" type="number" /><InputGroupAddon align="inline-end">units</InputGroupAddon></InputGroup> },
      { title: "RTL", code: '<div dir="rtl"><InputGroup><InputGroupInput aria-label="بحث" />...</InputGroup></div>', render: () => <div dir="rtl"><InputGroup><InputGroupInput aria-label="بحث" placeholder="بحث..." /><InputGroupAddon aria-hidden="true"><Search /></InputGroupAddon><InputGroupAddon align="inline-end">١٢ نتيجة</InputGroupAddon></InputGroup></div> },
    ],
    api: [
      { title: "InputGroup", description: "Groups a native control and its add-ons.", rows: [["aria-label", "string", "-"]] },
      { title: "InputGroupAddon", description: "Positions content next to the control.", rows: [["align", '"inline-start" | "inline-end" | "block-start" | "block-end"', '"inline-start"']] },
      { title: "InputGroupButton", description: "Adds a button without submitting the form by default.", rows: [["variant", "ButtonProps['variant']", '"ghost"'], ["size", '"xs" | "sm" | "icon-xs" | "icon-sm"', '"xs"'], ["type", '"button" | "submit" | "reset"', '"button"']] },
      { title: "InputGroupInput", description: "Accepts native input props.", rows: [["type", "HTML input type", '"text"']] },
      { title: "InputGroupTextarea", description: "Accepts native text area props.", rows: [["rows", "number", "-"]] },
      { title: "InputGroupText", description: "Displays text within an add-on.", rows: [] },
    ],
  },
  {
    slug: "item", title: "Item", category: "Display",
    description: "Combines content, media, and actions in one row.", exportName: "Item", preview: ItemDemo,
    parts: ["Item", "ItemGroup", "ItemSeparator", "ItemMedia", "ItemContent", "ItemTitle", "ItemDescription", "ItemActions", "ItemHeader", "ItemFooter"],
    overview: [["Item vs Field", "Use Item for content and its actions. Use Field for form inputs and their labels or errors."]],
    examples: [
      { title: "Variant", code: '<Item variant="outline"><ItemContent><ItemTitle>Outline</ItemTitle></ItemContent></Item>', render: () => <ItemGroup>{(["default", "outline", "muted"] as const).map((variant) => <Item key={variant} role="listitem" variant={variant}><ItemContent><ItemTitle class="capitalize">{variant}</ItemTitle></ItemContent></Item>)}</ItemGroup> },
      { title: "Size", code: '<Item size="sm"><ItemContent><ItemTitle>Small item</ItemTitle></ItemContent></Item>', render: () => <ItemGroup>{(["default", "sm", "xs"] as const).map((size) => <Item key={size} role="listitem" size={size} variant="outline"><ItemContent><ItemTitle>{size}</ItemTitle><ItemDescription>Use a smaller size in lists with less space.</ItemDescription></ItemContent></Item>)}</ItemGroup> },
      { title: "Icon", code: '<ItemMedia variant="icon"><CheckCircle /></ItemMedia>', render: ItemDemo },
      { title: "Avatar", code: '<ItemMedia><Avatar><AvatarFallback>JD</AvatarFallback></Avatar></ItemMedia>', render: () => <Item variant="outline"><ItemMedia><Avatar><AvatarFallback>JD</AvatarFallback></Avatar></ItemMedia><ItemContent><ItemTitle>Jordan Diaz</ItemTitle><ItemDescription>Project member</ItemDescription></ItemContent></Item> },
      { title: "Image", code: '<ItemMedia variant="image"><img src="/favicon.svg" alt="" /></ItemMedia>', render: () => <Item variant="outline"><ItemMedia variant="image"><img src="/favicon.svg" alt="" /></ItemMedia><ItemContent><ItemTitle>Design system</ItemTitle><ItemDescription>Project image</ItemDescription></ItemContent></Item> },
      { title: "Group", code: '<ItemGroup><Item role="listitem">...</Item><ItemSeparator /><Item role="listitem">...</Item></ItemGroup>', render: () => <ItemGroup><Item role="listitem"><ItemContent><ItemTitle>Project settings</ItemTitle></ItemContent></Item><ItemSeparator /><Item role="listitem"><ItemContent><ItemTitle>Member settings</ItemTitle></ItemContent></Item></ItemGroup> },
      { title: "Header", code: '<Item><ItemHeader>File</ItemHeader><ItemContent>...</ItemContent><ItemFooter>Updated today</ItemFooter></Item>', render: () => <Item variant="outline"><ItemHeader class="text-muted-foreground">File</ItemHeader><ItemContent><ItemTitle>Design notes</ItemTitle><ItemDescription>Project files</ItemDescription></ItemContent><ItemFooter class="text-xs text-muted-foreground">Updated today</ItemFooter></Item> },
      { title: "Link", code: '<Item asChild><a href="/docs"><ItemContent><ItemTitle>Read the docs</ItemTitle></ItemContent></a></Item>', render: () => <Item asChild variant="outline"><a href="/docs"><ItemContent><ItemTitle>Read the docs</ItemTitle></ItemContent><ChevronRight aria-hidden="true" class="size-4" /></a></Item> },
      { title: "Dropdown", code: '<DropdownMenuContent><DropdownMenuItem><ItemTitle>Edit</ItemTitle></DropdownMenuItem></DropdownMenuContent>', render: () => <DropdownMenu><DropdownMenuTrigger>File actions</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem><ItemTitle>Edit</ItemTitle></DropdownMenuItem><DropdownMenuItem><ItemTitle>Copy</ItemTitle></DropdownMenuItem></DropdownMenuContent></DropdownMenu> },
      { title: "RTL", code: '<div dir="rtl"><Item variant="outline">...</Item></div>', render: () => <div dir="rtl"><Item variant="outline"><ItemContent><ItemTitle>الإعدادات</ItemTitle><ItemDescription>إعدادات المشروع</ItemDescription></ItemContent><ItemActions><ChevronRight class="size-4 rotate-180" aria-hidden="true" /></ItemActions></Item></div> },
    ],
    api: [
      { title: "Item", description: "Provides the main row.", rows: [["variant", '"default" | "outline" | "muted"', '"default"'], ["size", '"default" | "sm" | "xs"', '"default"'], ["asChild", "boolean", "false"]] },
      { title: "ItemGroup", description: "Groups rows. Set role to listitem on each Item.", rows: [] },
      { title: "ItemSeparator", description: "Separates rows.", rows: [["decorative", "boolean", "true"]] },
      { title: "ItemMedia", description: "Contains the icon, avatar, or image.", rows: [["variant", '"default" | "icon" | "image"', '"default"']] },
      { title: "ItemContent", description: "Contains the title and description.", rows: [] },
      { title: "ItemTitle", description: "Names the item.", rows: [] },
      { title: "ItemDescription", description: "Provides more information about the item.", rows: [] },
      { title: "ItemActions", description: "Contains row actions.", rows: [] },
      { title: "ItemHeader", description: "Adds a full-width header.", rows: [] },
      { title: "ItemFooter", description: "Adds a full-width footer.", rows: [] },
    ],
  },
];

const sectionId = (title: string) => title.toLowerCase().replaceAll(" ", "-");

function CompactPage({ entry }: { entry: Entry }) {
  const { slug, title, description, parts, overview = [], examples, api } = entry;
  const exampleCode = snippets[slug];
  return (
    <ComponentPageLayout slug={slug} title={title} description={description}
      sections={["Installation", "Usage", "Composition", ...overview.map(([heading]) => heading), ...examples.map(({ title }) => title), "API Reference", ...api.map(({ title }) => title)]}
      previewCode={exampleCode} preview={entry.preview()}>
      <SectionHeading id="usage">Usage</SectionHeading>
      <CodeBlock code={`import { ${parts.join(", ")} } from "@/components/ui/${slug}";\n\n${exampleCode}`} copyable variant="muted" />
      <SectionHeading id="composition">Composition</SectionHeading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Use the parts below to compose {title.toLowerCase()}.</p>
      <CodeBlock code={parts.map((part) => `<${part} />`).join("\n")} variant="muted" />
      {overview.map(([heading, body]) => <section key={heading}><SectionHeading id={sectionId(heading)}>{heading}</SectionHeading><p class="pt-2 text-sm leading-6 text-muted-foreground">{body}</p></section>)}
      {examples.map((example) => <section key={example.title}><SectionHeading id={sectionId(example.title)}>{example.title}</SectionHeading><Preview code={example.code} className="mt-3"><div class="flex w-full max-w-md justify-center">{example.render()}</div></Preview></section>)}
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      {api.map((part) => <ApiSection key={part.title} id={sectionId(part.title)} {...part} rows={part.rows.length ? part.rows : [["class", "string", "-"]]} />)}
    </ComponentPageLayout>
  );
}

export const compactComponentDocs: readonly ComponentDoc[] = entries.map((entry) => ({
  slug: entry.slug, title: entry.title, description: entry.description, category: entry.category,
  exportName: entry.exportName, preview: entry.preview, code: snippets[entry.slug],
  ...(entry.slug === "empty" ? { mini: () => <Empty><EmptyHeader><EmptyTitle>No projects</EmptyTitle><EmptyDescription>Create a project to get started.</EmptyDescription></EmptyHeader></Empty> } : {}),
}));

export const compactComponentPages: Record<string, () => JSX.Element> = Object.fromEntries(
  entries.map((entry) => [entry.slug, () => <CompactPage entry={entry} />]),
);
