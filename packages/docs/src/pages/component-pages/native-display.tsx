import type { ComponentChildren } from "preact";
import {
  AspectRatio,
  Badge,
  Button,
  ButtonGroup,
  CodeBlock,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupTextarea,
  Item,
  ItemContent,
  ItemMedia,
  ItemTitle,
  Kbd,
  KbdGroup,
  Loader,
  MoveUp,
  Search,
  Spinner,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  buttonVariants,
} from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { Preview, SectionHeading } from "../../site/page";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";

const imageUrl = "/demo-images/shadcn1.png";
const imageClass = "absolute inset-0 size-full rounded-lg object-cover grayscale dark:brightness-20";

function RatioImage({ ratio, width }: { ratio: number; width: string }) {
  return (
    <AspectRatio ratio={ratio} class={`rounded-lg bg-muted ${width}`}>
      <img src={imageUrl} alt="Abstract gradient" class={imageClass} />
    </AspectRatio>
  );
}

function ratioCode(ratio: string, width: string) {
  return `<AspectRatio ratio={${ratio}} class="rounded-lg bg-muted ${width}">
  <img src="${imageUrl}" alt="Abstract gradient" class="${imageClass}" />
</AspectRatio>`;
}

function KbdDemo({ dir }: { dir?: "rtl" }) {
  return (
    <div dir={dir} class="flex flex-col items-center gap-4">
      <KbdGroup><Kbd>⌘</Kbd><Kbd>⇧</Kbd><Kbd>⌥</Kbd><Kbd>⌃</Kbd></KbdGroup>
      <KbdGroup><Kbd>Ctrl</Kbd><span>+</span><Kbd>B</Kbd></KbdGroup>
    </div>
  );
}

const kbdDemoCode = `<div class="flex flex-col items-center gap-4">
  <KbdGroup><Kbd>⌘</Kbd><Kbd>⇧</Kbd><Kbd>⌥</Kbd><Kbd>⌃</Kbd></KbdGroup>
  <KbdGroup><Kbd>Ctrl</Kbd><span>+</span><Kbd>B</Kbd></KbdGroup>
</div>`;

function SpinnerDemo({ dir }: { dir?: "rtl" }) {
  return (
    <Item variant="muted" dir={dir} class="w-full max-w-xs [--radius:1rem]">
      <ItemMedia><Spinner aria-hidden="true" /></ItemMedia>
      <ItemContent><ItemTitle class="line-clamp-1">{dir === "rtl" ? "جاري معالجة الدفع..." : "Processing payment..."}</ItemTitle></ItemContent>
      <span class="shrink-0 text-sm tabular-nums">{dir === "rtl" ? "١٠٠.٠٠ دولار" : "$100.00"}</span>
    </Item>
  );
}

function spinnerDemoCode(rtl = false) {
  return `<Item variant="muted"${rtl ? ' dir="rtl"' : ""} class="w-full max-w-xs [--radius:1rem]">
  <ItemMedia><Spinner aria-hidden="true" /></ItemMedia>
  <ItemContent><ItemTitle class="line-clamp-1">${rtl ? "جاري معالجة الدفع..." : "Processing payment..."}</ItemTitle></ItemContent>
  <span class="shrink-0 text-sm tabular-nums">${rtl ? "١٠٠.٠٠ دولار" : "$100.00"}</span>
</Item>`;
}

export const nativeDisplayDocs = [
  {
    slug: "aspect-ratio",
    title: "Aspect Ratio",
    category: "Layout",
    description: "Displays content at a specified width-to-height ratio.",
    exportName: "AspectRatio",
    preview: () => <RatioImage ratio={16 / 9} width="max-w-sm" />,
    code: ratioCode("16 / 9", "max-w-sm"),
  },
  {
    slug: "kbd",
    title: "Kbd",
    category: "Display",
    description: "Displays keys and keyboard shortcuts.",
    exportName: "Kbd",
    preview: () => <KbdDemo />,
    code: kbdDemoCode,
  },
  {
    slug: "spinner",
    title: "Spinner",
    category: "Feedback",
    description: "Shows a loading state.",
    exportName: "Spinner",
    preview: () => <SpinnerDemo />,
    code: spinnerDemoCode(),
  },
] as const satisfies readonly ComponentDoc[];

function Usage({ name, slug, code }: { name: string; slug: string; code: string }) {
  return (
    <>
      <SectionHeading id="usage">Usage</SectionHeading>
      <div class="flex flex-col gap-3 pt-3">
        <CodeBlock variant="muted" code={`import { ${name} } from "@/components/ui/${slug}";`} />
        <CodeBlock variant="muted" code={code} />
      </div>
    </>
  );
}

function Example({ id, title, code, children, minHeight = "min-h-40" }: { id: string; title: string; code: string; children: ComponentChildren; minHeight?: string }) {
  return (
    <>
      <SectionHeading id={id}>{title}</SectionHeading>
      <Preview code={code} className="mt-3" minHeight={minHeight}>{children}</Preview>
    </>
  );
}

function AspectRatioPage() {
  const { preview: Demo, code, ...doc } = nativeDisplayDocs[0];
  return (
    <ComponentPageLayout {...doc} sections={["Installation", "Usage", "Square", "Portrait", "RTL", "API Reference", "AspectRatio"]} previewCode={code} preview={<Demo />}>
      <Usage slug={doc.slug} name={doc.exportName} code={code} />
      <Example id="square" title="Square" code={ratioCode("1", "max-w-48")}><RatioImage ratio={1} width="max-w-48" /></Example>
      <Example id="portrait" title="Portrait" code={ratioCode("9 / 16", "max-w-40")} minHeight="min-h-96"><RatioImage ratio={9 / 16} width="max-w-40" /></Example>
      <Example id="rtl" title="RTL" minHeight="min-h-96" code={`<figure dir="rtl" class="w-full max-w-sm">
  ${ratioCode("16 / 9", "max-w-sm").replaceAll("\n", "\n  ")}
  <figcaption class="mt-2 text-center text-sm text-muted-foreground">منظر طبيعي جميل</figcaption>
</figure>`}>
        <figure dir="rtl" class="w-full max-w-sm">
          <RatioImage ratio={16 / 9} width="max-w-sm" />
          <figcaption class="mt-2 text-center text-sm text-muted-foreground">منظر طبيعي جميل</figcaption>
        </figure>
      </Example>
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <ApiSection id="aspectratio" title="AspectRatio" description="The AspectRatio component sets the width-to-height ratio with the CSS aspect-ratio property." rows={[["ratio", "number", "1"], ["className", "string", "-"]]} />
    </ComponentPageLayout>
  );
}

const kbdGroupCode = "<KbdGroup><Kbd>Ctrl</Kbd><Kbd>B</Kbd></KbdGroup>";
const kbdButtonCode = '<Button variant="outline">Accept <Kbd data-icon="inline-end">⏎</Kbd></Button>';
const kbdTooltipCode = `<ButtonGroup aria-label="Document actions">
  <Tooltip>
    <TooltipTrigger class={buttonVariants({ variant: "outline", className: "rounded-e-none" })}>Save</TooltipTrigger>
    <TooltipContent>Save Changes <Kbd>S</Kbd></TooltipContent>
  </Tooltip>
  <Tooltip>
    <TooltipTrigger class={buttonVariants({ variant: "outline", className: "rounded-s-none border-s-0" })}>Print</TooltipTrigger>
    <TooltipContent>Print Document <KbdGroup><Kbd>Ctrl</Kbd><Kbd>P</Kbd></KbdGroup></TooltipContent>
  </Tooltip>
</ButtonGroup>`;

function KbdPage() {
  const { preview: Demo, code, ...doc } = nativeDisplayDocs[1];
  return (
    <ComponentPageLayout {...doc} sections={["Installation", "Usage", "Composition", "Group", "Button", "Tooltip", "Input Group", "RTL", "API Reference", "Kbd", "KbdGroup"]} previewCode={code} preview={<Demo />}>
      <Usage slug={doc.slug} name="Kbd, KbdGroup" code="<Kbd>Ctrl</Kbd>" />
      <SectionHeading id="composition">Composition</SectionHeading>
      <div class="pt-3"><CodeBlock code={"Kbd\nKbdGroup\n├── Kbd\n└── Kbd"} syntaxHighlighting={false} /></div>
      <Example id="group" title="Group" code={kbdGroupCode}><KbdGroup><Kbd>Ctrl</Kbd><Kbd>B</Kbd></KbdGroup></Example>
      <Example id="button" title="Button" code={kbdButtonCode}><Button variant="outline">Accept <Kbd data-icon="inline-end">⏎</Kbd></Button></Example>
      <Example id="tooltip" title="Tooltip" code={kbdTooltipCode}>
        <ButtonGroup aria-label="Document actions">
          <Tooltip>
            <TooltipTrigger class={buttonVariants({ variant: "outline", className: "rounded-e-none" })}>Save</TooltipTrigger>
            <TooltipContent>Save Changes <Kbd>S</Kbd></TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger class={buttonVariants({ variant: "outline", className: "rounded-s-none border-s-0" })}>Print</TooltipTrigger>
            <TooltipContent>Print Document <KbdGroup><Kbd>Ctrl</Kbd><Kbd>P</Kbd></KbdGroup></TooltipContent>
          </Tooltip>
        </ButtonGroup>
      </Example>
      <Example id="input-group" title="Input Group" code={`<InputGroup class="w-full max-w-xs">
  <InputGroupInput aria-label="Search" placeholder="Search..." />
  <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
  <InputGroupAddon align="inline-end"><Kbd>⌘</Kbd><Kbd>K</Kbd></InputGroupAddon>
</InputGroup>`}>
        <InputGroup class="w-full max-w-xs">
          <InputGroupInput aria-label="Search" placeholder="Search..." />
          <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
          <InputGroupAddon align="inline-end"><Kbd>⌘</Kbd><Kbd>K</Kbd></InputGroupAddon>
        </InputGroup>
      </Example>
      <Example id="rtl" title="RTL" code={kbdDemoCode.replace("<div ", '<div dir="rtl" ')}><KbdDemo dir="rtl" /></Example>
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <ApiSection id="kbd" title="Kbd" description="The Kbd component displays one key or keyboard input." rows={[["className", "string", "-"]]} />
      <ApiSection id="kbdgroup" title="KbdGroup" description="The KbdGroup component arranges keys as a group." rows={[["className", "string", "-"]]} />
    </ComponentPageLayout>
  );
}

function SpinnerPage() {
  const { preview: Demo, code, ...doc } = nativeDisplayDocs[2];
  return (
    <ComponentPageLayout {...doc} sections={["Installation", "Usage", "Customization", "Size", "Button", "Badge", "Input Group", "Empty", "RTL"]} previewCode={code} preview={<Demo />}>
      <Usage slug={doc.slug} name={doc.exportName} code="<Spinner />" />
      <Example id="customization" title="Customization" code={`import { Loader } from "lucide-preact";

<Loader role="status" aria-label="Loading" class="size-4 motion-safe:animate-spin" />`}>
        <Loader role="status" aria-label="Loading" class="size-4 motion-safe:animate-spin" />
      </Example>
      <Example id="size" title="Size" code={`<div class="flex items-center gap-6">
  <Spinner class="size-3" />
  <Spinner class="size-4" />
  <Spinner class="size-6" />
  <Spinner class="size-8" />
</div>`}>
        <div class="flex items-center gap-6">
          <Spinner class="size-3" /><Spinner class="size-4" /><Spinner class="size-6" /><Spinner class="size-8" />
        </div>
      </Example>
      <Example id="button" title="Button" code={`<div class="flex flex-col items-center gap-4">
  <Button disabled size="sm"><Spinner aria-hidden="true" data-icon="inline-start" /> Loading...</Button>
  <Button disabled size="sm" variant="outline"><Spinner aria-hidden="true" data-icon="inline-start" /> Please wait</Button>
  <Button disabled size="sm" variant="secondary"><Spinner aria-hidden="true" data-icon="inline-start" /> Processing</Button>
</div>`}>
        <div class="flex flex-col items-center gap-4">
          <Button disabled size="sm"><Spinner aria-hidden="true" data-icon="inline-start" /> Loading...</Button>
          <Button disabled size="sm" variant="outline"><Spinner aria-hidden="true" data-icon="inline-start" /> Please wait</Button>
          <Button disabled size="sm" variant="secondary"><Spinner aria-hidden="true" data-icon="inline-start" /> Processing</Button>
        </div>
      </Example>
      <Example id="badge" title="Badge" code={`<div class="flex flex-wrap items-center gap-4 [--radius:1.2rem]">
  <Badge><Spinner aria-hidden="true" data-icon="inline-start" /> Syncing</Badge>
  <Badge variant="secondary"><Spinner aria-hidden="true" data-icon="inline-start" /> Updating</Badge>
  <Badge variant="outline"><Spinner aria-hidden="true" data-icon="inline-start" /> Processing</Badge>
</div>`}>
        <div class="flex flex-wrap items-center gap-4 [--radius:1.2rem]">
          <Badge><Spinner aria-hidden="true" data-icon="inline-start" /> Syncing</Badge>
          <Badge variant="secondary"><Spinner aria-hidden="true" data-icon="inline-start" /> Updating</Badge>
          <Badge variant="outline"><Spinner aria-hidden="true" data-icon="inline-start" /> Processing</Badge>
        </div>
      </Example>
      <Example id="input-group" title="Input Group" code={`<div class="flex w-full max-w-md flex-col gap-4">
  <InputGroup>
    <InputGroupInput aria-label="Message" placeholder="Send a message..." disabled />
    <InputGroupAddon align="inline-end"><Spinner /></InputGroupAddon>
  </InputGroup>
  <InputGroup>
    <InputGroupTextarea aria-label="Message" placeholder="Send a message..." disabled />
    <InputGroupAddon align="block-end">
      <Spinner aria-hidden="true" /> Validating...
      <InputGroupButton size="icon-xs" variant="default" class="ms-auto" aria-label="Send" disabled><MoveUp /></InputGroupButton>
    </InputGroupAddon>
  </InputGroup>
</div>`}>
        <div class="flex w-full max-w-md flex-col gap-4">
          <InputGroup>
            <InputGroupInput aria-label="Message" placeholder="Send a message..." disabled />
            <InputGroupAddon align="inline-end"><Spinner /></InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupTextarea aria-label="Message" placeholder="Send a message..." disabled />
            <InputGroupAddon align="block-end">
              <Spinner aria-hidden="true" /> Validating...
              <InputGroupButton size="icon-xs" variant="default" class="ms-auto" aria-label="Send" disabled><MoveUp /></InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </div>
      </Example>
      <Example id="empty" title="Empty" code={`<Empty class="w-full">
  <EmptyHeader>
    <EmptyMedia variant="icon"><Spinner aria-hidden="true" /></EmptyMedia>
    <EmptyTitle>Processing your request</EmptyTitle>
    <EmptyDescription>Please wait while we process your request. Do not refresh the page.</EmptyDescription>
  </EmptyHeader>
  <EmptyContent><Button variant="outline" size="sm">Cancel</Button></EmptyContent>
</Empty>`}>
        <Empty class="w-full">
          <EmptyHeader>
            <EmptyMedia variant="icon"><Spinner aria-hidden="true" /></EmptyMedia>
            <EmptyTitle>Processing your request</EmptyTitle>
            <EmptyDescription>Please wait while we process your request. Do not refresh the page.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent><Button variant="outline" size="sm">Cancel</Button></EmptyContent>
        </Empty>
      </Example>
      <Example id="rtl" title="RTL" code={spinnerDemoCode(true)}><SpinnerDemo dir="rtl" /></Example>
    </ComponentPageLayout>
  );
}

export const nativeDisplayPages = {
  "aspect-ratio": AspectRatioPage,
  kbd: KbdPage,
  spinner: SpinnerPage,
};
