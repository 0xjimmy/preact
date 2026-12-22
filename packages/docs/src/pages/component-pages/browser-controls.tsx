import { useSignal } from "@preact/signals";
import type { ComponentChildren, JSX } from "preact";
import {
  Button, CodeBlock, Field, FieldDescription, FieldLabel,
  InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot, type InputOTPProps,
  ResizableHandle, ResizablePanel, ResizablePanelGroup,
  ScrollArea, ScrollBar, Separator,
} from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { Preview, SectionHeading } from "../../site/page";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";

function Otp({ length = 6, separated = true, ...props }: Omit<InputOTPProps, "children"> & { length?: 4 | 6; separated?: boolean } = {}) {
  const indices = Array.from({ length }, (_, index) => index);
  const group = (values: readonly number[]) => <InputOTPGroup>{values.map((index) => <InputOTPSlot key={index} index={index} />)}</InputOTPGroup>;
  return (
    <InputOTP aria-label="Verification code" {...props} maxLength={length}>
      {separated ? <>{group(indices.slice(0, length / 2))}<InputOTPSeparator />{group(indices.slice(length / 2))}</> : group(indices)}
    </InputOTP>
  );
}

function ControlledOtp() {
  const value = useSignal("");
  return <div class="flex flex-col items-center gap-2"><Otp value={value} onChange={(next) => { value.value = next; }} /><p class="text-sm text-muted-foreground">{value.value === "" ? "Enter your verification code." : `Code: ${value.value}`}</p></div>;
}

function OtpForm() {
  const submitted = useSignal("");
  return <form class="flex w-full max-w-sm flex-col gap-4"
    onSubmit={(event) => {
      event.preventDefault();
      const code = new FormData(event.currentTarget).get("code");
      if (typeof code === "string") submitted.value = code;
    }}>
    <Field><FieldLabel htmlFor="form-otp">One-time password</FieldLabel>
      <Otp id="form-otp" name="code" aria-describedby="otp-form-description" required minLength={6} />
      <FieldDescription id="otp-form-description">Enter the six digits sent to your device.</FieldDescription>
    </Field>
    <Button type="submit" class="self-start">Verify</Button>
    <output class="text-sm text-muted-foreground" aria-live="polite">{submitted.value ? `Submitted code: ${submitted.value}` : ""}</output>
  </form>;
}

const panel = "flex items-center justify-center p-4 font-medium";
const frame = "h-52 max-w-96 rounded-lg border";

function ResizeDemo() {
  return <ResizablePanelGroup class="h-60 max-w-96 rounded-lg border">
    <ResizablePanel class={panel} defaultSize="50%" minSize="20%">One</ResizablePanel>
    <ResizableHandle aria-label="Resize the first panel" />
    <ResizablePanel defaultSize="50%" minSize="20%">
      <ResizablePanelGroup orientation="vertical">
        <ResizablePanel class={panel} defaultSize="25%" minSize="10%">Two</ResizablePanel>
        <ResizableHandle aria-label="Resize the upper panel" />
        <ResizablePanel class={panel} defaultSize="75%" minSize="10%">Three</ResizablePanel>
      </ResizablePanelGroup>
    </ResizablePanel>
  </ResizablePanelGroup>;
}

function TwoPanels({ vertical = false, withHandle = false, rtl = false }: { vertical?: boolean; withHandle?: boolean; rtl?: boolean }) {
  return <ResizablePanelGroup class={frame} dir={rtl ? "rtl" : "ltr"} orientation={vertical ? "vertical" : "horizontal"}>
    <ResizablePanel class={panel} defaultSize="25%" minSize="10%">{rtl ? "الشريط الجانبي" : vertical ? "Header" : "Sidebar"}</ResizablePanel>
    <ResizableHandle aria-label={rtl ? "تغيير عرض الشريط الجانبي" : "Resize the first panel"} withHandle={withHandle} />
    <ResizablePanel class={panel} defaultSize="75%" minSize="10%">{rtl ? "المحتوى" : "Content"}</ResizablePanel>
  </ResizablePanelGroup>;
}

const tags = Array.from({ length: 50 }, (_, index) => `v1.2.0-beta.${50 - index}`);
function TagsArea({ rtl = false }: { rtl?: boolean } = {}) {
  const title = rtl ? "العلامات" : "Tags";
  return <ScrollArea aria-label={title} dir={rtl ? "rtl" : "ltr"} class="h-72 w-48 border">
    <div class="p-4">
      <h3 class="mb-4 text-sm leading-none font-medium">{title}</h3>
      {tags.map((tag, index) => <div key={tag} class="text-sm">{tag}{index < tags.length - 1 && <Separator class="my-2" />}</div>)}
    </div>
  </ScrollArea>;
}

const photos = [
  ["Ornella Binni", "photo-1465869185982-5a1a7522cbcb"],
  ["Tom Byrom", "photo-1548516173-3cabfa4607e9"],
  ["Vladimir Malyavko", "photo-1494337480532-3725c85fd2ab"],
] as const;
function ArtworkArea() {
  return <ScrollArea aria-label="Artwork" class="w-full max-w-96 border">
    <div class="flex w-max gap-4 p-4">
      {photos.map(([artist, id]) => <figure class="shrink-0" key={artist}>
        <img alt={`Photo by ${artist}`} width="300" height="400" loading="lazy" class="aspect-[3/4] rounded-md object-cover" src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=300&q=80`} />
        <figcaption class="pt-2 text-xs text-muted-foreground">Photo by <span class="font-semibold text-foreground">{artist}</span></figcaption>
      </figure>)}
    </div>
    <ScrollBar orientation="horizontal" />
  </ScrollArea>;
}

const otpCode = `<InputOTP maxLength={6} aria-label="Verification code">
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={3} />
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOTP>`;

const resizeCode = `<ResizablePanelGroup class="h-60 max-w-96 rounded-lg border">
  <ResizablePanel defaultSize="50%" minSize="20%">One</ResizablePanel>
  <ResizableHandle aria-label="Resize the first panel" />
  <ResizablePanel defaultSize="50%" minSize="20%">
    <ResizablePanelGroup orientation="vertical">
      <ResizablePanel defaultSize="25%" minSize="10%">Two</ResizablePanel>
      <ResizableHandle aria-label="Resize the upper panel" />
      <ResizablePanel defaultSize="75%" minSize="10%">Three</ResizablePanel>
    </ResizablePanelGroup>
  </ResizablePanel>
</ResizablePanelGroup>`;

const scrollCode = `<ScrollArea aria-label="Tags" class="h-72 w-48 border">
  <div class="p-4">
    <h3 class="mb-4 text-sm font-medium">Tags</h3>
    {tags.map((tag) => <div key={tag} class="border-b py-2 text-sm">{tag}</div>)}
  </div>
</ScrollArea>`;

type Sample = { title: string; summary?: string; code: string; render: () => ComponentChildren };
type Api = { title: string; description: string; rows: readonly (readonly [string, string, string])[] };
type Doc = ComponentDoc & { code: string; parts: string; composition: string; about?: string; samples: readonly Sample[]; api: readonly Api[] };

const docs: readonly Doc[] = [
  {
    slug: "input-otp", title: "Input OTP", category: "Input", exportName: "InputOTP",
    description: "Accepts a one-time password or verification code.", preview: () => <Otp />, code: otpCode,
    about: "One native input handles typing, selection, paste, validation, and browser code suggestions. Slots show the input value without adding extra focus stops.",
    parts: "InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot",
    composition: "InputOTP\n├── InputOTPGroup\n│   └── InputOTPSlot\n├── InputOTPSeparator\n└── InputOTPGroup\n    └── InputOTPSlot",
    samples: [
      { title: "Pattern", summary: "Set the pattern to accept only the characters that your code uses.", code: '<InputOTP inputMode="text" pattern="[A-Fa-f0-9]+" maxLength={6}>...</InputOTP>', render: () => <Otp inputMode="text" pattern="[A-Fa-f0-9]+" aria-label="Hexadecimal verification code" /> },
      { title: "Separator", code: "<InputOTPSeparator />", render: () => <Otp /> },
      { title: "Disabled", code: '<InputOTP disabled maxLength={6}>...</InputOTP>', render: () => <Otp disabled defaultValue="123" /> },
      { title: "Controlled", code: 'const value = useSignal("");\n\n<InputOTP value={value} onChange={(next) => { value.value = next; }}>...</InputOTP>', render: ControlledOtp },
      { title: "Invalid", code: '<InputOTP aria-invalid="true">...</InputOTP>', render: () => <Otp aria-invalid="true" defaultValue="123" /> },
      { title: "Four Digits", code: '<InputOTP maxLength={4} inputMode="numeric">...</InputOTP>', render: () => <Otp length={4} separated={false} aria-label="Four digit PIN" /> },
      { title: "Alphanumeric", code: '<InputOTP inputMode="text" pattern="[A-Za-z0-9]+" maxLength={6}>...</InputOTP>', render: () => <Otp inputMode="text" pattern="[A-Za-z0-9]+" aria-label="Alphanumeric verification code" /> },
      { title: "Form", code: '<InputOTP id="form-otp" name="code" required minLength={6} maxLength={6}>...</InputOTP>', render: OtpForm },
      { title: "RTL", code: '<div dir="rtl"><InputOTP aria-label="رمز التحقق">...</InputOTP></div>', render: () => <div dir="rtl"><Otp aria-label="رمز التحقق" /></div> },
    ],
    api: [
      { title: "InputOTP", description: "Uses native input attributes. Add the name and required attributes to use it in a form.", rows: [["maxLength", "number", "6"], ["inputMode", "Native input mode", '"numeric"'], ["pattern", "string", "-"], ["value", "string | ReadonlySignal<string>", "-"], ["onChange", "(value: string) => void", "-"], ["onComplete", "(value: string) => void", "-"], ["pasteTransformer", "(value: string) => string", "-"]] },
      { title: "InputOTPSlot", description: "Displays the character at the zero-based index.", rows: [["index", "number", "-"]] },
    ],
  },
  {
    slug: "resizable", title: "Resizable", category: "Layout", exportName: "ResizablePanelGroup",
    description: "Lets users change the size of adjacent panels.", preview: ResizeDemo, code: resizeCode,
    about: "Drag a separator to resize its two adjacent panels. Use the arrow keys for small changes. Use Home or End to move to either limit.",
    parts: "ResizablePanelGroup, ResizablePanel, ResizableHandle",
    composition: "ResizablePanelGroup\n├── ResizablePanel\n├── ResizableHandle\n└── ResizablePanel",
    samples: [
      { title: "Vertical", code: '<ResizablePanelGroup orientation="vertical">...</ResizablePanelGroup>', render: () => <TwoPanels vertical /> },
      { title: "Handle", code: '<ResizableHandle aria-label="Resize the first panel" withHandle />', render: () => <TwoPanels withHandle /> },
      { title: "RTL", code: '<ResizablePanelGroup dir="rtl">...</ResizablePanelGroup>', render: () => <TwoPanels rtl withHandle /> },
    ],
    api: [
      { title: "ResizablePanelGroup", description: "Contains adjacent panels and their handles.", rows: [["orientation", '"horizontal" | "vertical"', '"horizontal"']] },
      { title: "ResizablePanel", description: "Takes sizes as percentages. Set a fixed group height to resize vertical panels.", rows: [["defaultSize", 'number | "${number}%"', "-"], ["minSize", 'number | "${number}%"', "0"], ["maxSize", 'number | "${number}%"', "100"]] },
      { title: "ResizableHandle", description: "Resizes the two panels on either side.", rows: [["withHandle", "boolean", "false"], ["disabled", "boolean", "false"], ["step", "number", "5"]] },
    ],
  },
  {
    slug: "scroll-area", title: "Scroll Area", category: "Layout", exportName: "ScrollArea",
    description: "Displays overflow in a keyboard-accessible scroll area.", preview: () => <TagsArea />, code: scrollCode,
    parts: "ScrollArea, ScrollBar", composition: "ScrollArea\n└── ScrollBar (optional)",
    samples: [
      { title: "Horizontal", summary: "Set orientation to horizontal, or add ScrollBar to enable horizontal scrolling beside the default vertical axis.", code: '<ScrollArea aria-label="Artwork" class="w-full max-w-96 border">\n  <div class="flex w-max gap-4 p-4">...</div>\n  <ScrollBar orientation="horizontal" />\n</ScrollArea>', render: ArtworkArea },
      { title: "RTL", code: '<ScrollArea dir="rtl" aria-label="العلامات" class="h-72 w-48 border">...</ScrollArea>', render: () => <TagsArea rtl /> },
    ],
    api: [
      { title: "ScrollArea", description: "Keeps the browser scrollbar and native keyboard and touch controls.", rows: [["orientation", '"vertical" | "horizontal" | "both"', '"vertical"'], ["tabIndex", "number", "0"], ["aria-label", "string", "-"]] },
      { title: "ScrollBar", description: "Enables horizontal scrolling for a default ScrollArea. The browser draws the scrollbar.", rows: [["orientation", '"vertical" | "horizontal"', '"vertical"']] },
    ],
  },
];

function BrowserControlPage({ doc }: { doc: Doc }) {
  const { slug, title, description, about, parts, composition, code, samples, api } = doc;
  const id = (text: string) => text.toLowerCase().replaceAll(" ", "-");
  return <ComponentPageLayout slug={slug} title={title} description={description}
    sections={["Installation", ...(about ? ["About"] : []), "Usage", "Composition", ...samples.map(({ title }) => title), "API Reference", ...api.map(({ title }) => title)]}
    previewCode={code} preview={doc.preview()}>
    {about && <><SectionHeading id="about">About</SectionHeading><p class="pt-2 text-sm leading-6 text-muted-foreground">{about}</p></>}
    <SectionHeading id="usage">Usage</SectionHeading>
    <CodeBlock code={`import { ${parts} } from "@/components/ui/${slug}";\n\n${code}`} copyable variant="muted" />
    <SectionHeading id="composition">Composition</SectionHeading>
    <CodeBlock code={composition} variant="muted" />
    {samples.map((sample) => <section key={sample.title}>
      <SectionHeading id={id(sample.title)}>{sample.title}</SectionHeading>
      {sample.summary && <p class="pt-2 text-sm leading-6 text-muted-foreground">{sample.summary}</p>}
      <Preview code={sample.code} className="mt-3"><div class="flex w-full max-w-md justify-center">{sample.render()}</div></Preview>
    </section>)}
    <SectionHeading id="api-reference">API Reference</SectionHeading>
    {api.map((entry) => <ApiSection key={entry.title} id={id(entry.title)} {...entry} />)}
  </ComponentPageLayout>;
}

export const browserControlComponentDocs: readonly ComponentDoc[] = docs;
export const browserControlComponentPages: Record<string, () => JSX.Element> = Object.fromEntries(
  docs.map((doc) => [doc.slug, () => <BrowserControlPage doc={doc} />]),
);
