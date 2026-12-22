import { createSpecimenDocs } from "../pages/component-pages/create-specimens";
import { powerUsageDoc } from "../pages/component-pages/power-usage";
import { blockPreviewDoc } from "../pages/component-pages/block-preview";
import { presetPickerDoc } from "../pages/component-pages/preset-picker";
import { designerControlsDocs } from "../pages/component-pages/designer-controls";
import { portfolioPreviewDoc } from "../pages/component-pages/portfolio-preview";
import { navigationBarDoc } from "../pages/component-pages/navigation-bar";
import { contextMenuDoc, menubarDoc } from "../pages/component-pages/menu-family";
import { docsControlsDoc } from "../pages/component-pages/docs-controls";
import { choiceOverlayDocs } from "../pages/component-pages/combobox-drawer";
import { navigationMenuDoc } from "../pages/component-pages/navigation-menu";
import { questionnaireDoc } from "../pages/component-pages/questionnaire";
import { messageScrollerDoc } from "../pages/component-pages/message-scroller";
import { sidebarDoc } from "../pages/component-pages/sidebar";
import { scrollDisplayDocs } from "../pages/component-pages/scroll-display";
import { dateComponentDocs } from "../pages/component-pages/dates";
import { dataTableDoc } from "../pages/component-pages/data-table";
import { traceDoc } from "../pages/component-pages/trace";
import { attachmentDoc, bubbleDoc, messageDoc } from "../pages/component-pages/conversation";
import { browserControlComponentDocs } from "../pages/component-pages/browser-controls";
import { compactComponentDocs } from "../pages/component-pages/compact";
import { markerDoc } from "../pages/component-pages/marker";
import { directionDoc } from "../pages/component-pages/direction";
import { nativeDisplayDocs } from "../pages/component-pages/native-display";
import { useSignal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
  Alert, AlertDescription, AlertTitle,
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
  Avatar, AvatarFallback, AvatarImage,
  Badge,
  Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
  Button,
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle,
  Chart,
  Checkbox,
  CopyButton, CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockFooter, CodeBlockHeader, CodeBlockLine, CodeBlockTitle,
  Collapsible, CollapsibleContent, CollapsibleTrigger,
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut,
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
  Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet,
  HoverCard, HoverCardContent, HoverCardTrigger,
  Input,
  Kbd,
  Label,
  NativeSelect, NativeSelectOption,
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious,
  Popover, PopoverContent, PopoverTrigger,
  Progress,
  RadioGroup, RadioGroupItem,
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
  Separator,
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger,
  Skeleton, Spinner,
  Slider,
  Switch,
  Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow,
  Tabs, TabsContent, TabsList, TabsTrigger,
  Textarea,
  Toggle,
  ToggleGroup, ToggleGroupItem,
  Tooltip, TooltipContent, TooltipTrigger,
  buttonVariants,
  toast,
} from "@preact-shad/ui";
import { Catalog, CheckCircle, ChevronDown, Info, type CatalogEntry } from "@preact-shad/ui";

export type ComponentDoc = CatalogEntry & {
  category: string;
  exportName: string;
  code?: string;
};

function Row({ children }: { children: ComponentChildren }) {
  return <div class="flex flex-wrap items-center gap-3">{children}</div>;
}

const catalogSample = [{ title: "Button", slug: "button", description: "Trigger an action.", preview: () => <Button>Save</Button> }];
const entries: ComponentDoc[] = [
  {
    slug: "catalog", title: "Catalog", category: "Documentation", exportName: "Catalog",
    description: "Filter a list of components and try their previews.",
    preview: () => <div class="w-full"><Catalog label="Examples" path="/docs/components" entries={catalogSample} /></div>,
    code: `import { Catalog } from "@/components/ui/catalog";
import { Button } from "@/components/ui/button";

const entries = [{ title: "Button", slug: "button", description: "Trigger an action.", preview: () => <Button>Save</Button> }];
<Catalog label="Examples" path="/docs/components" entries={entries} />`,
  },
  ...nativeDisplayDocs,
  ...compactComponentDocs,
  ...browserControlComponentDocs,
  ...dateComponentDocs,
  ...scrollDisplayDocs,
  ...choiceOverlayDocs,
  directionDoc,
  markerDoc,
  attachmentDoc,
  bubbleDoc,
  messageDoc,
  traceDoc,
  dataTableDoc,
  sidebarDoc,
  navigationMenuDoc,
  navigationBarDoc,
  portfolioPreviewDoc,
  ...designerControlsDocs,
  presetPickerDoc,
  blockPreviewDoc,
  powerUsageDoc,
  ...createSpecimenDocs,
  docsControlsDoc,
  contextMenuDoc,
  menubarDoc,
  questionnaireDoc,
  messageScrollerDoc,
  {
    slug: "accordion",
    title: "Accordion",
    category: "Disclosure",
    description: "A vertically stacked set of interactive headings that reveal content.",
    exportName: "Accordion",
    preview: () => (
      <Accordion type="single" class="w-full max-w-lg">
        <AccordionItem>
          <AccordionTrigger>Is it accessible?</AccordionTrigger>
          <AccordionContent>Yes. It uses native details and summary elements.</AccordionContent>
        </AccordionItem>
        <AccordionItem>
          <AccordionTrigger>Is it styled?</AccordionTrigger>
          <AccordionContent>Yes. Tailwind classes come from the theme tokens.</AccordionContent>
        </AccordionItem>
        <AccordionItem>
          <AccordionTrigger>Does it need a library?</AccordionTrigger>
          <AccordionContent>No. The browser does the work.</AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
  },
  {
    slug: "alert",
    title: "Alert",
    category: "Display",
    description: "Displays a callout for user attention.",
    exportName: "Alert",
    preview: () => (
      <div class="flex w-full max-w-lg flex-col gap-3">
        <Alert>
          <CheckCircle />
          <AlertTitle>Payment successful</AlertTitle>
          <AlertDescription>Your payment of $29.99 has been processed. A receipt has been sent to your email address.</AlertDescription>
        </Alert>
        <Alert>
          <Info />
          <AlertTitle>New feature available</AlertTitle>
          <AlertDescription>We've added dark mode support. You can enable it in your account settings.</AlertDescription>
        </Alert>
      </div>
    ),
  },
  {
    slug: "alert-dialog",
    title: "Alert Dialog",
    category: "Overlays",
    description: "A modal dialog that interrupts the user with important content and expects a response.",
    exportName: "AlertDialog",
    preview: () => (
      <AlertDialog>
        <AlertDialogTrigger variant="outline">Delete project</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => toast("Project deleted")}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ),
  },
  {
    slug: "avatar",
    title: "Avatar",
    category: "Display",
    description: "An image element with a fallback for representing the user.",
    exportName: "Avatar",
    preview: () => (
      <Row>
        <Avatar><AvatarImage src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%230f766e'/%3E%3Ctext x='16' y='21' font-size='14' fill='white' text-anchor='middle'%3EPS%3C/text%3E%3C/svg%3E" alt="preact-shad logo" /><AvatarFallback>PS</AvatarFallback></Avatar>
        <Avatar><AvatarFallback>AL</AvatarFallback></Avatar>
        <Avatar class="size-12"><AvatarFallback>Large</AvatarFallback></Avatar>
      </Row>
    ),
  },
  {
    slug: "badge",
    title: "Badge",
    category: "Display",
    description: "Displays a badge or a component that looks like a badge.",
    exportName: "Badge",
    preview: () => (
      <Row>
        <Badge>Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="destructive">Destructive</Badge>
        <Badge variant="ghost">Ghost</Badge>
        <Badge variant="link">Link</Badge>
      </Row>
    ),
  },
  {
    slug: "breadcrumb",
    title: "Breadcrumb",
    category: "Navigation",
    description: "Displays the path to the current resource using a hierarchy of links.",
    exportName: "Breadcrumb",
    preview: () => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbLink href="/docs/components">Components</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ),
  },
  {
    slug: "button",
    title: "Button",
    category: "Actions",
    description: "Displays a button or a component that looks like a button.",
    exportName: "Button",
    preview: () => (
      <div class="flex flex-col gap-4">
        <Row>
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
        </Row>
        <Row>
          <Button size="xs">Extra small</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Menu"><ChevronDown /></Button>
          <Button disabled>Disabled</Button>
        </Row>
      </div>
    ),
  },
  {
    slug: "card",
    title: "Card",
    category: "Display",
    description: "Displays a card with header, content, and footer.",
    exportName: "Card",
    preview: () => (
      <Card class="max-w-sm">
        <CardHeader>
          <CardTitle>Team plan</CardTitle>
          <CardDescription>Everything the team needs to ship.</CardDescription>
        </CardHeader>
        <CardContent><p class="text-sm text-muted-foreground">Unlimited projects, 10 members, and priority support.</p></CardContent>
        <CardFooter class="justify-between gap-2"><span class="text-sm font-medium">$24 / month</span><Button size="sm">Upgrade</Button></CardFooter>
      </Card>
    ),
  },
  {
    slug: "chart",
    title: "Chart",
    category: "Display",
    description: "A dependency-free SVG chart that accepts a signal of rows.",
    exportName: "Chart",
    preview: () => (
      <Chart
        class="w-full max-w-xl"
        data={[
          { month: "Jan", revenue: 120, users: 80 },
          { month: "Feb", revenue: 168, users: 96 },
          { month: "Mar", revenue: 142, users: 110 },
          { month: "Apr", revenue: 210, users: 130 },
          { month: "May", revenue: 188, users: 150 },
          { month: "Jun", revenue: 240, users: 172 },
        ]}
        xKey="month"
        series={[{ key: "revenue", label: "Revenue" }, { key: "users", label: "Users" }]}
        type="area"
      />
    ),
    code: 'import { Chart } from "@/components/ui/chart";\n\nconst data = signal([{ month: "Jan", revenue: 120 }]);\n\n<Chart data={data} xKey="month" series={[{ key: "revenue" }]} type="area" />',
  },
  {
    slug: "checkbox",
    title: "Checkbox",
    category: "Forms",
    description: "A control that allows the user to toggle between checked and not checked.",
    exportName: "Checkbox",
    preview: () => {
      const accepted = useSignal(true);
      return (
        <div class="flex items-center gap-2">
          <Checkbox id="docs-terms" checked={accepted} />
          <Label for="docs-terms">Accept terms ({accepted.value ? "checked" : "unchecked"})</Label>
        </div>
      );
    },
  },
  {
    slug: "copy-button",
    title: "Copy Button",
    category: "Display",
    description: "Copy text and announce the result. Use a label or an icon-only control.",
    exportName: "CopyButton",
    preview: () => <CopyButton label="Copy example" value="Example text" variant="outline" />,
    code: 'import { CopyButton } from "@/components/ui/copy-button";\n\n<CopyButton label="Copy example" value="Example text" />',
  },
  {
    slug: "code-block",
    title: "Code Block",
    category: "Content",
    description: "Displays code with line numbers, highlighted changes, and copy controls.",
    exportName: "CodeBlock",
    preview: () => (
      <CodeBlock class="w-full max-w-xl">
        <CodeBlockHeader>
          <CodeBlockTitle>greeting.ts</CodeBlockTitle>
          <CodeBlockActions><CodeBlockCopyButton value={'const greeting = "Hello, world!";\nconsole.log(greeting);'} /></CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers startLine={1} wrap class="px-4 py-3">
          <CodeBlockLine number={1}>const greeting = <span class="text-sky-300">"Hello, world!"</span>;</CodeBlockLine>
          <CodeBlockLine number={2} variant="added">console.log(greeting);</CodeBlockLine>
        </CodeBlockContent>
        <CodeBlockFooter>TypeScript · 2 lines</CodeBlockFooter>
      </CodeBlock>
    ),
    code: 'import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockFooter, CodeBlockHeader, CodeBlockLine, CodeBlockTitle } from "@/components/ui/code-block";\n\n<CodeBlock>\n  <CodeBlockHeader>\n    <CodeBlockTitle>greeting.ts</CodeBlockTitle>\n    <CodeBlockActions><CodeBlockCopyButton value={code} /></CodeBlockActions>\n  </CodeBlockHeader>\n  <CodeBlockContent lineNumbers startLine={1}>\n    <CodeBlockLine number={1}>const greeting = "Hello, world!";</CodeBlockLine>\n    <CodeBlockLine number={2} variant="added">console.log(greeting);</CodeBlockLine>\n  </CodeBlockContent>\n  <CodeBlockFooter>TypeScript · 2 lines</CodeBlockFooter>\n</CodeBlock>',
  },
  {
    slug: "collapsible",
    title: "Collapsible",
    category: "Disclosure",
    description: "An interactive component which expands and collapses content.",
    exportName: "Collapsible",
    preview: () => (
      <Collapsible defaultOpen class="w-full max-w-sm">
        <div class="flex items-center justify-between gap-4">
          <span class="text-sm font-medium">Order #4189</span>
          <CollapsibleTrigger class="rounded-md px-2 py-1 text-sm underline-offset-4 hover:underline">Toggle</CollapsibleTrigger>
        </div>
        <CollapsibleContent class="mt-2 rounded-md border p-3 text-sm text-muted-foreground">Shipped on March 4. Tracking number 1Z999AA10123456784.</CollapsibleContent>
      </Collapsible>
    ),
  },
  {
    slug: "command",
    title: "Command",
    category: "Overlays",
    description: "A fast, composable command menu.",
    exportName: "CommandDialog",
    preview: () => {
      const open = useSignal(false);
      return (
        <>
          <Button variant="outline" onClick={() => (open.value = true)}>Open command palette</Button>
          <CommandDialog open={open} title="Command menu" description="Search commands">
            <CommandInput placeholder="Type a command..." />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup heading="Suggestions">
                <CommandItem onSelect={() => { toast("Calendar"); open.value = false; }}>Calendar</CommandItem>
                <CommandItem onSelect={() => { toast("Search"); open.value = false; }}>Search</CommandItem>
                <CommandItem onSelect={() => { toast("Settings"); open.value = false; }}>Settings</CommandItem>
              </CommandGroup>
              <CommandGroup heading="Actions">
                <CommandItem onSelect={() => { toast("Profile"); open.value = false; }}>Profile<CommandShortcut>⇧P</CommandShortcut></CommandItem>
              </CommandGroup>
            </CommandList>
          </CommandDialog>
        </>
      );
    },
  },
  {
    slug: "dialog",
    title: "Dialog",
    category: "Overlays",
    description: "A window overlaid on the primary window, rendered in the top layer.",
    exportName: "Dialog",
    preview: () => (
      <Dialog>
        <DialogTrigger variant="outline">Open dialog</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>Make changes, then save.</DialogDescription>
          </DialogHeader>
          <div class="grid gap-2">
            <Label for="docs-dialog-name">Name</Label>
            <Input id="docs-dialog-name" defaultValue="Ada Lovelace" />
          </div>
          <DialogFooter><Button>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    ),
  },
  {
    slug: "dropdown-menu",
    title: "Dropdown Menu",
    category: "Overlays",
    description: "Displays a menu to the user, triggered by a button.",
    exportName: "DropdownMenu",
    preview: () => (
      <DropdownMenu>
        <DropdownMenuTrigger class={buttonVariants({ variant: "outline" })}>Open menu <ChevronDown /></DropdownMenuTrigger>
        <DropdownMenuContent align="start" class="w-52">
          <DropdownMenuLabel>My account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Profile</DropdownMenuItem>
          <DropdownMenuItem>Billing</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
  {
    slug: "field",
    title: "Field",
    category: "Forms",
    description: "Form field layout with labels, descriptions and errors.",
    exportName: "Field",
    preview: () => (
      <FieldSet class="w-full max-w-md">
        <FieldLegend>Profile</FieldLegend>
        <FieldGroup>
          <Field>
            <FieldLabel for="docs-field-name">Display name</FieldLabel>
            <Input id="docs-field-name" placeholder="Ada Lovelace" />
            <FieldDescription>Shown on your public profile.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel for="docs-field-email">Email</FieldLabel>
            <Input id="docs-field-email" type="email" aria-invalid placeholder="not-an-email" />
            <FieldError>Enter a valid email address.</FieldError>
          </Field>
        </FieldGroup>
      </FieldSet>
    ),
  },
  {
    slug: "hover-card",
    title: "Hover Card",
    category: "Overlays",
    description: "For sighted users to preview content behind a link.",
    exportName: "HoverCard",
    preview: () => (
      <HoverCard>
        <HoverCardTrigger href="#hover-card" class="text-sm font-medium underline underline-offset-4">@preact-shad</HoverCardTrigger>
        <HoverCardContent>
          <div class="flex gap-3">
            <Avatar><AvatarFallback>PS</AvatarFallback></Avatar>
            <div class="grid gap-1">
              <p class="text-sm font-medium">preact-shad</p>
              <p class="text-sm text-muted-foreground">UI components for Preact with signals.</p>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    ),
  },
  {
    slug: "input",
    title: "Input",
    category: "Forms",
    description: "Displays a form input field.",
    exportName: "Input",
    preview: () => (
      <div class="grid w-full max-w-sm gap-2">
        <Label for="docs-input">Email</Label>
        <Input id="docs-input" type="email" placeholder="Email" />
        <p class="text-sm text-muted-foreground">Enter your email address.</p>
      </div>
    ),
  },
  {
    slug: "label",
    title: "Label",
    category: "Forms",
    description: "Renders an accessible label associated with controls.",
    exportName: "Label",
    preview: () => (
      <div class="flex items-center gap-2">
        <Checkbox id="docs-label-check" />
        <Label for="docs-label-check">Accept terms and conditions</Label>
      </div>
    ),
  },
  {
    slug: "native-select",
    title: "Native Select",
    category: "Forms",
    description: "A styled native select element.",
    exportName: "NativeSelect",
    preview: () => (
      <div class="grid w-full max-w-xs gap-2">
        <Label for="docs-native">Fruit</Label>
        <NativeSelect id="docs-native">
          <NativeSelectOption value="apple">Apple</NativeSelectOption>
          <NativeSelectOption value="banana">Banana</NativeSelectOption>
          <NativeSelectOption value="cherry">Cherry</NativeSelectOption>
        </NativeSelect>
      </div>
    ),
  },
  {
    slug: "pagination",
    title: "Pagination",
    category: "Navigation",
    description: "Pagination with page navigation, next and previous links.",
    exportName: "Pagination",
    preview: () => (
      <Pagination>
        <PaginationContent>
          <PaginationItem><PaginationPrevious href="#pagination" /></PaginationItem>
          <PaginationItem><PaginationLink href="#pagination">1</PaginationLink></PaginationItem>
          <PaginationItem><PaginationLink href="#pagination" isActive>2</PaginationLink></PaginationItem>
          <PaginationItem><PaginationLink href="#pagination">3</PaginationLink></PaginationItem>
          <PaginationItem><PaginationEllipsis /></PaginationItem>
          <PaginationItem><PaginationNext href="#pagination" /></PaginationItem>
        </PaginationContent>
      </Pagination>
    ),
  },
  {
    slug: "popover",
    title: "Popover",
    category: "Overlays",
    description: "Displays rich content in a portal-like surface, triggered by a button.",
    exportName: "Popover",
    preview: () => (
      <Popover>
        <PopoverTrigger class={buttonVariants({ variant: "outline" })}>Dimensions</PopoverTrigger>
        <PopoverContent align="start" class="w-64">
          <div class="grid gap-2">
            <h4 class="font-medium leading-none">Size</h4>
            <p class="text-sm text-muted-foreground">Set the width and height.</p>
            <div class="grid grid-cols-2 gap-2">
              <Input aria-label="Width" defaultValue="320" />
              <Input aria-label="Height" defaultValue="180" />
            </div>
          </div>
        </PopoverContent>
      </Popover>
    ),
  },
  {
    slug: "progress",
    title: "Progress",
    category: "Display",
    description: "Displays an indicator showing the completion progress of a task.",
    exportName: "Progress",
    preview: () => (
      <div class="grid w-full max-w-sm gap-3">
        <Progress value={64} aria-label="Upload progress" />
        <Progress value={32} aria-label="Upload progress" />
      </div>
    ),
  },
  {
    slug: "radio-group",
    title: "Radio Group",
    category: "Forms",
    description: "A set of checkable buttons where no more than one can be checked at a time.",
    exportName: "RadioGroup",
    preview: () => {
      const plan = useSignal("pro");
      return (
        <RadioGroup value={plan} name="docs-plan" class="flex flex-wrap gap-4">
          {[["free", "Free"], ["pro", "Pro"], ["team", "Team"]].map(([value, label]) => (
            <div key={value} class="flex items-center gap-2">
              <RadioGroupItem value={value ?? ""} id={`docs-plan-${value}`} />
              <Label for={`docs-plan-${value}`}>{label}</Label>
            </div>
          ))}
        </RadioGroup>
      );
    },
  },
  {
    slug: "select",
    title: "Select",
    category: "Forms",
    description: "Displays a list of options for the user to pick from.",
    exportName: "Select",
    preview: () => {
      const fruit = useSignal("apple");
      return (
        <div class="flex flex-col gap-2">
          <Select value={fruit}>
            <SelectTrigger class="w-48" aria-label="Fruit"><SelectValue placeholder="Pick a fruit" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="apple">Apple</SelectItem>
              <SelectItem value="banana">Banana</SelectItem>
              <SelectItem value="blueberry">Blueberry</SelectItem>
              <SelectItem value="grapes" disabled>Grapes (out of stock)</SelectItem>
            </SelectContent>
          </Select>
          <p class="text-sm text-muted-foreground">Selected: {fruit.value}</p>
        </div>
      );
    },
  },
  {
    slug: "separator",
    title: "Separator",
    category: "Display",
    description: "Visually or semantically separates content.",
    exportName: "Separator",
    preview: () => (
      <div class="w-full max-w-sm">
        <div class="space-y-1"><h4 class="text-sm font-medium">preact-shad</h4><p class="text-sm text-muted-foreground">UI components for Preact.</p></div>
        <Separator class="my-4" />
        <div class="flex h-5 items-center gap-4 text-sm"><span>Docs</span><Separator orientation="vertical" /><span>Source</span><Separator orientation="vertical" /><span>License</span></div>
      </div>
    ),
  },
  {
    slug: "sheet",
    title: "Sheet",
    category: "Overlays",
    description: "Extends the dialog component to display content that complements the main content.",
    exportName: "Sheet",
    preview: () => (
      <Sheet>
        <SheetTrigger variant="outline">Open sheet</SheetTrigger>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>Narrow the results.</SheetDescription>
          </SheetHeader>
          <div class="grid gap-3">
            <Label for="docs-sheet-search">Search</Label>
            <Input id="docs-sheet-search" placeholder="Type a name" />
            <Button>Apply</Button>
          </div>
        </SheetContent>
      </Sheet>
    ),
  },
  {
    slug: "skeleton",
    title: "Skeleton",
    category: "Display",
    description: "Use to show a placeholder while content is loading.",
    exportName: "Skeleton",
    preview: () => (
      <div class="flex flex-col gap-5">
        <div class="flex items-center gap-3">
          <Skeleton class="size-10 rounded-full" />
          <div class="flex flex-col gap-2"><Skeleton class="h-4 w-48" /><Skeleton class="h-4 w-32" /></div>
        </div>
        <Row><Spinner /><span class="text-sm text-muted-foreground">Loading</span><Kbd>Ctrl</Kbd><Kbd>K</Kbd></Row>
      </div>
    ),
  },
  {
    slug: "slider",
    title: "Slider",
    category: "Forms",
    description: "An input where the user selects a value from within a given range.",
    exportName: "Slider",
    preview: () => {
      const volume = useSignal(40);
      return (
        <div class="flex w-full max-w-sm flex-col gap-2">
          <Label for="docs-volume">Volume: {volume.value}</Label>
          <Slider id="docs-volume" value={volume} min={0} max={100} />
        </div>
      );
    },
  },
  {
    slug: "toast",
    title: "Toast",
    category: "Overlays",
    description: "An opinionated toast component with a signal store.",
    exportName: "Toaster",
    preview: () => (
      <Row>
        <Button variant="outline" onClick={() => toast({ title: "Saved", description: "Your changes were saved." })}>Show toast</Button>
        <Button variant="outline" onClick={() => toast({ title: "Deleted", description: "The file was deleted.", variant: "destructive" })}>Destructive toast</Button>
      </Row>
    ),
    code: 'import { Toaster, toast } from "@/components/ui/toast";\n\n<Toaster />\n\ntoast({ title: "Saved", description: "Your changes were saved." });',
  },
  {
    slug: "switch",
    title: "Switch",
    category: "Forms",
    description: "A control that allows the user to toggle between on and off.",
    exportName: "Switch",
    preview: () => {
      const enabled = useSignal(false);
      return (
        <div class="flex items-center gap-2">
          <Switch id="docs-switch" checked={enabled} />
          <Label for="docs-switch">Notifications ({enabled.value ? "on" : "off"})</Label>
        </div>
      );
    },
  },
  {
    slug: "table",
    title: "Table",
    category: "Display",
    description: "A responsive table component.",
    exportName: "Table",
    preview: () => (
      <Table>
        <TableCaption>Recent invoices.</TableCaption>
        <TableHeader>
          <TableRow><TableHead class="w-24">Invoice</TableHead><TableHead>Status</TableHead><TableHead>Method</TableHead><TableHead class="text-right">Amount</TableHead></TableRow>
        </TableHeader>
        <TableBody>
          {[["INV-001", "Paid", "Card", "$120.00"], ["INV-002", "Pending", "Bank", "$80.00"], ["INV-003", "Unpaid", "Cash", "$32.50"]].map((row) => (
            <TableRow key={row[0]}>
              <TableCell class="font-medium">{row[0]}</TableCell>
              <TableCell><Badge variant={row[1] === "Paid" ? "secondary" : "outline"}>{row[1]}</Badge></TableCell>
              <TableCell>{row[2]}</TableCell>
              <TableCell class="text-right">{row[3]}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    ),
  },
  {
    slug: "tabs",
    title: "Tabs",
    category: "Navigation",
    description: "A set of layered sections of content, known as tab panels.",
    exportName: "Tabs",
    preview: () => {
      const tab = useSignal("overview");
      return (
        <Tabs value={tab} class="w-full max-w-md">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" class="rounded-md border p-4 text-sm">Overview panel. The active tab is a signal.</TabsContent>
          <TabsContent value="activity" class="rounded-md border p-4 text-sm">Activity panel.</TabsContent>
          <TabsContent value="settings" class="rounded-md border p-4 text-sm">Settings panel.</TabsContent>
        </Tabs>
      );
    },
  },
  {
    slug: "textarea",
    title: "Textarea",
    category: "Forms",
    description: "Displays a form textarea.",
    exportName: "Textarea",
    preview: () => (
      <div class="grid w-full max-w-sm gap-2">
        <Label for="docs-message">Message</Label>
        <Textarea id="docs-message" placeholder="How can we help?" />
      </div>
    ),
  },
  {
    slug: "toggle",
    title: "Toggle",
    category: "Actions",
    description: "A two-state button that can be either on or off.",
    exportName: "Toggle",
    preview: () => {
      const bold = useSignal(true);
      return <Toggle pressed={bold} aria-label="Toggle bold">Bold</Toggle>;
    },
  },
  {
    slug: "toggle-group",
    title: "Toggle Group",
    category: "Actions",
    description: "A set of two-state buttons that can be toggled on or off.",
    exportName: "ToggleGroup",
    preview: () => {
      const formats = useSignal<string[]>(["bold"]);
      return (
        <ToggleGroup type="multiple" value={formats.value} onValueChange={(value) => { formats.value = Array.isArray(value) ? value : [value]; }}>
          <ToggleGroupItem value="bold" aria-label="Bold">B</ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="Italic">I</ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label="Underline">U</ToggleGroupItem>
        </ToggleGroup>
      );
    },
  },
  {
    slug: "tooltip",
    title: "Tooltip",
    category: "Overlays",
    description: "A popup that displays information related to an element on hover or focus.",
    exportName: "Tooltip",
    preview: () => (
      <Tooltip>
        <TooltipTrigger class={buttonVariants({ variant: "outline" })}>Hover me</TooltipTrigger>
        <TooltipContent>This is a tooltip.</TooltipContent>
      </Tooltip>
    ),
  },
];

export const DOCS: readonly ComponentDoc[] = entries.sort((a, b) => a.title.localeCompare(b.title));

export function getDoc(slug: string): ComponentDoc | undefined {
  return DOCS.find((doc) => doc.slug === slug);
}

export function docCode(doc: ComponentDoc): string {
  if (doc.code !== undefined) return doc.code;
  return `import { ${doc.exportName} } from "@/components/ui/${doc.slug}";\n\nexport function Example() {\n  return <${doc.exportName} />;\n}`;
}

export const CATEGORIES = [...new Set(DOCS.map((doc) => doc.category))];

