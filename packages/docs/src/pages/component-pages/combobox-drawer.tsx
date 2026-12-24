import { useComputed, useSignal } from "@preact/signals";
import type { ComponentChildren, JSX } from "preact";
import { useId } from "preact/hooks";
import {
  Button,
  CodeBlock,
  Combobox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  Progress,
} from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { Preview, SectionHeading } from "../../site/page";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";

const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"] as const;
const fruits = [
  { label: "Apple", group: "Fruit" },
  { label: "Banana", group: "Fruit" },
  { label: "Blueberry", group: "Fruit" },
  { label: "Carrot", group: "Vegetables" },
  { label: "Broccoli", group: "Vegetables" },
  { label: "Spinach", group: "Vegetables" },
];

function FrameworkPicker() {
  return <Combobox class="w-52" items={frameworks} placeholder="Select a framework" />;
}

export function ResourcePicker() {
  const query = useSignal("");
  const chosen = useSignal("");
  const items = [
    { title: "Getting started", group: "Guides", url: "https://example.org/start" },
    { title: "Writing", group: "Guides", url: "https://example.org/write" },
    { title: "Calendar", group: "Tools", url: "https://example.org/calendar" },
  ];
  return (
    <div class="grid w-full max-w-sm gap-2">
      <Combobox
        items={items}
        query={query}
        showCategories
        autoHighlight
        placeholder="Search or paste an HTTPS URL"
        groupBy={(item) => item.group}
        itemToString={(item) => item.title}
        itemToKey={(item) => item.url}
        filter={(item, text) => (item.title + " " + item.url).toLowerCase().includes(text)}
        createItem={(url) => (/^https:\/\//i.test(url) && URL.canParse(url) ? { title: "Use this link", group: "", url } : undefined)}
        renderItem={(item) => (
          <>
            {item.title}
            <small class="block truncate text-muted-foreground">{item.url}</small>
          </>
        )}
        onValueChange={(item) => (chosen.value = item?.url ?? "")}
      />
      <output class="truncate text-xs text-muted-foreground">{chosen}</output>
    </div>
  );
}

function StyledItems() {
  const items = [
    { name: "Sophie Martin", email: "sophie@example.com", initials: "SM" },
    { name: "Alex Chen", email: "alex@example.com", initials: "AC" },
    { name: "Sam Patel", email: "sam@example.com", initials: "SP" },
  ];
  return (
    <Combobox
      class="w-64"
      items={items}
      placeholder="Select a teammate"
      itemToString={(person) => person.name}
      itemToKey={(person) => person.email}
      renderItem={(person) => (
        <span class="flex items-center gap-2">
          <span aria-hidden="true" class="grid size-7 place-items-center rounded-full bg-muted text-xs">
            {person.initials}
          </span>
          <span class="flex min-w-0 flex-col">
            <span>{person.name}</span>
            <span class="truncate text-xs text-muted-foreground">{person.email}</span>
          </span>
        </span>
      )}
    />
  );
}

function LabelledCombobox({ invalid = false }: { invalid?: boolean } = {}) {
  const id = useId();
  return (
    <Field class="max-w-64" data-invalid={invalid || undefined}>
      <FieldLabel htmlFor={id}>Framework</FieldLabel>
      <Combobox items={frameworks} placeholder="Select a framework" inputProps={{ id, "aria-invalid": invalid, ...(invalid ? { "aria-describedby": `${id}-error` } : {}) }} />
      {invalid ? <FieldError id={`${id}-error`}>Choose a framework to continue.</FieldError> : <FieldDescription>Choose the framework for this project.</FieldDescription>}
    </Field>
  );
}

function GoalDrawer() {
  const goal = useSignal(350);
  const minimum = useComputed(() => goal.value <= 200);
  const maximum = useComputed(() => goal.value >= 500);
  return (
    <Drawer showSwipeHandle>
      <DrawerTrigger variant="outline">Open Drawer</DrawerTrigger>
      <DrawerContent class="max-w-sm">
        <DrawerHeader>
          <DrawerTitle>Move Goal</DrawerTitle>
          <DrawerDescription>Set your daily activity goal.</DrawerDescription>
        </DrawerHeader>
        <div class="flex flex-col items-center gap-3 p-4">
          <div class="flex w-full items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              class="rounded-full"
              aria-label="Decrease goal"
              disabled={minimum}
              onClick={() => {
                goal.value -= 10;
              }}
            >
              −
            </Button>
            <div class="min-w-0 flex-1 text-center">
              <output class="text-5xl font-bold tabular-nums">{goal}</output>
              <p class="text-xs tracking-wide text-muted-foreground uppercase">Calories per day</p>
            </div>
            <Button
              variant="outline"
              size="icon"
              class="rounded-full"
              aria-label="Increase goal"
              disabled={maximum}
              onClick={() => {
                goal.value += 10;
              }}
            >
              +
            </Button>
          </div>
          <Progress value={goal} max={500} aria-label="Daily activity goal" />
        </div>
        <DrawerFooter>
          <DrawerClose variant="default">Submit</DrawerClose>
          <DrawerClose>Cancel</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function DrawerExample({
  swipeDirection = "down",
  showSwipeHandle = false,
  modal = true,
  snap = false,
}: { swipeDirection?: "down" | "up" | "left" | "right"; showSwipeHandle?: boolean; modal?: boolean; snap?: boolean } = {}) {
  return (
    <Drawer swipeDirection={swipeDirection} showSwipeHandle={showSwipeHandle} modal={modal} {...(snap ? { snapPoints: [0.3, 0.55, 0.8] } : {})}>
      <DrawerTrigger variant="outline">{snap ? "Open Snap Drawer" : !modal ? "Open Non-modal Drawer" : `Open ${swipeDirection}`}</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{snap ? "Resize drawer" : "Drawer settings"}</DrawerTitle>
          <DrawerDescription>
            {snap
              ? "Drag the handle or use arrow keys to change the height."
              : !modal
                ? "You can still use the page while this drawer is open."
                : "Review the drawer position and content."}
          </DrawerDescription>
        </DrawerHeader>
        <div class="flex-1 px-4 py-6 text-sm text-muted-foreground">Drawer content</div>
        <DrawerFooter>
          <DrawerClose>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function NestedDrawers() {
  return (
    <Drawer>
      <DrawerTrigger variant="outline">Open Parent Drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Parent drawer</DrawerTitle>
          <DrawerDescription>Open a second drawer over this one.</DrawerDescription>
        </DrawerHeader>
        <div class="p-4">
          <Drawer showSwipeHandle>
            <DrawerTrigger>Open Nested Drawer</DrawerTrigger>
            <DrawerContent class="max-w-sm">
              <DrawerHeader>
                <DrawerTitle>Nested drawer</DrawerTitle>
                <DrawerDescription>Close this drawer to return to its parent.</DrawerDescription>
              </DrawerHeader>
              <DrawerFooter>
                <DrawerClose>Close Nested Drawer</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </div>
        <DrawerFooter>
          <DrawerClose>Close Parent Drawer</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function ProfileInput() {
  const id = useId();
  return (
    <Field>
      <FieldLabel htmlFor={id}>Name</FieldLabel>
      <Input id={id} defaultValue="Jordan Lee" autoComplete="off" />
    </Field>
  );
}

function ResponsiveProfile() {
  return (
    <>
      <div class="hidden md:block">
        <Dialog>
          <DialogTrigger variant="outline">Edit Profile</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit profile</DialogTitle>
              <DialogDescription>Make changes to your profile.</DialogDescription>
            </DialogHeader>
            <ProfileInput />
            <DialogFooter>
              <DialogClose variant="default">Save Changes</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <div class="md:hidden">
        <Drawer showSwipeHandle>
          <DrawerTrigger variant="outline">Edit Profile</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Edit profile</DrawerTitle>
              <DrawerDescription>Make changes to your profile.</DrawerDescription>
            </DrawerHeader>
            <div class="p-4">
              <ProfileInput />
            </div>
            <DrawerFooter>
              <DrawerClose variant="default">Save Changes</DrawerClose>
              <DrawerClose>Cancel</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
    </>
  );
}

type Example = { title: string; code: string; render: () => ComponentChildren };
type Note = { title: string; body: string };
type Api = { title: string; description: string; rows: readonly (readonly [string, string, string])[] };
type Entry = ComponentDoc & { code: string; exampleImports: string; sections: readonly (Example | Note)[]; api: readonly Api[] };

const overlayDocs: readonly Entry[] = [
  {
    slug: "combobox",
    title: "Combobox",
    category: "Input",
    exportName: "Combobox",
    description: "Filters options and lets users select one or more values.",
    preview: FrameworkPicker,
    code: '<Combobox items={["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"]} placeholder="Select a framework" />',
    exampleImports: "Combobox",
    sections: [
      {
        title: "Composition",
        body: "Combobox uses an Input Group, a native popover, and a listbox. Use itemToString and itemToKey for object values. Use groupBy to group options.",
      },
      { title: "Custom Items", body: "Use renderItem to change an option’s visible content. Keep itemToString as a plain text label for filtering and selection." },
      {
        title: "Multiple Selection",
        body: "Set multiple to allow more than one selection. The component displays each choice as a chip. Press Backspace in an empty input to remove the last chip.",
      },
      {
        title: "Resource Search",
        code: String.raw`import { useSignal } from "@preact/signals";
import { Combobox } from "@/components/ui/combobox";

export function ResourcePicker() {
  const query = useSignal("");
  const chosen = useSignal("");
  const items = [
    {title:"Getting started", group:"Guides", url:"https://example.org/start"},
    {title:"Writing", group:"Guides", url:"https://example.org/write"},
    {title:"Calendar", group:"Tools", url:"https://example.org/calendar"},
  ];
  return <div class="grid w-full max-w-sm gap-2">
    <Combobox items={items} query={query} showCategories autoHighlight
      placeholder="Search or paste an HTTPS URL"
      groupBy={item => item.group} itemToString={item => item.title} itemToKey={item => item.url}
      filter={(item, text) => (item.title + " " + item.url).toLowerCase().includes(text)}
      createItem={url => /^https:\/\//i.test(url) && URL.canParse(url) ? {title:"Use this link", group:"", url} : undefined}
      renderItem={item => <>{item.title}<small class="block truncate text-muted-foreground">{item.url}</small></>}
      onValueChange={item => chosen.value = item?.url ?? ""} />
    <output class="truncate text-xs text-muted-foreground">{chosen}</output>
  </div>;
}
`,
        render: () => <ResourcePicker />,
      },
      {
        title: "Search Controls",
        body: "Pass a writable query signal or handle onQueryChange for a controlled value. Closing requests an empty query. Tab to a category and press Enter to filter and return to the input. Use arrow keys and Enter to select a row. Return a new item with a unique key from createItem to offer a typed value. Handle it in onValueChange.",
      },
      { title: "Basic", code: '<Combobox items={frameworks} placeholder="Select a framework" />', render: FrameworkPicker },
      {
        title: "Multiple",
        code: '<Combobox multiple items={frameworks} defaultValue={["Next.js", "Remix"]} />',
        render: () => <Combobox multiple showClear class="w-72" items={frameworks} defaultValue={["Next.js", "Remix"]} placeholder="Select frameworks" />,
      },
      {
        title: "Clear Button",
        code: '<Combobox showClear items={frameworks} defaultValue="Astro" />',
        render: () => <Combobox showClear class="w-52" items={frameworks} defaultValue="Astro" placeholder="Select a framework" />,
      },
      {
        title: "Groups",
        code: "<Combobox items={produce} itemToString={(item) => item.label} groupBy={(item) => item.group} />",
        render: () => <Combobox class="w-52" items={fruits} placeholder="Select produce" itemToString={(item) => item.label} groupBy={(item) => item.group} />,
      },
      {
        title: "Custom Items",
        code: "<Combobox items={people} itemToString={(person) => person.name} renderItem={(person) => <PersonRow person={person} />} />",
        render: StyledItems,
      },
      { title: "Invalid", code: '<Combobox items={frameworks} inputProps={{ "aria-invalid": true }} />', render: () => <LabelledCombobox invalid /> },
      { title: "Disabled", code: "<Combobox disabled items={frameworks} />", render: () => <Combobox disabled class="w-52" items={frameworks} placeholder="Select a framework" /> },
      {
        title: "Auto Highlight",
        code: "<Combobox autoHighlight items={frameworks} />",
        render: () => <Combobox autoHighlight class="w-52" items={frameworks} placeholder="Select a framework" />,
      },
      {
        title: "Popup",
        code: '<Combobox popup items={frameworks} placeholder="Choose a framework" />',
        render: () => <Combobox popup class="w-52" items={frameworks} placeholder="Choose a framework" />,
      },
      { title: "Input Group", code: '<Combobox items={frameworks} inputProps={{ name: "framework-filter" }} showClear />', render: () => <LabelledCombobox /> },
      {
        title: "RTL",
        code: '<Combobox dir="rtl" items={["هندسة", "تصميم", "تسويق"]} placeholder="اختر قسمًا" />',
        render: () => <Combobox dir="rtl" class="w-52" items={["هندسة", "تصميم", "تسويق"]} placeholder="اختر قسمًا" />,
      },
    ],
    api: [
      {
        title: "Combobox",
        description: "Supports native text entry, keyboard navigation, and item selection.",
        rows: [
          ["items", "readonly T[]", "-"],
          ["itemToString / itemToKey", "(item: T) => string", "String(item)"],
          ["renderItem", "(item: T) => ComponentChildren", "-"],
          ["query", "Reactive<string>", '""'],
          ["onQueryChange", "(query: string) => void", "-"],
          ["groupBy", "(item: T) => string", "-"],
          ["showCategories", "boolean", "false"],
          ["allLabel", "string", '"All"'],
          ["filter", "(item: T, query: string) => boolean", "Label contains query"],
          ["createItem", "(query: string) => T | undefined", "-"],
          ["onValueChange", "(value: T | undefined) => void (single)", "-"],
          ["multiple", "boolean", "false"],
          ["value", "T | readonly T[] | ReadonlySignal", "-"],
          ["name", "string", "-"],
          ["showClear / popup / autoHighlight", "boolean", "false"],
        ],
      },
    ],
  },
  {
    slug: "drawer",
    title: "Drawer",
    category: "Overlay",
    exportName: "Drawer",
    description: "Opens a panel from an edge of the screen.",
    preview: GoalDrawer,
    code: `import { useComputed, useSignal } from "@preact/signals";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

function GoalDrawer() {
  const goal = useSignal(350);
  const minimum = useComputed(() => goal.value <= 200);
  const maximum = useComputed(() => goal.value >= 500);
  return <Drawer showSwipeHandle>
    <DrawerTrigger variant="outline">Open Drawer</DrawerTrigger>
    <DrawerContent class="max-w-sm">
      <DrawerHeader><DrawerTitle>Move Goal</DrawerTitle><DrawerDescription>Set your daily activity goal.</DrawerDescription></DrawerHeader>
      <div class="flex flex-col items-center gap-3 p-4">
        <div class="flex w-full items-center gap-4">
          <Button variant="outline" size="icon" class="rounded-full" aria-label="Decrease goal" disabled={minimum} onClick={() => { goal.value -= 10; }}>−</Button>
          <div class="min-w-0 flex-1 text-center"><output class="text-5xl font-bold tabular-nums">{goal}</output><p class="text-xs tracking-wide text-muted-foreground uppercase">Calories per day</p></div>
          <Button variant="outline" size="icon" class="rounded-full" aria-label="Increase goal" disabled={maximum} onClick={() => { goal.value += 10; }}>+</Button>
        </div>
        <Progress value={goal} max={500} aria-label="Daily activity goal" />
      </div>
      <DrawerFooter><DrawerClose variant="default">Submit</DrawerClose><DrawerClose>Cancel</DrawerClose></DrawerFooter>
    </DrawerContent>
  </Drawer>;
}`,
    exampleImports: "Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter, DrawerClose",
    sections: [
      { title: "Composition", body: "Use DrawerTrigger to open DrawerContent. Give the panel a DrawerTitle. Use DrawerClose for actions that dismiss the panel." },
      { title: "Custom Sizes", body: "Set the width or maximum height on DrawerContent. Use snapPoints to let users change the panel size at run time." },
      { title: "Styling", body: "Set classes on the drawer parts. The native dialog provides its own top layer and backdrop." },
      {
        title: "Position",
        code: '<Drawer swipeDirection="left">...</Drawer>',
        render: () => (
          <div class="flex flex-wrap justify-center gap-2">
            {(["up", "right", "down", "left"] as const).map((direction) => (
              <DrawerExample key={direction} swipeDirection={direction} />
            ))}
          </div>
        ),
      },
      { title: "Swipe Handle", code: "<Drawer showSwipeHandle>...</Drawer>", render: () => <DrawerExample showSwipeHandle /> },
      { title: "Nested", code: "<Drawer><DrawerContent><Drawer>...</Drawer></DrawerContent></Drawer>", render: NestedDrawers },
      { title: "Non Modal", code: "<Drawer modal={false}>...</Drawer>", render: () => <DrawerExample modal={false} /> },
      { title: "Snap Points", code: "<Drawer showSwipeHandle snapPoints={[0.3, 0.55, 0.8]}>...</Drawer>", render: () => <DrawerExample snap showSwipeHandle /> },
      { title: "Responsive", code: '<div class="hidden md:block"><Dialog>...</Dialog></div>\n<div class="md:hidden"><Drawer>...</Drawer></div>', render: ResponsiveProfile },
    ],
    api: [
      {
        title: "Drawer",
        description: "Controls whether the panel is open and how it moves.",
        rows: [
          ["open", "boolean | Signal<boolean>", "-"],
          ["defaultOpen", "boolean", "false"],
          ["onOpenChange", "(open: boolean) => void", "-"],
          ["modal", "boolean", "true"],
          ["dismissible", "boolean", "true"],
          ["showSwipeHandle", "boolean", "false"],
          ["swipeDirection", '"down" | "up" | "left" | "right"', '"down"'],
          ["snapPoints", "readonly number[]", "-"],
          ["activeSnapPoint", "number | ReadonlySignal<number>", "-"],
          ["onSnapPointChange", "(point: number) => void", "-"],
        ],
      },
      { title: "DrawerContent", description: "Renders the native dialog and applies the drawer styles.", rows: [["class", "string", "-"]] },
    ],
  },
];

const sectionId = (title: string) => title.toLowerCase().replaceAll(" ", "-");

function ChoiceOverlayPage({ entry }: { entry: Entry }) {
  const { slug, title, description, code, exampleImports, sections, api } = entry;
  const seen = new Set<string>();
  const keyed = sections.map((section) => {
    const key = sectionId(section.title);
    if (seen.has(key)) return { id: `${key}-1`, entry: section, label: `${section.title} Example` };
    seen.add(key);
    return { id: key, entry: section, label: section.title };
  });
  return (
    <ComponentPageLayout
      slug={slug}
      title={title}
      description={description}
      sections={["Installation", "Usage", ...keyed.map(({ label }) => label), "API Reference", ...api.map((part) => part.title)]}
      sectionIdOverrides={Object.fromEntries(keyed.map(({ label, id }) => [label, id]))}
      previewCode={code}
      preview={entry.preview()}
    >
      <SectionHeading id="usage">Usage</SectionHeading>
      <CodeBlock code={`import { ${exampleImports} } from "@/components/ui/${slug}";\n\n${code}`} variant="muted" copyable />
      {keyed.map(({ id, entry: section }) => (
        <section key={id}>
          <SectionHeading id={id}>{section.title}</SectionHeading>
          {"render" in section ? (
            <Preview code={section.code} className="mt-3">
              {section.render()}
            </Preview>
          ) : (
            <p class="pt-2 text-sm leading-6 text-muted-foreground">{section.body}</p>
          )}
        </section>
      ))}
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      {api.map((part) => (
        <ApiSection key={part.title} id={sectionId(part.title)} {...part} />
      ))}
    </ComponentPageLayout>
  );
}

export const choiceOverlayDocs: readonly ComponentDoc[] = overlayDocs;
export const choiceOverlayPages: Record<string, () => JSX.Element> = Object.fromEntries(overlayDocs.map((doc) => [doc.slug, () => <ChoiceOverlayPage entry={doc} />]));
