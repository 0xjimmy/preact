import type { ComponentChildren } from "preact";
import { useSignal, useSignalEffect } from "@preact/signals";
import { useRef } from "preact/hooks";
import { Bubble, BubbleContent, Button, CodeBlock, Input, Marker, MarkerContent, Message, MessageContent,
  MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider,
  MessageScrollerViewport, useMessageScroller, useMessageScrollerScrollable, useMessageScrollerVisibility,
  type MessageScrollerProviderProps,
} from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { Preview, SectionHeading } from "../../site/page";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";

type ThreadRow = { id: string; body: string; role: "user" | "assistant" | "marker" };
const starter: readonly ThreadRow[] = [
  { id: "message-1", role: "user", body: "Can you check the design system changes?" },
  { id: "message-2", role: "assistant", body: "I checked the new button, dialog, and menu examples." },
  { id: "message-3", role: "assistant", body: "The menu needs a separate keyboard focus style in dark mode." },
  { id: "message-4", role: "user", body: "Which examples should I update?" },
  { id: "message-5", role: "assistant", body: "Start with the nested menu and the scrollable dialog." },
  { id: "message-6", role: "assistant", body: "The single-level menu already uses the correct focus token." },
  { id: "message-7", role: "marker", body: "Review complete" },
  { id: "message-8", role: "user", body: "Thanks. I’ll try those next." },
];
const responseParts = [
  "I checked that example. ",
  "The menu now shows a visible focus style. ",
  "The same change works in light and dark mode. ",
  "Run the example with the keyboard to confirm the active row.",
];

type Mode = "streaming" | "history" | "commands" | "visibility" | "anchoring" | "group";

function ThreadTools({ mode, prepend }: { mode: Mode; prepend: () => void }) {
  const commands = useMessageScroller();
  return (
    <div class="flex flex-wrap gap-2 border-b p-2">
      {mode === "history"
        ? <Button type="button" size="xs" variant="secondary" onClick={prepend}>Load earlier messages</Button>
        : <>
          <Button type="button" size="xs" variant="secondary" onClick={() => { commands.scrollToStart(); }}>Jump to start</Button>
          <Button type="button" size="xs" variant="secondary" onClick={() => { commands.scrollToMessage("message-4", { align: "center" }); }}>Jump to question</Button>
          <Button type="button" size="xs" variant="secondary" onClick={() => { commands.scrollToEnd(); }}>Jump to latest</Button>
        </>}
    </div>
  );
}

function ThreadState() {
  const { start, end } = useMessageScrollerScrollable();
  const { currentAnchorId, visibleMessageIds } = useMessageScrollerVisibility();
  return <p class="border-t px-3 py-2 text-xs text-muted-foreground">
    {start ? "More above. " : "At start. "}{end ? "More below. " : "At end. "}
    Anchor {currentAnchorId ?? "none"} · {visibleMessageIds.length} visible
  </p>;
}

function ThreadDemo({
  mode = "streaming", defaultScrollPosition = "end", scrollPreviousItemPeek = 28,
}: {
  mode?: Mode;
  defaultScrollPosition?: MessageScrollerProviderProps["defaultScrollPosition"];
  scrollPreviousItemPeek?: number;
}) {
  const rows = useSignal(starter);
  const draft = useSignal("");
  const pending = useSignal<string | null>(null);
  const currentReply = useSignal("");
  const counter = useRef(0);
  const history = useRef(0);

  useSignalEffect(() => {
    const id = pending.value;
    if (id === null) return;
    let part = 0;
    const timer = window.setInterval(() => {
      currentReply.value += responseParts[part] ?? "";
      part += 1;
      if (part >= responseParts.length) {
        window.clearInterval(timer);
        rows.value = rows.peek().map((row) => row.id === id ? { ...row, body: currentReply.peek() } : row);
        pending.value = null;
      }
    }, 220);
    return () => window.clearInterval(timer);
  });

  const addMarker = () => {
    const id = `joined-${++counter.current}`;
    rows.value = [...rows.peek(), { id, role: "marker", body: "Marcus joined the chat" }];
  };

  const prepend = () => {
    const batch = ++history.current;
    rows.value = [
      { id: `history-${batch}-1`, role: "user", body: "How should the review start?" },
      { id: `history-${batch}-2`, role: "assistant", body: "Start by reading the keyboard behavior notes." },
      { id: `history-${batch}-3`, role: "marker", body: "Earlier conversation" },
      ...rows.peek(),
    ];
  };

  return (
    <MessageScrollerProvider defaultScrollPosition={defaultScrollPosition ?? "end"} scrollPreviousItemPeek={scrollPreviousItemPeek}>
      <div class="w-full max-w-lg overflow-hidden rounded-2xl border bg-card">
        {(mode === "history" || mode === "commands" || mode === "visibility") && <ThreadTools mode={mode} prepend={prepend} />}
        {mode === "group" && <div class="border-b p-2"><Button type="button" size="xs" variant="secondary" onClick={addMarker}>Add join marker</Button></div>}
        <div class="h-72">
          <MessageScroller>
            <MessageScrollerViewport role="log" aria-label="Transcript">
              <MessageScrollerContent class="gap-3 p-4">
                {rows.value.map((row) => (
                  <MessageScrollerItem key={row.id} messageId={row.id} scrollAnchor={mode === "group" ? row.role === "marker" : row.role === "user"}>
                    {row.role === "marker" ? <Marker variant="separator"><MarkerContent>{row.body}</MarkerContent></Marker> :
                      <Message align={row.role === "user" ? "end" : "start"}>
                        <MessageContent>
                          <Bubble variant={row.role === "user" ? "default" : "muted"}>
                            <BubbleContent>{row.id === pending.value ? currentReply.value || "Thinking…" : row.body}</BubbleContent>
                          </Bubble>
                        </MessageContent>
                      </Message>}
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </div>
        {mode === "visibility" && <ThreadState />}
        {(mode === "streaming" || mode === "anchoring" || mode === "group") && (
          <form class="flex min-w-0 gap-2 border-t p-3" onSubmit={(event) => {
            event.preventDefault();
            const body = draft.peek().trim();
            if (!body || pending.peek() !== null) return;
            const key = ++counter.current;
            const id = `reply-${key}`;
            currentReply.value = "";
            rows.value = [
              ...rows.peek(), { id: `user-${key}`, role: "user", body }, { id, role: "assistant", body: "" },
            ];
            pending.value = id;
            draft.value = "";
          }}>
            <Input class="min-w-0 flex-1" aria-label="New message" placeholder="Send a message" value={draft}
              onInput={(event) => { draft.value = event.currentTarget.value; }} />
            <Button type="submit" size="sm" disabled={pending.value !== null}>Send</Button>
          </form>
        )}
      </div>
    </MessageScrollerProvider>
  );
}

const compositionCode = `<MessageScrollerProvider defaultScrollPosition="end">
  <MessageScroller class="h-72">
    <MessageScrollerViewport role="log" aria-label="Transcript">
      <MessageScrollerContent>
        {messages.map((message) => (
          <MessageScrollerItem key={message.id} messageId={message.id} scrollAnchor={message.role === "user"}>
            <Message>{message.text}</Message>
          </MessageScrollerItem>
        ))}
      </MessageScrollerContent>
    </MessageScrollerViewport>
    <MessageScrollerButton />
  </MessageScroller>
</MessageScrollerProvider>`;

export const messageScrollerDoc: ComponentDoc = {
  slug: "message-scroller", title: "Message Scroller", category: "Interaction",
  description: "Keep a streaming conversation in view while readers scroll, jump, and load history.",
  exportName: "MessageScroller", preview: () => <ThreadDemo />, code: compositionCode,
};

function Notes({ title, children }: { title: string; children: ComponentChildren }) {
  return <><SectionHeading id={title.toLowerCase().replaceAll(" ", "-")}>{title}</SectionHeading><p class="pt-2 text-sm leading-6 text-muted-foreground">{children}</p></>;
}

const examples = [
  { title: "Anchoring Turns", code: '<MessageScrollerItem messageId="new-turn" scrollAnchor />', demo: <ThreadDemo mode="anchoring" /> },
  { title: "Group Chat", code: '<MessageScrollerItem messageId="joined" scrollAnchor><Marker>Marcus joined the chat</Marker></MessageScrollerItem>', demo: <ThreadDemo mode="group" /> },
  { title: "Keeping Context Visible", code: '<MessageScrollerProvider scrollPreviousItemPeek={64}>…</MessageScrollerProvider>', demo: <ThreadDemo mode="anchoring" scrollPreviousItemPeek={64} /> },
  { title: "Following the Live Edge", code: '<MessageScrollerProvider autoScroll>…</MessageScrollerProvider>', demo: <ThreadDemo /> },
  { title: "Opening Saved Threads", code: '<MessageScrollerProvider defaultScrollPosition="last-anchor">…</MessageScrollerProvider>', demo: <ThreadDemo defaultScrollPosition="last-anchor" mode="commands" /> },
  { title: "Loading Earlier Messages", code: '<MessageScrollerViewport preserveScrollOnPrepend>…</MessageScrollerViewport>', demo: <ThreadDemo mode="history" /> },
  { title: "Jumping to Messages", code: 'const { scrollToMessage } = useMessageScroller();\nscrollToMessage("message-4", { align: "center" });', demo: <ThreadDemo mode="commands" /> },
  { title: "Tracking the Reader's Position", code: 'const { currentAnchorId, visibleMessageIds } = useMessageScrollerVisibility();', demo: <ThreadDemo mode="visibility" /> },
  { title: "Reading Scroll State", code: 'const { start, end } = useMessageScrollerScrollable();', demo: <ThreadDemo mode="visibility" /> },
] as const;

export function MessageScrollerComponentPage() {
  return (
    <ComponentPageLayout slug={messageScrollerDoc.slug} title={messageScrollerDoc.title} description={messageScrollerDoc.description}
      preview={<ThreadDemo />} previewCode={compositionCode}
      sections={["Installation", "What Makes a Great Streaming Chat Experience", "MessageScroller", "Usage", "Composition", "Core Concepts", ...examples.map(({ title }) => title), "Avoiding a Flash on Reload", "Animating New Messages", "Performance", "Virtualization", "Accessibility", "Unstyled", "API Reference"]}
    >
      <Notes title="What Makes a Great Streaming Chat Experience">Follow new output only when the reader is at the end. Keep the current turn visible as its reply grows. Do not move the reader away from earlier messages.</Notes>
      <Notes title="MessageScroller">The provider owns scroll state. Place the frame in a container with a set height.</Notes>
      <SectionHeading id="usage">Usage</SectionHeading>
      <CodeBlock variant="muted" class="mt-3" code={compositionCode} />
      <SectionHeading id="composition">Composition</SectionHeading>
      <CodeBlock syntaxHighlighting={false} class="mt-3" code={"MessageScrollerProvider\n└── MessageScroller\n    ├── MessageScrollerViewport\n    │   └── MessageScrollerContent\n    │       └── MessageScrollerItem\n    └── MessageScrollerButton"} />
      <Notes title="Core Concepts">Give each row a stable message ID. Use an anchor to identify the start of a turn.</Notes>
      {examples.map(({ title, demo, code }) => <section key={title}><SectionHeading id={title.toLowerCase().replaceAll(" ", "-")}>{title}</SectionHeading><Preview code={code} className="mt-3">{demo}</Preview></section>)}
      <Notes title="Avoiding a Flash on Reload">When the opening position is not the start, the viewport stays hidden until it applies the saved position.</Notes>
      <Notes title="Animating New Messages">Animate a message inside its row. Keep the row’s measured size stable during an entrance animation and respect reduced motion.</Notes>
      <Notes title="Performance">Scroll measurements run once per animation frame. Visibility tracking runs when a consumer requests it.</Notes>
      <Notes title="Virtualization">The current scroller measures mounted rows. A jump to an unmounted row in a populated thread returns false. Load earlier rows in batches for long transcripts.</Notes>
      <Notes title="Accessibility">Give the focusable transcript an accessible name. Let the viewport receive native scrolling keys. Label custom jump controls and do not move focus when new messages arrive.</Notes>
      <Notes title="Unstyled">The parts use native elements and forward their classes. Import the Scroll Fade utility to enable the optional fade at the end edge.</Notes>
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <ApiSection id="message-scroller-provider" title="MessageScrollerProvider" description="The owner of scroll state and commands." rows={[
        ["defaultScrollPosition", '"start" | "end" | "last-anchor"', '"start"'], ["autoScroll", "boolean", "true"],
        ["scrollPreviousItemPeek", "number", "64"], ["scrollEdgeThreshold", "number", "8"], ["scrollMargin", "number", "0"],
      ]} />
      <ApiSection id="message-scroller-item" title="MessageScrollerItem" description="A transcript row." rows={[["messageId", "string", "-"], ["scrollAnchor", "boolean", "false"]]} />
      <ApiSection id="message-scroller-viewport" title="MessageScrollerViewport" description="The native scroll container." rows={[["preserveScrollOnPrepend", "boolean", "true"]]} />
      <ApiSection id="message-scroller-button" title="MessageScrollerButton" description="A button that scrolls to an edge." rows={[["direction", '"start" | "end"', '"end"'], ["behavior", "ScrollBehavior", '"smooth"']]} />
    </ComponentPageLayout>
  );
}
