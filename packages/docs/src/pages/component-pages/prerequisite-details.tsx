import { useSignal } from "@preact/signals";
import type { ComponentChildren, JSX } from "preact";
import { useId } from "preact/hooks";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Bold,
  Button,
  ChevronLeft,
  ChevronRight,
  CodeBlock,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldGroup,
  FieldLabel,
  Info,
  Input,
  Italic,
  Kbd,
  NativeSelect,
  NativeSelectOption,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Terminal,
  ToggleGroup,
  ToggleGroupItem,
} from "@0xjimmy/preact-ui-components";
import { Preview, SectionHeading } from "../../site/page";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";

function ProfileFields({ rtl = false, labels }: { rtl?: boolean; labels?: readonly [string, string] } = {}) {
  const id = useId();
  return (
    <FieldGroup class={labels ? "gap-5" : undefined}>
      <Field class={labels ? "gap-2" : undefined}>
        <FieldLabel htmlFor={`${id}-name`}>{labels?.[0] ?? (rtl ? "الاسم" : "Name")}</FieldLabel>
        <Input
          class={labels ? "h-8" : undefined}
          id={`${id}-name`}
          name="name"
          defaultValue={rtl ? "ليلى أحمد" : "Pedro Duarte"}
        />
      </Field>
      <Field class={labels ? "gap-2" : undefined}>
        <FieldLabel htmlFor={`${id}-username`}>{labels?.[1] ?? (rtl ? "اسم المستخدم" : "Username")}</FieldLabel>
        <Input
          class={labels ? "h-8" : undefined}
          id={`${id}-username`}
          name="username"
          defaultValue={rtl ? "@layla" : "@peduarte"}
        />
      </Field>
    </FieldGroup>
  );
}

const dialogCopy = {
  en: [
    "Open Dialog",
    "Edit profile",
    "Make changes to your profile here. Click save when you're done.",
    "Name",
    "Username",
    "Cancel",
    "Save changes",
  ],
  ar: [
    "فتح الحوار",
    "تعديل الملف الشخصي",
    "قم بإجراء تغييرات على ملفك الشخصي هنا. انقر فوق حفظ عند الانتهاء.",
    "الاسم",
    "اسم المستخدم",
    "إلغاء",
    "حفظ التغييرات",
  ],
  he: [
    "פתח דיאלוג",
    "ערוך פרופיל",
    "בצע שינויים בפרופיל שלך כאן. לחץ על שמור כשתסיים.",
    "שם",
    "שם משתמש",
    "בטל",
    "שמור שינויים",
  ],
} as const;

function ProfileDialog({ language = "en" }: { language?: keyof typeof dialogCopy } = {}) {
  const open = useSignal(false);
  const [trigger, title, description, name, username, cancel, save] = dialogCopy[language];
  return (
    <Dialog open={open}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          open.value = false;
        }}
      >
        <DialogTrigger variant="outline" size="sm">
          {trigger}
        </DialogTrigger>
        <DialogContent dir={language === "en" ? "ltr" : "rtl"} lang={language}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <ProfileFields labels={[name, username]} />
          <DialogFooter>
            <DialogClose>{cancel}</DialogClose>
            <Button size="sm" type="submit">
              {save}
            </Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}

function LanguageDialog() {
  const language = useSignal<keyof typeof dialogCopy>("ar");
  return (
    <div class="flex flex-col items-center gap-4">
      <NativeSelect
        aria-label="Example language"
        value={language}
        onChange={(event) => {
          const next = event.currentTarget.value;
          if (next === "en" || next === "ar" || next === "he") language.value = next;
        }}
      >
        <NativeSelectOption value="en">English</NativeSelectOption>
        <NativeSelectOption value="ar">Arabic (العربية)</NativeSelectOption>
        <NativeSelectOption value="he">Hebrew (עברית)</NativeSelectOption>
      </NativeSelect>
      <ProfileDialog language={language.value} />
    </div>
  );
}

function ShareDialog() {
  return (
    <Dialog>
      <DialogTrigger variant="outline" size="sm">
        Share
      </DialogTrigger>
      <DialogContent dialogClassName="max-w-md">
        <DialogHeader>
          <DialogTitle>Share link</DialogTitle>
          <DialogDescription>Anyone who has this link will be able to view this.</DialogDescription>
        </DialogHeader>
        <Input class="h-8" aria-label="Link" readOnly value="https://ui.shadcn.com/docs/installation" />
        <DialogFooter class="sm:justify-start">
          <DialogClose variant="default">Close</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NoCloseDialog() {
  return (
    <Dialog>
      <DialogTrigger variant="outline" size="sm">
        No Close Button
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>No Close Button</DialogTitle>
          <DialogDescription>This dialog does not have a close button in the top corner.</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

const scrollSample =
  "Use the activity page to see the latest changes and who made them. Workspace members can export their information before they leave. A workspace owner can update the shared settings. To get help, give the owner the name of the setting you want to change.";

function ScrollDialog({ sticky = false }: { sticky?: boolean }) {
  const title = sticky ? "Sticky Footer" : "Scrollable Content";
  return (
    <Dialog>
      <DialogTrigger variant="outline" size="sm">
        {title}
      </DialogTrigger>
      <DialogContent
        class={
          sticky
            ? "max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)_auto]"
            : "max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)]"
        }
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {sticky ? "The footer stays visible while the content scrolls." : "Scroll to read the rest of the content."}
          </DialogDescription>
        </DialogHeader>
        <div
          class="-mx-4 flex max-h-[50dvh] flex-col gap-4 overflow-y-auto px-4 scrollbar-none"
          tabIndex={0}
          role="region"
          aria-label={title}
        >
          {Array.from({ length: 10 }, (_, index) => (
            <p key={index}>{scrollSample}</p>
          ))}
        </div>
        {sticky && <DialogFooter showCloseButton />}
      </DialogContent>
    </Dialog>
  );
}

function ProfileSheet({ hideIcon = false, rtl = false }: { hideIcon?: boolean; rtl?: boolean } = {}) {
  const open = useSignal(false);
  return (
    <Sheet open={open}>
      <SheetTrigger variant="outline">{rtl ? "فتح اللوحة" : "Open"}</SheetTrigger>
      <SheetContent showCloseButton={!hideIcon} dir={rtl ? "rtl" : "ltr"} side={rtl ? "left" : "right"}>
        <SheetHeader>
          <SheetTitle>{rtl ? "تعديل الملف الشخصي" : "Edit profile"}</SheetTitle>
          <SheetDescription>
            {rtl ? "غيّر بيانات ملفك الشخصي." : "Make changes to your profile here. Click save when you are done."}
          </SheetDescription>
        </SheetHeader>
        <form
          class="flex flex-1 flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            open.value = false;
          }}
        >
          <ProfileFields rtl={rtl} />
          <SheetFooter class="mt-auto">
            <Button type="submit">{rtl ? "حفظ التغييرات" : "Save changes"}</Button>
            <SheetClose>{rtl ? "إغلاق" : "Close"}</SheetClose>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

function SideSheets() {
  return (
    <div class="flex flex-wrap justify-center gap-2">
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <Sheet key={side}>
          <SheetTrigger variant="outline" class="capitalize">
            {side}
          </SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle class="capitalize">{side} sheet</SheetTitle>
              <SheetDescription>Open the panel from the {side} edge of the viewport.</SheetDescription>
            </SheetHeader>
            <SheetFooter>
              <SheetClose>Close</SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  );
}

function Confirmation({
  small = false,
  media = false,
  destructive = false,
  rtl = false,
  basic = false,
}: {
  small?: boolean;
  media?: boolean;
  destructive?: boolean;
  rtl?: boolean;
  basic?: boolean;
} = {}) {
  const confirmed = useSignal(false);
  return (
    <div class="flex flex-col items-center gap-2">
      <AlertDialog>
        <AlertDialogTrigger variant={destructive ? "destructive" : "outline"}>
          {rtl ? "عرض مربع الحوار" : destructive ? "Delete Account" : "Show Dialog"}
        </AlertDialogTrigger>
        <AlertDialogContent size={small ? "sm" : "default"} dir={rtl ? "rtl" : "ltr"}>
          <AlertDialogHeader>
            {media && (
              <span class="grid size-9 place-items-center rounded-lg bg-muted">
                <Info class="size-4" aria-hidden="true" />
              </span>
            )}
            <AlertDialogTitle>
              {rtl ? "هل أنت متأكد؟" : basic ? "Allow access?" : "Are you absolutely sure?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {rtl
                ? "لا يمكن التراجع عن هذا الإجراء."
                : basic
                  ? "Confirm that this app can access the selected resource."
                  : "This action cannot be undone. It will permanently delete your account."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{rtl ? "إلغاء" : "Cancel"}</AlertDialogCancel>
            <AlertDialogAction
              variant={destructive ? "destructive" : "default"}
              onClick={() => {
                confirmed.value = true;
              }}
            >
              {rtl ? "متابعة" : destructive ? "Delete" : "Continue"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {confirmed.value && (
        <output class="text-xs text-muted-foreground">{rtl ? "تم التأكيد" : "Demo action confirmed."}</output>
      )}
    </div>
  );
}

const commands = ["Calendar", "Search Emoji", "Calculator", "Profile", "Billing", "Settings"];
const longCommands = [
  ...commands,
  "Projects",
  "Notifications",
  "Users",
  "Create document",
  "View activity",
  "New note",
  "Change view",
  "Open settings",
];

function CommandMenu({
  shortcuts = false,
  scroll = false,
  rtl = false,
  grouped = true,
  choose,
}: {
  shortcuts?: boolean;
  scroll?: boolean;
  rtl?: boolean;
  grouped?: boolean;
  choose?: (value: string) => void;
}) {
  const names = rtl
    ? ["التقويم", "البحث", "الآلة الحاسبة", "الملف الشخصي", "الفواتير", "الإعدادات"]
    : scroll
      ? longCommands
      : commands;
  const items = (entries: readonly string[]) =>
    entries.map((text, index) => (
      <CommandItem key={text} value={text} onSelect={choose ?? (() => undefined)}>
        {index % 3 === 0 ? <Terminal aria-hidden="true" /> : <Info aria-hidden="true" />}
        {text}
        {shortcuts && (
          <CommandShortcut>
            <Kbd>⌘{text[0]}</Kbd>
          </CommandShortcut>
        )}
      </CommandItem>
    ));
  return (
    <>
      <CommandInput
        aria-label={rtl ? "البحث عن أمر" : "Search commands"}
        placeholder={rtl ? "اكتب أمرًا أو ابحث..." : "Type a command or search..."}
      />
      <CommandList aria-label={rtl ? "الأوامر" : "Commands"} className={scroll ? "max-h-40" : ""}>
        <CommandEmpty>{rtl ? "لا توجد نتائج." : "No results found."}</CommandEmpty>
        {grouped ? (
          <>
            <CommandGroup heading={rtl ? "اقتراحات" : "Suggestions"}>{items(names.slice(0, 3))}</CommandGroup>
            <CommandSeparator />
            <CommandGroup heading={rtl ? "الإعدادات" : "Settings"}>{items(names.slice(3))}</CommandGroup>
          </>
        ) : (
          <CommandGroup>{items(names)}</CommandGroup>
        )}
      </CommandList>
    </>
  );
}

function InlineCommand({ rtl = false }: { rtl?: boolean } = {}) {
  const selected = useSignal("");
  return (
    <div dir={rtl ? "rtl" : "ltr"} class="w-full max-w-sm">
      <Command className="rounded-lg border shadow-sm">
        <CommandMenu
          rtl={rtl}
          choose={(value) => {
            selected.value = value;
          }}
        />
      </Command>
      {selected.value && <output class="mt-2 block text-xs text-muted-foreground">{selected.value}</output>}
    </div>
  );
}

function Palette({
  shortcuts = false,
  scroll = false,
  grouped = false,
}: { shortcuts?: boolean; scroll?: boolean; grouped?: boolean } = {}) {
  const open = useSignal(false);
  const choice = useSignal("");
  return (
    <div class="flex flex-col items-center gap-2">
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          open.value = true;
        }}
      >
        Command Palette
      </Button>
      <CommandDialog open={open} title="Command Palette">
        <CommandMenu
          shortcuts={shortcuts}
          scroll={scroll}
          grouped={grouped}
          choose={(value) => {
            choice.value = value;
            open.value = false;
          }}
        />
      </CommandDialog>
      {choice.value && <output class="text-xs text-muted-foreground">{choice.value}</output>}
    </div>
  );
}

function Pager({
  simple = false,
  icons = false,
  rtl = false,
}: { simple?: boolean; icons?: boolean; rtl?: boolean } = {}) {
  const page = useSignal(2);
  const move = (value: number) => (event: JSX.TargetedMouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    page.value = Math.max(1, Math.min(5, value));
  };
  const item = (number: number) => (
    <PaginationItem key={number}>
      <PaginationLink href={`?page=${number}`} isActive={page.value === number} onClick={move(number)}>
        {rtl ? number.toLocaleString("ar") : number}
      </PaginationLink>
    </PaginationItem>
  );
  return (
    <Pagination dir={rtl ? "rtl" : "ltr"} aria-label={rtl ? "ترقيم الصفحات" : "Pagination"}>
      <PaginationContent>
        <PaginationItem>
          {icons ? (
            <PaginationLink
              href={`?page=${page.value - 1}`}
              aria-label="Go to previous page"
              onClick={move(page.value - 1)}
            >
              <ChevronLeft aria-hidden="true" class="rtl:rotate-180" />
            </PaginationLink>
          ) : (
            <PaginationPrevious href={`?page=${page.value - 1}`} onClick={move(page.value - 1)} />
          )}
        </PaginationItem>
        {simple ? item(page.value) : [1, 2, 3].map(item)}
        {!simple && (
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
        )}
        {!simple && page.value > 3 && item(page.value)}
        <PaginationItem>
          {icons ? (
            <PaginationLink
              href={`?page=${page.value + 1}`}
              aria-label="Go to next page"
              onClick={move(page.value + 1)}
            >
              <ChevronRight aria-hidden="true" class="rtl:rotate-180" />
            </PaginationLink>
          ) : (
            <PaginationNext href={`?page=${page.value + 1}`} onClick={move(page.value + 1)} />
          )}
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

function FormatGroup({
  outline = false,
  size,
  spacing,
  vertical = false,
  disabled = false,
  rtl = false,
  custom = false,
}: {
  outline?: boolean;
  size?: "sm" | "lg";
  spacing?: number;
  vertical?: boolean;
  disabled?: boolean;
  rtl?: boolean;
  custom?: boolean;
} = {}) {
  return (
    <ToggleGroup
      type={custom ? "single" : "multiple"}
      aria-label={rtl ? "تنسيق النص" : "Text formatting"}
      dir={rtl ? "rtl" : "ltr"}
      variant={outline ? "outline" : "default"}
      orientation={vertical ? "vertical" : "horizontal"}
      disabled={disabled}
      {...(size === undefined ? {} : { size })}
      {...(spacing === undefined ? {} : { spacing })}
    >
      <ToggleGroupItem value="bold" aria-label={rtl ? "عريض" : "Toggle bold"}>
        <Bold />
        {custom && "Bold"}
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label={rtl ? "مائل" : "Toggle italic"}>
        <Italic />
        {custom && "Italic"}
      </ToggleGroupItem>
      <ToggleGroupItem value="strikethrough" aria-label={rtl ? "يتوسطه خط" : "Toggle strikethrough"}>
        <s aria-hidden="true">S</s>
        {custom && "Strike"}
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

type Example = { title: string; description?: string; code: string; render: () => ComponentChildren };
type Note = { title: string; body: string; code?: string };
type Api = { title: string; description: string; rows: readonly (readonly [string, string, string])[] };
type Entry = {
  slug: string;
  title: string;
  description: string;
  code: string;
  names: string;
  preview: () => ComponentChildren;
  sections: readonly (Example | Note)[];
  api: readonly Api[];
};

const pages: readonly Entry[] = [
  {
    slug: "dialog",
    title: "Dialog",
    description: "A modal window that makes the content behind it inactive.",
    preview: () => <ProfileDialog />,
    names:
      "Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose",
    code: `import { useSignal } from "@preact/signals";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function ProfileDialog() {
  const open = useSignal(false);
  return (
    <Dialog open={open}>
      <form onSubmit={(event) => {
        event.preventDefault();
        open.value = false;
      }}>
        <DialogTrigger variant="outline" size="sm">Open Dialog</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>Make changes to your profile here. Click save when you're done.</DialogDescription>
          </DialogHeader>
          <FieldGroup class="gap-5">
            <Field class="gap-2">
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input class="h-8" id="name" name="name" defaultValue="Pedro Duarte" />
            </Field>
            <Field class="gap-2">
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <Input class="h-8" id="username" name="username" defaultValue="@peduarte" />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
            <Button size="sm" type="submit">Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}`,
    sections: [
      {
        title: "Composition",
        body: "Use these parts to build a Dialog.",
        code: `Dialog
├── DialogTrigger
└── DialogContent
    ├── DialogHeader
    │   ├── DialogTitle
    │   └── DialogDescription
    └── DialogFooter`,
      },
      {
        title: "Custom Close Button",
        description: "Add a close button to the footer.",
        code: `<Dialog>
  <DialogTrigger variant="outline" size="sm">Share</DialogTrigger>
  <DialogContent dialogClassName="max-w-md">
    <DialogHeader>
      <DialogTitle>Share link</DialogTitle>
      <DialogDescription>Anyone who has this link will be able to view this.</DialogDescription>
    </DialogHeader>
    <Input class="h-8" aria-label="Link" value="https://ui.shadcn.com/docs/installation" readOnly />
    <DialogFooter class="sm:justify-start">
      <DialogClose variant="default">Close</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
        render: ShareDialog,
      },
      {
        title: "No Close Button",
        description: "Set showCloseButton to false to hide the button in the top corner.",
        code: `<Dialog>
  <DialogTrigger variant="outline" size="sm">No Close Button</DialogTrigger>
  <DialogContent showCloseButton={false}>
    <DialogHeader>
      <DialogTitle>No Close Button</DialogTitle>
      <DialogDescription>This dialog does not have a close button in the top corner.</DialogDescription>
    </DialogHeader>
  </DialogContent>
</Dialog>`,
        render: NoCloseDialog,
      },
      {
        title: "Sticky Footer",
        description: "Keep the footer visible while the body scrolls.",
        code: `<DialogContent class="grid-rows-[auto_minmax(0,1fr)_auto]">
  <DialogHeader><DialogTitle>Sticky Footer</DialogTitle></DialogHeader>
  <div class="max-h-[50dvh] overflow-y-auto" tabIndex={0}>Content</div>
  <DialogFooter showCloseButton />
</DialogContent>`,
        render: () => <ScrollDialog sticky />,
      },
      {
        title: "Scrollable Content",
        description: "Scroll the body while the header stays visible.",
        code: `<DialogContent class="grid-rows-[auto_minmax(0,1fr)_auto]">
  <DialogHeader><DialogTitle>Scrollable Content</DialogTitle></DialogHeader>
  <div class="max-h-[50dvh] overflow-y-auto" tabIndex={0}>Content</div>
</DialogContent>`,
        render: () => <ScrollDialog />,
      },
      {
        title: "RTL",
        description: "Set the language and reading direction on the dialog.",
        code: '<DialogContent dir="rtl" lang="ar">...</DialogContent>',
        render: LanguageDialog,
      },
    ],
    api: [
      {
        title: "Dialog",
        description: "Controls a native modal dialog.",
        rows: [
          ["open", "boolean | Signal<boolean>", "-"],
          ["defaultOpen", "boolean", "false"],
          ["onOpenChange", "(open: boolean) => void", "-"],
        ],
      },
      {
        title: "DialogContent",
        description: "Contains the title, description, and modal content.",
        rows: [
          ["showCloseButton", "boolean", "true"],
          ["dismissOnBackdrop", "boolean", "true"],
          ["dialogClassName", "string", "-"],
        ],
      },
      {
        title: "DialogFooter",
        description: "Groups actions below the dialog content.",
        rows: [["showCloseButton", "boolean", "false"]],
      },
    ],
  },
  {
    slug: "sheet",
    title: "Sheet",
    description: "Opens a panel from the edge of the viewport.",
    preview: () => <ProfileSheet />,
    names: "Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetClose",
    code: `<Sheet>
  <SheetTrigger variant="outline">Open</SheetTrigger>
  <SheetContent>
    <SheetHeader>
      <SheetTitle>Edit profile</SheetTitle>
      <SheetDescription>Make changes to your profile.</SheetDescription>
    </SheetHeader>
    <SheetFooter><SheetClose>Close</SheetClose></SheetFooter>
  </SheetContent>
</Sheet>`,
    sections: [
      {
        title: "Composition",
        body: "Use SheetTrigger to open SheetContent. Include a SheetTitle so users can identify the panel.",
      },
      { title: "Side", code: '<SheetContent side="left">...</SheetContent>', render: SideSheets },
      {
        title: "No Close Button",
        code: "<SheetContent showCloseButton={false}>...</SheetContent>",
        render: () => <ProfileSheet hideIcon />,
      },
      {
        title: "RTL",
        code: '<SheetContent dir="rtl" side="left">...</SheetContent>',
        render: () => <ProfileSheet rtl />,
      },
    ],
    api: [
      {
        title: "SheetContent",
        description: "Controls the placement and close button.",
        rows: [
          ["side", '"top" | "right" | "bottom" | "left"', '"right"'],
          ["showCloseButton", "boolean", "true"],
        ],
      },
    ],
  },
  {
    slug: "alert-dialog",
    title: "Alert Dialog",
    description: "Asks the user to confirm or cancel an important action.",
    preview: () => <Confirmation />,
    names:
      "AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel",
    code: `<AlertDialog>
  <AlertDialogTrigger variant="outline">Show Dialog</AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
      <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction>Continue</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`,
    sections: [
      {
        title: "Composition",
        body: "Give the alert dialog a title and description. Put the cancel and confirm actions in the footer. The modal does not dismiss when the user clicks its backdrop.",
      },
      { title: "Basic", code: "<AlertDialogContent>...</AlertDialogContent>", render: () => <Confirmation basic /> },
      {
        title: "Small",
        code: '<AlertDialogContent size="sm">...</AlertDialogContent>',
        render: () => <Confirmation small />,
      },
      {
        title: "Media",
        code: "<AlertDialogHeader><Info /><AlertDialogTitle>Review changes</AlertDialogTitle></AlertDialogHeader>",
        render: () => <Confirmation media />,
      },
      {
        title: "Small with Media",
        code: '<AlertDialogContent size="sm"><AlertDialogHeader><Info />...</AlertDialogHeader></AlertDialogContent>',
        render: () => <Confirmation small media />,
      },
      {
        title: "Destructive",
        code: '<AlertDialogAction variant="destructive">Delete</AlertDialogAction>',
        render: () => <Confirmation destructive />,
      },
      {
        title: "RTL",
        code: '<AlertDialogContent dir="rtl">...</AlertDialogContent>',
        render: () => <Confirmation rtl />,
      },
    ],
    api: [
      {
        title: "AlertDialogContent",
        description: "Shows a confirmation panel. Cancel receives initial focus when present.",
        rows: [["size", '"default" | "sm"', '"default"']],
      },
    ],
  },
  {
    slug: "command",
    title: "Command",
    description: "Filters commands and displays keyboard shortcuts.",
    preview: () => <InlineCommand />,
    names:
      "Command, CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut",
    code: `<Command className="rounded-lg border">
  <CommandInput placeholder="Type a command or search..." />
  <CommandList aria-label="Commands">
    <CommandEmpty>No results found.</CommandEmpty>
    <CommandGroup heading="Suggestions">
      <CommandItem>Calendar</CommandItem>
      <CommandItem>Calculator</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>`,
    sections: [
      {
        title: "About",
        body: "Command filters options in the browser. Supply onSelect for the action after a user selects an item.",
      },
      {
        title: "Composition",
        body: "Use Command for an inline list. Use CommandDialog for a modal palette. Put each item inside a CommandList.",
      },
      { title: "Basic", code: "<CommandDialog open={open}>...</CommandDialog>", render: () => <Palette /> },
      {
        title: "Shortcuts",
        code: "<CommandItem>Settings<CommandShortcut>⌘S</CommandShortcut></CommandItem>",
        render: () => <Palette shortcuts />,
      },
      {
        title: "Groups",
        code: '<CommandGroup heading="Settings"><CommandItem>Profile</CommandItem></CommandGroup>',
        render: () => <Palette grouped />,
      },
      {
        title: "Scrollable",
        code: '<CommandList className="max-h-40">...</CommandList>',
        render: () => <Palette scroll />,
      },
      { title: "RTL", code: '<div dir="rtl"><Command>...</Command></div>', render: () => <InlineCommand rtl /> },
    ],
    api: [
      {
        title: "CommandDialog",
        description: "Shows the command list in a modal.",
        rows: [
          ["open", "boolean | Signal<boolean>", "-"],
          ["title", "string", '"Command Menu"'],
        ],
      },
      {
        title: "CommandItem",
        description: "Matches its value against the search text.",
        rows: [
          ["value", "string", "Plain text children"],
          ["onSelect", "(value: string) => void", "-"],
        ],
      },
    ],
  },
  {
    slug: "pagination",
    title: "Pagination",
    description: "Navigates between pages of results.",
    preview: () => <Pager />,
    names:
      "Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis",
    code: `<Pagination aria-label="Pagination">
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="?page=1" /></PaginationItem>
    <PaginationItem><PaginationLink href="?page=2" isActive>2</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext href="?page=3" /></PaginationItem>
  </PaginationContent>
</Pagination>`,
    sections: [
      {
        title: "Composition",
        body: "Put each link in a PaginationItem. Set isActive on the link for the current page.",
      },
      {
        title: "Simple",
        code: '<PaginationItem><PaginationLink href="?page=2" isActive>2</PaginationLink></PaginationItem>',
        render: () => <Pager simple />,
      },
      {
        title: "Icons Only",
        code: '<PaginationLink href="?page=2" aria-label="Go to next page"><ChevronRight /></PaginationLink>',
        render: () => <Pager icons />,
      },
      {
        title: "Preact routing",
        body: "Pass your page path or a query string to href. The site router resolves internal links. The component does not depend on a router.",
      },
      {
        title: "RTL",
        code: '<Pagination dir="rtl" aria-label="ترقيم الصفحات">...</Pagination>',
        render: () => <Pager rtl />,
      },
    ],
    api: [
      {
        title: "PaginationLink",
        description: "Marks the current page and accepts native anchor attributes.",
        rows: [
          ["href", "string", "-"],
          ["isActive", "boolean", "false"],
          ["size", '"default" | "sm" | "lg" | "icon"', '"icon"'],
        ],
      },
    ],
  },
  {
    slug: "toggle-group",
    title: "Toggle Group",
    description: "Groups toggles with single or multiple selection.",
    preview: () => <FormatGroup />,
    names: "ToggleGroup, ToggleGroupItem",
    code: `<ToggleGroup type="multiple" aria-label="Text formatting">
  <ToggleGroupItem value="bold" aria-label="Toggle bold"><Bold /></ToggleGroupItem>
  <ToggleGroupItem value="italic" aria-label="Toggle italic"><Italic /></ToggleGroupItem>
  <ToggleGroupItem value="strikethrough" aria-label="Toggle strikethrough"><s aria-hidden="true">S</s></ToggleGroupItem>
</ToggleGroup>`,
    sections: [
      {
        title: "Composition",
        body: "Set type to single or multiple. Each item must have a distinct value. Arrow keys move focus between enabled items.",
      },
      {
        title: "Outline",
        code: '<ToggleGroup variant="outline" type="multiple">...</ToggleGroup>',
        render: () => <FormatGroup outline />,
      },
      {
        title: "Size",
        code: '<ToggleGroup size="sm" type="multiple">...</ToggleGroup>',
        render: () => (
          <div class="flex flex-wrap items-center gap-3">
            <FormatGroup size="sm" outline />
            <FormatGroup outline />
            <FormatGroup size="lg" outline />
          </div>
        ),
      },
      {
        title: "Spacing",
        code: '<ToggleGroup spacing={2} type="multiple">...</ToggleGroup>',
        render: () => <FormatGroup spacing={2} outline />,
      },
      {
        title: "Vertical",
        code: '<ToggleGroup orientation="vertical" type="multiple">...</ToggleGroup>',
        render: () => <FormatGroup vertical outline />,
      },
      {
        title: "Disabled",
        code: '<ToggleGroup disabled type="multiple">...</ToggleGroup>',
        render: () => <FormatGroup disabled outline />,
      },
      {
        title: "Custom",
        code: '<ToggleGroup type="single">\n  <ToggleGroupItem value="bold"><Bold />Bold</ToggleGroupItem>\n</ToggleGroup>',
        render: () => <FormatGroup custom spacing={1} />,
      },
      {
        title: "RTL",
        code: '<ToggleGroup dir="rtl" type="multiple" aria-label="تنسيق النص">...</ToggleGroup>',
        render: () => <FormatGroup rtl outline />,
      },
    ],
    api: [
      {
        title: "ToggleGroup",
        description: "Controls the selection and orientation of its toggles.",
        rows: [
          ["type", '"single" | "multiple"', '"single"'],
          ["orientation", '"horizontal" | "vertical"', '"horizontal"'],
          ["spacing", "number", "0"],
          ["disabled", "boolean", "false"],
          ["value", "string | readonly string[] | ReadonlySignal", "-"],
        ],
      },
      {
        title: "ToggleGroupItem",
        description: "Toggles its value within the group.",
        rows: [
          ["value", "string", "-"],
          ["disabled", "boolean", "Group value"],
        ],
      },
    ],
  },
];

function id(title: string) {
  return title.toLowerCase().replaceAll(" ", "-");
}

function Detail({ entry }: { entry: Entry }) {
  const { slug, title, description, code, names, sections, api } = entry;
  return (
    <ComponentPageLayout
      slug={slug}
      title={title}
      description={description}
      sections={[
        "Installation",
        "Usage",
        ...sections.map(({ title }) => title),
        "API Reference",
        ...api.map(({ title }) => title),
      ]}
      previewCode={code}
      preview={entry.preview()}
    >
      <SectionHeading id="usage">Usage</SectionHeading>
      {slug === "dialog" ? (
        <>
          <CodeBlock code={`import { ${names} } from "@/components/ui/dialog";`} variant="muted" copyable />
          <CodeBlock
            class="mt-4"
            code={`<Dialog>
  <DialogTrigger>Open</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit profile</DialogTitle>
      <DialogDescription>Update the details on your profile.</DialogDescription>
    </DialogHeader>
    <DialogFooter showCloseButton />
  </DialogContent>
</Dialog>`}
            variant="muted"
            copyable
          />
        </>
      ) : (
        <CodeBlock code={`import { ${names} } from "@/components/ui/${slug}";\n\n${code}`} variant="muted" copyable />
      )}
      {sections.map((section) => (
        <section key={section.title}>
          <SectionHeading id={id(section.title)}>{section.title}</SectionHeading>
          {"render" in section ? (
            <>
              {section.description && <p class="text-[15px] leading-6 text-foreground">{section.description}</p>}
              <Preview code={section.code} className={section.description ? "mt-5" : ""}>
                {section.render()}
              </Preview>
            </>
          ) : (
            <>
              <p class="text-[15px] leading-6 text-foreground">{section.body}</p>
              {section.code && (
                <CodeBlock class="mt-4" code={section.code} variant="muted" copyable syntaxHighlighting={false} />
              )}
            </>
          )}
        </section>
      ))}
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      {api.map((part) => (
        <ApiSection key={part.title} id={id(part.title)} {...part} />
      ))}
    </ComponentPageLayout>
  );
}

export const expandedPrerequisitePages: Record<string, () => JSX.Element> = Object.fromEntries(
  pages.map((entry) => [entry.slug, () => <Detail entry={entry} />]),
);
