import type { ComponentChildren } from "preact";
import { useComputed, useSignal } from "@preact/signals";
import {
  Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription,
  AttachmentGroup, AttachmentMedia, AttachmentTitle, AttachmentTrigger, type AttachmentSize, type AttachmentState,
  Avatar, AvatarFallback, AvatarImage, Bookmark, Bubble, BubbleContent, BubbleGroup, BubbleReactions,
  type BubbleVariant, Button, Check, ChevronDown, CodeBlock, Collapsible, CollapsibleContent, CollapsibleTrigger,
  CopyButton, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, Info, Marker, MarkerContent,
  Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader, Popover, PopoverContent,
  PopoverTrigger, Search, Spinner, Terminal, Tooltip, TooltipContent, TooltipTrigger, X, toast,
} from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { Preview, SectionHeading } from "../../site/page";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";

const previewClass = "flex w-full max-w-sm flex-col gap-5 py-6";
const classRow = [["class", "string", "-"]] as const;

function Example({ title, id, code, children }: { title: string; id?: string; code: string; children: ComponentChildren }) {
  return (
    <section>
      <SectionHeading id={id ?? title.toLowerCase().replaceAll(" ", "-")}>{title}</SectionHeading>
      <Preview code={code} className="mt-3"><div class={previewClass}>{children}</div></Preview>
    </section>
  );
}

function Notes({ children }: { children: ComponentChildren }) {
  return <p class="pt-2 text-sm leading-6 text-muted-foreground">{children}</p>;
}

function Usage({ imports, example, composition }: { imports: string; example: string; composition: string }) {
  return (
    <>
      <SectionHeading id="usage">Usage</SectionHeading>
      <div class="flex flex-col gap-3 pt-3">
        <CodeBlock code={imports} variant="muted" />
        <CodeBlock code={example} variant="muted" />
      </div>
      <SectionHeading id="composition">Composition</SectionHeading>
      <CodeBlock code={composition} syntaxHighlighting={false} class="mt-3" />
    </>
  );
}

const images = [
  { name: "workspace.png", meta: "PNG · 820 KB", src: "/demo-images/1497366754035-f200968a6e72.jpg", alt: "Workspace" },
  { name: "desk-reference.jpg", meta: "JPG · 1.1 MB", src: "/demo-images/1497215728101-856f4ea42174.jpg", alt: "Desk" },
  { name: "office-reference.jpg", meta: "JPG · 940 KB", src: "/demo-images/1497366811353-6870744d04b2.jpg", alt: "Office" },
] as const;

const attachmentCode = `<Attachment state="uploading">
  <AttachmentMedia><Spinner /></AttachmentMedia>
  <AttachmentContent>
    <AttachmentTitle>sales-dashboard.pdf</AttachmentTitle>
    <AttachmentDescription>Uploading · 64%</AttachmentDescription>
  </AttachmentContent>
  <AttachmentActions>
    <AttachmentAction aria-label="Cancel upload" onClick={cancel}><X /></AttachmentAction>
  </AttachmentActions>
</Attachment>`;

function PhotoAttachments({ actionable = false }: { actionable?: boolean }) {
  const removed = useSignal<readonly string[]>([]);
  return (
    <AttachmentGroup aria-label="Image attachments" tabIndex={0}>
      {images.filter(({ name }) => !removed.value.includes(name)).map(({ name, meta, src, alt }) => (
        <Attachment key={name} orientation="vertical">
          <AttachmentMedia variant="image"><img src={src} alt={alt} /></AttachmentMedia>
          <AttachmentContent><AttachmentTitle>{name}</AttachmentTitle><AttachmentDescription>{meta}</AttachmentDescription></AttachmentContent>
          {actionable && (
            <>
              <AttachmentActions>
                <AttachmentAction variant="secondary" aria-label={`Remove ${name}`} onClick={() => { removed.value = [...removed.value, name]; }}><X /></AttachmentAction>
              </AttachmentActions>
              <AttachmentTrigger as="a" href={src} target="_blank" rel="noreferrer" aria-label={`Open ${name}`} />
            </>
          )}
        </Attachment>
      ))}
    </AttachmentGroup>
  );
}

function AttachmentMainPreview() {
  const uploadVisible = useSignal(true);
  const sourceVisible = useSignal(true);
  return (
    <div class={previewClass}>
      <PhotoAttachments />
      {uploadVisible.value && (
        <Attachment state="uploading" class="w-full">
          <AttachmentMedia><Spinner /></AttachmentMedia>
          <AttachmentContent><AttachmentTitle>sales-dashboard.pdf</AttachmentTitle><AttachmentDescription>Uploading · 64%</AttachmentDescription></AttachmentContent>
          <AttachmentActions><AttachmentAction aria-label="Cancel upload" onClick={() => { uploadVisible.value = false; }}><X /></AttachmentAction></AttachmentActions>
        </Attachment>
      )}
      {sourceVisible.value && (
        <Attachment class="w-full">
          <AttachmentMedia><Terminal /></AttachmentMedia>
          <AttachmentContent><AttachmentTitle>message-renderer.tsx</AttachmentTitle><AttachmentDescription>TypeScript · 12 KB</AttachmentDescription></AttachmentContent>
          <AttachmentActions><AttachmentAction aria-label="Remove message-renderer.tsx" onClick={() => { sourceVisible.value = false; }}><X /></AttachmentAction></AttachmentActions>
        </Attachment>
      )}
    </div>
  );
}

const filesByState = [
  { state: "idle", name: "selected-file.pdf", meta: "Ready to upload", Icon: Bookmark },
  { state: "uploading", name: "design-system.zip", meta: "Uploading · 64%", Icon: Spinner },
  { state: "processing", name: "market-research.pdf", meta: "Processing document", Icon: Search },
  { state: "error", name: "financial-model.xlsx", meta: "Upload failed. Try again.", Icon: Info },
  { state: "done", name: "uploaded-report.pdf", meta: "Uploaded · 1.8 MB", Icon: Check },
] as const satisfies readonly { state: AttachmentState; name: string; meta: string; Icon: typeof Bookmark }[];

function AttachmentStates() {
  const retrying = useSignal(false);
  return (
    <>
      {filesByState.map(({ state, name, meta, Icon }) => {
        const current = state === "error" && retrying.value ? "uploading" : state;
        return (
          <Attachment key={state} state={current} class="w-full">
            <AttachmentMedia>{state === "error" && retrying.value ? <Spinner /> : <Icon />}</AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>{name}</AttachmentTitle>
              <AttachmentDescription>{state === "error" && retrying.value ? "Retrying upload…" : meta}</AttachmentDescription>
            </AttachmentContent>
            {state === "error" && <AttachmentActions><AttachmentAction aria-label={retrying.value ? "Cancel retry" : "Retry upload"} onClick={() => { retrying.value = !retrying.value; }}>{retrying.value ? <X /> : <ChevronDown />}</AttachmentAction></AttachmentActions>}
          </Attachment>
        );
      })}
    </>
  );
}

const sizes = ["default", "sm", "xs"] as const satisfies readonly AttachmentSize[];
const uploadSizes = { default: "Default", sm: "Small", xs: "Extra small" } satisfies Record<AttachmentSize, string>;

function AttachmentDialogPreview() {
  const open = useSignal(false);
  return (
    <Dialog open={open}>
      <Attachment class="w-full">
        <AttachmentMedia><Search /></AttachmentMedia>
        <AttachmentContent><AttachmentTitle>research-summary.pdf</AttachmentTitle><AttachmentDescription>Open preview dialog</AttachmentDescription></AttachmentContent>
        <AttachmentActions><CopyButton aria-label="Copy file name" value="research-summary.pdf" /></AttachmentActions>
        <AttachmentTrigger aria-label="Preview research-summary.pdf" aria-haspopup="dialog" onClick={() => { open.value = true; }} />
      </Attachment>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>research-summary.pdf</DialogTitle>
          <DialogDescription>The trigger opens the preview. The action copies the file name without opening it.</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

export const attachmentDoc: ComponentDoc = {
  slug: "attachment", title: "Attachment", category: "Display",
  description: "Display file information, media previews, upload states, and file actions.",
  exportName: "Attachment", preview: AttachmentMainPreview,
    mini: () => <Attachment class="w-full"><AttachmentMedia><Terminal /></AttachmentMedia><AttachmentContent><AttachmentTitle>message.tsx</AttachmentTitle><AttachmentDescription>TypeScript · 12 KB</AttachmentDescription></AttachmentContent></Attachment>, code: attachmentCode,
};
const attachmentParts = ["Attachment", "AttachmentMedia", "AttachmentContent", "AttachmentTitle", "AttachmentDescription", "AttachmentActions", "AttachmentAction", "AttachmentTrigger", "AttachmentGroup"] as const;

export function AttachmentComponentPage() {
  return (
    <ComponentPageLayout slug={attachmentDoc.slug} title={attachmentDoc.title} description={attachmentDoc.description}
      preview={<AttachmentMainPreview />} previewCode={attachmentCode}
      sections={["Installation", "Usage", "Composition", "Features", "Image", "States", "Sizes", "Group", "Trigger", "Accessibility", "API Reference", ...attachmentParts]}
    >
      <Usage imports={'import { Attachment, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle } from "@/components/ui/attachment";'}
        example={attachmentCode} composition={"AttachmentGroup\n└── Attachment\n    ├── AttachmentMedia\n    ├── AttachmentContent\n    │   ├── AttachmentTitle\n    │   └── AttachmentDescription\n    ├── AttachmentActions\n    │   └── AttachmentAction\n    └── AttachmentTrigger"} />
      <SectionHeading id="features">Features</SectionHeading>
      <Notes>Use horizontal rows for document details and vertical cards for image previews. Import the <a href="/components/utils/scroll-fade" class="underline">Scroll Fade</a> and <a href="/components/utils/shimmer" class="underline">Shimmer</a> stylesheets to enable scroll fades and upload animation.</Notes>
      <Example title="Image" code={'<Attachment orientation="vertical"><AttachmentMedia variant="image"><img src={src} alt="Workspace" /></AttachmentMedia></Attachment>'}>
        <PhotoAttachments actionable />
      </Example>
      <Example title="States" code={'<Attachment state="idle" />\n<Attachment state="uploading" />\n<Attachment state="processing" />\n<Attachment state="error" />\n<Attachment state="done" />'}>
        <AttachmentStates />
      </Example>
      <Example title="Sizes" code={'<Attachment size="default" />\n<Attachment size="sm" />\n<Attachment size="xs" />'}>
        {sizes.map((size) => <Attachment key={size} size={size} class="w-full"><AttachmentMedia><Bookmark /></AttachmentMedia><AttachmentContent><AttachmentTitle>{uploadSizes[size]} attachment</AttachmentTitle><AttachmentDescription>PDF · 2.4 MB</AttachmentDescription></AttachmentContent></Attachment>)}
      </Example>
      <Example title="Group" code={'<AttachmentGroup aria-label="Project files" tabIndex={0}>\n  {files.map((file) => <Attachment key={file.name} class="w-64">{file.name}</Attachment>)}\n</AttachmentGroup>'}>
        <AttachmentGroup aria-label="Project files" tabIndex={0}>
          {filesByState.slice(1).map(({ name, Icon }) => <Attachment key={name} class="w-64"><AttachmentMedia><Icon /></AttachmentMedia><AttachmentContent><AttachmentTitle>{name}</AttachmentTitle><AttachmentDescription>Project file</AttachmentDescription></AttachmentContent></Attachment>)}
        </AttachmentGroup>
      </Example>
      <Example title="Trigger" code={'<AttachmentTrigger aria-label="Preview research-summary.pdf" aria-haspopup="dialog" onClick={() => { open.value = true; }} />'}>
        <AttachmentDialogPreview />
      </Example>
      <SectionHeading id="accessibility">Accessibility</SectionHeading>
      <Notes>Give each icon-only action and each full-card trigger an accessible name. Use a link for navigation and a button for an action. Make a group focusable if it has no focusable children. Include status text, so users do not have to rely on color.</Notes>
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      {attachmentParts.map((title) => <ApiSection key={title} id={title.toLowerCase()} title={title} description={title === "Attachment" ? "The root attachment card." : "A part of the attachment card."}
        rows={title === "Attachment" ? [["state", "AttachmentState | ReadonlySignal<AttachmentState>", '"done"'], ["size", "AttachmentSize", '"default"'], ["orientation", "AttachmentOrientation", '"horizontal"'], ...classRow]
          : title === "AttachmentMedia" ? [["variant", '"icon" | "image"', '"icon"'], ...classRow]
          : title === "AttachmentAction" ? [["size", "ButtonProps['size']", '"icon-xs"'], ["variant", "ButtonProps['variant']", '"ghost"'], ...classRow]
          : title === "AttachmentTrigger" ? [["as", '"a" | "button"', '"button"'], ...classRow] : classRow} />)}
    </ComponentPageLayout>
  );
}

const bubbleCode = `<BubbleGroup class="max-w-sm gap-4 py-4">
  <Bubble align="end"><BubbleContent>Hey there! What’s up?</BubbleContent></Bubble>
  <BubbleGroup>
    <Bubble variant="muted"><BubbleContent>Hey! Want to see chat bubbles?</BubbleContent></Bubble>
    <Bubble variant="muted">
      <BubbleContent>I can group messages, switch sides, and keep the whole thread easy to scan.</BubbleContent>
      <BubbleReactions role="img" aria-label="Reaction: thumbs up">👍</BubbleReactions>
    </Bubble>
  </BubbleGroup>
  <Bubble align="end"><BubbleContent>Sure. Hit me with your best demo.</BubbleContent></Bubble>
  <Bubble variant="muted">
    <BubbleContent>Yes. You are reading a demo that is demoing itself.</BubbleContent>
    <BubbleReactions role="img" aria-label="Reactions: thumbs up, fire, eyes, and two more"><span>👍</span><span>🔥</span><span>👀</span><span>+2</span></BubbleReactions>
  </Bubble>
</BubbleGroup>`;

function BubbleMainPreview() {
  return (
    <BubbleGroup class="max-w-sm gap-4 py-4">
      <Bubble align="end"><BubbleContent>Hey there! What’s up?</BubbleContent></Bubble>
      <BubbleGroup>
        <Bubble variant="muted"><BubbleContent>Hey! Want to see chat bubbles?</BubbleContent></Bubble>
        <Bubble variant="muted">
          <BubbleContent>I can group messages, switch sides, and keep the whole thread easy to scan.</BubbleContent>
          <BubbleReactions role="img" aria-label="Reaction: thumbs up">👍</BubbleReactions>
        </Bubble>
      </BubbleGroup>
      <Bubble align="end"><BubbleContent>Sure. Hit me with your best demo.</BubbleContent></Bubble>
      <Bubble variant="muted">
        <BubbleContent>Yes. You are reading a demo that is demoing itself.</BubbleContent>
        <BubbleReactions role="img" aria-label="Reactions: thumbs up, fire, eyes, and two more"><span>👍</span><span>🔥</span><span>👀</span><span>+2</span></BubbleReactions>
      </Bubble>
    </BubbleGroup>
  );
}

const bubbleVariants = ["default", "secondary", "muted", "tinted", "outline", "ghost", "destructive"] as const satisfies readonly BubbleVariant[];
const bubbleVariantCode = bubbleVariants.map((variant) => `<Bubble variant="${variant}"><BubbleContent>${variant}</BubbleContent></Bubble>`).join("\n");

function ReactionExample() {
  const liked = useSignal(false);
  const count = useComputed(() => liked.value ? 2 : 1);
  return (
    <>
      <Bubble variant="muted" align="end">
        <BubbleContent>I added tests for the chat.</BubbleContent>
        <BubbleReactions align="start" role="img" aria-label="Reactions: thumbs up and surprised"><span>👍</span><span>😮</span></BubbleReactions>
      </Bubble>
      <Bubble variant="muted">
        <BubbleContent>All 142 tests passed.</BubbleContent>
        <BubbleReactions>
          <Button size="xs" variant="ghost" aria-label="Toggle thumbs-up reaction" aria-pressed={liked}
            onClick={() => { liked.value = !liked.value; }}>
            👍 {count}
          </Button>
        </BubbleReactions>
      </Bubble>
      <Bubble align="end">
        <BubbleContent>Looking good!</BubbleContent>
        <BubbleReactions side="top" align="start" role="img" aria-label="Reactions: party popper and clapping hands"><span>🎉</span><span>👏</span></BubbleReactions>
      </Bubble>
    </>
  );
}

const reviewSummary = "The accessibility review found two focus states that were hard to see in dark mode.";
const reviewDetails = "The dialog and drawer are fine. The menu needs separate hover and focus styles. That change keeps keyboard focus visible when the pointer is not over the menu.";

function CollapsibleBubble() {
  return (
    <Bubble variant="muted" align="end">
      <BubbleContent>
        <p>{reviewSummary}</p>
        <Collapsible>
          <CollapsibleTrigger className="mt-1 inline-flex items-center gap-1 underline underline-offset-3">
            <span class="group-open/collapsible:hidden">Show more</span>
            <span class="hidden group-open/collapsible:inline">Show less</span>
            <ChevronDown class="size-3 group-open/collapsible:rotate-180" />
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2">{reviewDetails}</CollapsibleContent>
        </Collapsible>
      </BubbleContent>
    </Bubble>
  );
}

const popoverCode = `<Bubble variant="destructive">
  <BubbleContent>Failed to run the command.</BubbleContent>
  <BubbleReactions>
    <Popover>
      <PopoverTrigger aria-label="Show error details"><Info /></PopoverTrigger>
      <PopoverContent>Command failed with exit code 1.</PopoverContent>
    </Popover>
  </BubbleReactions>
</Bubble>`;

function BubblePopoverPreview() {
  return (
    <Bubble variant="destructive">
      <BubbleContent>Failed to run the command.</BubbleContent>
      <BubbleReactions>
        <Popover>
          <PopoverTrigger aria-label="Show error details" className="inline-flex size-6 items-center justify-center"><Info class="size-4" /></PopoverTrigger>
          <PopoverContent align="end" side="top" className="w-52" aria-label="Error details">
            <p class="text-sm font-medium">Command failed with exit code 1.</p>
            <p class="pt-1 text-sm text-muted-foreground">Could not open pnpm-lock.yaml.</p>
          </PopoverContent>
        </Popover>
      </BubbleReactions>
    </Bubble>
  );
}

export const bubbleDoc: ComponentDoc = {
  slug: "bubble", title: "Bubble", category: "Display",
  description: "Display conversation text with variants, alignment, and optional reactions.",
  exportName: "Bubble", preview: BubbleMainPreview,
  mini: () => <BubbleGroup class="max-w-sm">
    <Bubble align="end"><BubbleContent>Are we ready?</BubbleContent></Bubble>
    <Bubble variant="muted"><BubbleContent>Ready to go.</BubbleContent></Bubble>
  </BubbleGroup>,
  code: bubbleCode,
};

export function BubbleComponentPage() {
  return (
    <ComponentPageLayout slug={bubbleDoc.slug} title={bubbleDoc.title} description={bubbleDoc.description}
      preview={<BubbleMainPreview />} previewCode={bubbleCode}
      sectionIdOverrides={{ "Show More / Collapsible": "show-more--collapsible" }}
      sections={["Installation", "Usage", "Composition", "Features", "Variants", "Alignment", "Bubble Group", "Links and Buttons", "Reactions", "Show More / Collapsible", "Tooltip", "Popover", "Accessibility", "API Reference", "Bubble", "BubbleContent", "BubbleReactions", "BubbleGroup"]}
    >
      <Usage imports={'import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from "@/components/ui/bubble";'}
        example={bubbleCode} composition={"BubbleGroup\n└── Bubble\n    ├── BubbleContent\n    └── BubbleReactions"} />
      <SectionHeading id="features">Features</SectionHeading>
      <Notes>Choose a variant for the message content. Place the bubble at the start or end of a thread. Add reactions without changing the message text.</Notes>
      <Example title="Variants" code={bubbleVariantCode}>
        {bubbleVariants.map((variant) => <Bubble key={variant} variant={variant}><BubbleContent>{variant}</BubbleContent></Bubble>)}
      </Example>
      <Example title="Alignment" code={'<Bubble align="start"><BubbleContent>At the start</BubbleContent></Bubble>\n<Bubble align="end"><BubbleContent>At the end</BubbleContent></Bubble>'}>
        <Bubble align="start" variant="muted"><BubbleContent>At the start</BubbleContent></Bubble>
        <Bubble align="end"><BubbleContent>At the end</BubbleContent></Bubble>
      </Example>
      <Example title="Bubble Group" code={`<BubbleGroup>
  <Bubble variant="muted"><BubbleContent>Want to see chat bubbles?</BubbleContent></Bubble>
  <Bubble variant="muted"><BubbleContent>Group consecutive messages.</BubbleContent></Bubble>
</BubbleGroup>`}>
        <BubbleGroup><Bubble variant="muted"><BubbleContent>Want to see chat bubbles?</BubbleContent></Bubble><Bubble variant="muted"><BubbleContent>Group consecutive messages.</BubbleContent></Bubble></BubbleGroup>
      </Example>
      <Example title="Links and Buttons" code={'<BubbleContent as="a" href="#usage">Read usage</BubbleContent>\n<BubbleContent as="button" onClick={handleClick}>I forgot my password</BubbleContent>'}>
        <Bubble variant="outline"><BubbleContent as="a" href="#usage">Read usage</BubbleContent></Bubble>
        <Bubble variant="tinted" align="end"><BubbleContent as="button" onClick={() => { toast("You selected password help"); }}>I forgot my password</BubbleContent></Bubble>
      </Example>
      <Example title="Reactions" code={'<BubbleReactions align="start" role="img" aria-label="Reaction: thumbs up">👍</BubbleReactions>'}><ReactionExample /></Example>
      <Example title="Show More / Collapsible" id="show-more--collapsible" code={'<BubbleContent>\n  <Collapsible>\n    <CollapsibleTrigger>Show more</CollapsibleTrigger>\n    <CollapsibleContent>{details}</CollapsibleContent>\n  </Collapsible>\n</BubbleContent>'}><CollapsibleBubble /></Example>
      <Example title="Tooltip" code={'<BubbleReactions>\n  <Tooltip>\n    <TooltipTrigger aria-label="Read receipt"><Check /></TooltipTrigger>\n    <TooltipContent>Read at 4:32 PM</TooltipContent>\n  </Tooltip>\n</BubbleReactions>'}>
        <Bubble align="end">
          <BubbleContent>Yes, I removed it from the registry.</BubbleContent>
          <BubbleReactions>
            <Tooltip>
              <TooltipTrigger aria-label="Read receipt" className="inline-flex size-6 items-center justify-center"><Check class="size-4" /></TooltipTrigger>
              <TooltipContent>Read at 4:32 PM</TooltipContent>
            </Tooltip>
          </BubbleReactions>
        </Bubble>
      </Example>
      <Example title="Popover" code={popoverCode}><BubblePopoverPreview /></Example>
      <SectionHeading id="accessibility">Accessibility</SectionHeading>
      <Notes>Include a text label for a static group of reactions. Give reaction buttons accessible names and set <code>aria-pressed</code> for toggles. Use a native link for navigation and a native button for an action.</Notes>
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <ApiSection id="bubble" title="Bubble" description="The root conversation bubble." rows={[["variant", "BubbleVariant", '"default"'], ["align", "BubbleAlignment", '"start"'], ...classRow]} />
      <ApiSection id="bubblecontent" title="BubbleContent" description="The visible text, link, or button." rows={[["as", '"div" | "a" | "button"', '"div"'], ...classRow]} />
      <ApiSection id="bubblereactions" title="BubbleReactions" description="A row of reactions or controls." rows={[["side", '"top" | "bottom"', '"bottom"'], ["align", "BubbleAlignment", '"end"'], ...classRow]} />
      <ApiSection id="bubblegroup" title="BubbleGroup" description="A group of consecutive bubbles." rows={classRow} />
    </ComponentPageLayout>
  );
}

const messageCode = `<Message align="end">
  <MessageAvatar><Avatar><AvatarFallback>ME</AvatarFallback></Avatar></MessageAvatar>
  <MessageContent>
    <Bubble><BubbleContent>It’s a one-line change.</BubbleContent></Bubble>
    <MessageFooter>Delivered</MessageFooter>
  </MessageContent>
</Message>`;

type Participant = "me" | "oliver";
const participants = {
  me: { src: "/demo-avatars/10.png", name: "Me", fallback: "ME" },
  oliver: { src: "/demo-avatars/02.png", name: "Oliver", fallback: "OL" },
} satisfies Record<Participant, { src: string; name: string; fallback: string }>;

function ConversationAvatar({ person }: { person: Participant }) {
  return (
    <MessageAvatar>
      <Avatar><AvatarImage src={participants[person].src} alt={participants[person].name} /><AvatarFallback>{participants[person].fallback}</AvatarFallback></Avatar>
    </MessageAvatar>
  );
}

function MessageMainPreview() {
  return (
    <div class={previewClass}>
      <Message align="end">
        <ConversationAvatar person="me" />
        <MessageContent><Bubble><BubbleContent>Deploying to prod real quick.</BubbleContent></Bubble></MessageContent>
      </Message>
      <Message>
        <ConversationAvatar person="oliver" />
        <MessageContent><Bubble variant="muted"><BubbleContent>It’s 4:55 PM. On a Friday.</BubbleContent></Bubble></MessageContent>
      </Message>
      <Message align="end">
        <ConversationAvatar person="me" />
        <MessageContent><Bubble><BubbleContent>It’s a one-line change.</BubbleContent></Bubble><MessageFooter>Delivered</MessageFooter></MessageContent>
      </Message>
      <Message>
        <ConversationAvatar person="oliver" />
        <MessageContent>
          <BubbleGroup>
            <Bubble variant="muted"><BubbleContent>It’s always a one-line change 😭.</BubbleContent></Bubble>
            <Bubble variant="muted"><BubbleContent>Alright, let me take a look.</BubbleContent><BubbleReactions role="img" aria-label="Reaction: thumbs up">👍</BubbleReactions></Bubble>
          </BubbleGroup>
        </MessageContent>
      </Message>
      <Marker role="status"><MarkerContent class="shimmer"><span class="font-medium">Oliver</span> is typing…</MarkerContent></Marker>
    </div>
  );
}

const messageText = "The install failure is coming from the workspace package.";

function MessageActionsExample() {
  const feedback = useSignal<"like" | "dislike" | null>(null);
  const failed = useSignal(true);
  return (
    <>
      <Message>
        <MessageContent>
          <Bubble variant="muted"><BubbleContent>{messageText}</BubbleContent></Bubble>
          <MessageFooter class="gap-1">
            <CopyButton aria-label="Copy message" value={messageText} />
            <Button type="button" size="icon-xs" variant="ghost" aria-label="Like message" aria-pressed={feedback.value === "like"} onClick={() => { feedback.value = feedback.value === "like" ? null : "like"; }}>👍</Button>
            <Button type="button" size="icon-xs" variant="ghost" aria-label="Dislike message" aria-pressed={feedback.value === "dislike"} onClick={() => { feedback.value = feedback.value === "dislike" ? null : "dislike"; }}>👎</Button>
          </MessageFooter>
        </MessageContent>
      </Message>
      <Message align="end">
        <MessageContent>
          <Bubble><BubbleContent>Send me a link. I’ll take a look.</BubbleContent></Bubble>
          <MessageFooter class="gap-2">
            <span role="status" class={failed.value ? "text-destructive" : ""}>{failed.value ? "Failed to send" : "Delivered"}</span>
            {failed.value && <Button type="button" size="xs" variant="ghost" onClick={() => { failed.value = false; }}>Retry</Button>}
          </MessageFooter>
        </MessageContent>
      </Message>
    </>
  );
}

const messageAttachmentCode = `<Message>
  <MessageContent>
    <Bubble variant="muted"><BubbleContent>Here is the report.</BubbleContent></Bubble>
    <Attachment>
      <AttachmentMedia><Bookmark /></AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>sales-dashboard.pdf</AttachmentTitle>
        <AttachmentDescription>PDF · 2.4 MB</AttachmentDescription>
      </AttachmentContent>
    </Attachment>
  </MessageContent>
</Message>`;

function MessageAttachmentExample() {
  const workspace = images[0];
  return (
    <>
      <Message align="end">
        <MessageContent>
          <Attachment orientation="vertical"><AttachmentMedia variant="image"><img src={workspace.src} alt={workspace.alt} /></AttachmentMedia></Attachment>
          <Bubble><BubbleContent>Can you add this image to the PDF cover?</BubbleContent></Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageContent>
          <Bubble variant="muted"><BubbleContent>Here is the report.</BubbleContent></Bubble>
          <Attachment>
            <AttachmentMedia><Bookmark /></AttachmentMedia>
            <AttachmentContent><AttachmentTitle>sales-dashboard.pdf</AttachmentTitle><AttachmentDescription>PDF · 2.4 MB</AttachmentDescription></AttachmentContent>
            <AttachmentActions><CopyButton aria-label="Copy PDF file name" value="sales-dashboard.pdf" /></AttachmentActions>
          </Attachment>
        </MessageContent>
      </Message>
    </>
  );
}

export const messageDoc: ComponentDoc = {
  slug: "message", title: "Message", category: "Display",
  description: "Lay out message content, avatars, sender details, and actions in a conversation.",
  exportName: "Message", preview: MessageMainPreview,
    mini: () => <Message><ConversationAvatar person="oliver" /><MessageContent><Bubble variant="muted"><BubbleContent>See you at five.</BubbleContent></Bubble></MessageContent></Message>, code: messageCode,
};

export function MessageComponentPage() {
  return (
    <ComponentPageLayout slug={messageDoc.slug} title={messageDoc.title} description={messageDoc.description}
      preview={<MessageMainPreview />} previewCode={messageCode}
      sections={["Installation", "Usage", "Composition", "Features", "Avatar", "Group", "Header and Footer", "Actions", "Attachment", "Accessibility", "API Reference", "Message", "MessageGroup", "MessageAvatar", "MessageContent", "MessageHeader", "MessageFooter"]}
    >
      <Usage imports={'import { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader } from "@/components/ui/message";'}
        example={messageCode} composition={"MessageGroup\n└── Message\n    ├── MessageAvatar\n    └── MessageContent\n        ├── MessageHeader\n        ├── Bubble or Attachment\n        └── MessageFooter"} />
      <SectionHeading id="features">Features</SectionHeading>
      <Notes>Use a message to place an avatar next to its content. Add a header for the sender or time and a footer for actions or delivery status. Place messages from the current user at the end of the conversation.</Notes>
      <Example title="Avatar" code={messageCode}>
        <Message>
          <ConversationAvatar person="oliver" />
          <MessageContent><Bubble variant="muted"><BubbleContent>Ready to review.</BubbleContent></Bubble></MessageContent>
        </Message>
        <Message align="end">
          <ConversationAvatar person="me" />
          <MessageContent><Bubble><BubbleContent>Taking a look.</BubbleContent></Bubble></MessageContent>
        </Message>
      </Example>
      <Example title="Group" code={'<MessageGroup>\n  <Message><MessageContent>First message</MessageContent></Message>\n  <Message><MessageContent>Second message</MessageContent></Message>\n</MessageGroup>'}>
        <MessageGroup>
          <Message><MessageContent><Bubble variant="muted"><BubbleContent>The changes are ready.</BubbleContent></Bubble></MessageContent></Message>
          <Message><MessageContent><Bubble variant="muted"><BubbleContent>All tests passed.</BubbleContent></Bubble></MessageContent></Message>
        </MessageGroup>
      </Example>
      <Example title="Header and Footer" code={'<MessageContent>\n  <MessageHeader>Oliver · 4:32 PM</MessageHeader>\n  <Bubble><BubbleContent>I shared the notes.</BubbleContent></Bubble>\n  <MessageFooter>Delivered</MessageFooter>\n</MessageContent>'}>
        <Message>
          <ConversationAvatar person="oliver" />
          <MessageContent><MessageHeader>Oliver · 4:32 PM</MessageHeader><Bubble variant="muted"><BubbleContent>I shared the notes.</BubbleContent></Bubble><MessageFooter>Delivered</MessageFooter></MessageContent>
        </Message>
      </Example>
      <Example title="Actions" code={'<MessageFooter>\n  <Button aria-label="Copy message" onClick={copyMessage}><Copy /></Button>\n</MessageFooter>'}><MessageActionsExample /></Example>
      <Example title="Attachment" code={messageAttachmentCode}><MessageAttachmentExample /></Example>
      <SectionHeading id="accessibility">Accessibility</SectionHeading>
      <Notes>Add accessible names to icon-only actions. Show delivery and error states as text. When the delivery status changes, use <code>role="status"</code> on the text.</Notes>
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <ApiSection id="message" title="Message" description="The root message row." rows={[["align", '"start" | "end"', '"start"'], ...classRow]} />
      <ApiSection id="messagegroup" title="MessageGroup" description="A group of closely related rows." rows={classRow} />
      <ApiSection id="messageavatar" title="MessageAvatar" description="The sender avatar slot." rows={classRow} />
      <ApiSection id="messagecontent" title="MessageContent" description="The stack of message content." rows={classRow} />
      <ApiSection id="messageheader" title="MessageHeader" description="The sender details or timestamp." rows={classRow} />
      <ApiSection id="messagefooter" title="MessageFooter" description="The actions or delivery status." rows={classRow} />
    </ComponentPageLayout>
  );
}
