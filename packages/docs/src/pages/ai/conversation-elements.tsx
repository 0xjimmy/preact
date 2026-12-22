import { useSignal } from "@preact/signals";
import {
  AiChat, AiMessage, Button, Checkpoint, Confirmation, ModelSelector, PromptInput, Typography,
  type ChatMessage, type ConfirmationState, type ModelOption, type PromptSubmission,
} from "@0xjimmy/preact-ui-components";
import { Preview, SectionHeading } from "../../site/page";
import type { AiDoc } from "./index";

const models: readonly ModelOption[] = [
  { id: "rapid", name: "Rapid", group: "Local examples" },
  { id: "deep", name: "Deep", group: "Local examples" },
  { id: "offline", name: "Offline", group: "Unavailable", disabled: true },
];
const initial: readonly ChatMessage[] = [
  { id: "user", role: "user", content: "How should I organize my notes?" },
  { id: "assistant", role: "assistant", content: "Start with a short table of contents. Put decisions next to the context that led to them." },
];

function ChatDemo() {
  const messages = useSignal(initial);
  function send({ text, files }: PromptSubmission) {
    const id = String(messages.peek().length);
    messages.value = [
      ...messages.peek(), { id: id + "-user", role: "user", content: text || files.map(({ name }) => name).join(", ") },
      { id: id + "-assistant", role: "assistant", content: "This is a local fixture. No request was sent to an AI service." },
    ];
  }
  return <div class="w-full"><AiChat messages={messages.value} composer={<PromptInput onSend={send} />} /></div>;
}

function PromptDemo({ options = true }: { options?: boolean }) {
  const submitted = useSignal<PromptSubmission | null>(null);
  return <div class="grid w-full gap-3">
    <PromptInput {...(options ? { models, efforts: ["Low", "Medium", "High"] } : {})}
      onSend={(value) => { submitted.value = value; }} />
    {submitted.value !== null && <p role="status" class="text-sm">
      Sent {submitted.value.text || `${submitted.value.files.length} file(s)`}{submitted.value.model ? ` using ${submitted.value.model}` : ""}.
    </p>}
  </div>;
}

function ModelDemo() {
  const selected = useSignal("rapid");
  return <div class="grid w-full max-w-64 gap-2">
    <ModelSelector models={models} value={selected} onChange={(event) => { selected.value = event.currentTarget.value; }} />
    <p role="status" class="text-sm">Selected: {selected}</p>
  </div>;
}

function MessageDemo() {
  const feedback = useSignal(false);
  return <div class="grid w-full gap-4">
    <AiMessage role="user">Draft a release note for the new calendar.</AiMessage>
    <AiMessage role="assistant" actions={<Button variant="ghost" size="sm" aria-pressed={feedback.value}
      onClick={() => { feedback.value = !feedback.peek(); }}>Helpful</Button>}>
      <Typography as="h2" variant="h4">Calendar available</Typography>
      <Typography>Select dates with a mouse or keyboard. The calendar has a right-to-left layout option.</Typography>
    </AiMessage>
  </div>;
}

function CheckpointDemo() {
  const restored = useSignal(false);
  return <div class="grid w-full gap-3">
    <AiMessage role="assistant">I saved the first draft.</AiMessage>
    <Checkpoint onRestore={() => { restored.value = true; }}>Restore checkpoint</Checkpoint>
    <p role="status" class="text-sm text-muted-foreground">{restored.value ? "Restored the first draft." : "Current version has unsaved edits."}</p>
  </div>;
}

function ConfirmationDemo() {
  const state = useSignal<ConfirmationState>("pending");
  return <div class="grid w-full gap-3">
    <Confirmation title="Send a draft?" state={state.value} onDecision={(value) => { state.value = value; }}>
      <p>Review the draft before you approve the send. This example does not send a message.</p>
    </Confirmation>
    {state.value !== "pending" && <Button variant="outline" onClick={() => { state.value = "pending"; }}>Reset example</Button>}
  </div>;
}

function PromptExamples() {
  return <>
    <SectionHeading id="attachments">Attachments</SectionHeading>
    <p class="py-2 text-sm">Choose local files and remove any file before you submit. The component gives the caller the files. It does not upload them.</p>
    <SectionHeading id="model-and-effort">Model and Effort</SectionHeading>
    <p class="py-2 text-sm">Pass your own options. Read the selected model and effort with the submitted prompt.</p>
    <SectionHeading id="keyboard">Keyboard</SectionHeading>
    <Preview code={'<PromptInput onSend={handleSend} />'}><PromptDemo options={false} /></Preview>
    <p class="py-2 text-sm">Press Enter to send. Press Shift+Enter to add a line.</p>
  </>;
}

function MessageExamples() {
  return <>
    <SectionHeading id="actions">Actions</SectionHeading>
    <p class="py-2 text-sm">Pass feedback, copy, or retry controls through the actions prop.</p>
    <SectionHeading id="markdown">Markdown</SectionHeading>
    <p class="py-2 text-sm">Pass Preact children for formatted text. If the source is untrusted, render it as text. The component does not include a Markdown parser or render raw HTML.</p>
  </>;
}

export const conversationAiDocs: readonly AiDoc[] = [
  { slug: "chat", title: "Chat", description: "Compose a scrollable conversation with a prompt.", preview: ChatDemo,
    mini: () => <AiChat messages={initial} scrollerClassName="h-48" />,
    code: 'import { AiChat } from "@/components/ai/chat";\n\n<AiChat messages={messages} composer={<PromptInput onSend={handleSend} />} />' },
  { slug: "prompt-input", title: "Prompt Input", description: "Send text and local files with model and effort options.", preview: () => <PromptDemo />, examples: PromptExamples,
    code: 'import { PromptInput } from "@/components/ai/prompt-input";\n\n<PromptInput onSend={handleSend} models={models} efforts={["Low", "High"]} />' },
  { slug: "model-selector", title: "Model Selector", description: "Choose from a typed list of caller-supplied models.", preview: ModelDemo,
    code: 'import { ModelSelector } from "@/components/ai/model-selector";\n\n<ModelSelector models={models} name="model" />' },
  { slug: "message", title: "Message", description: "Render message content and optional actions.", preview: MessageDemo,
    mini: () => <AiMessage role="assistant">You can now select a range of dates.</AiMessage>, examples: MessageExamples,
    code: 'import { AiMessage } from "@/components/ai/message";\n\n<AiMessage role="assistant">Your answer</AiMessage>' },
  { slug: "checkpoint", title: "Checkpoint", description: "Offer an action to restore a previous step in a conversation.", preview: CheckpointDemo,
    code: 'import { Checkpoint } from "@/components/ai/checkpoint";\n\n<Checkpoint onRestore={restore}>Restore checkpoint</Checkpoint>' },
  { slug: "confirmation", title: "Confirmation", description: "Ask the user to approve or deny a proposed action.", preview: ConfirmationDemo,
    code: 'import { Confirmation } from "@/components/ai/confirmation";\n\n<Confirmation title="Send a draft?" state={state} onDecision={setDecision} />' },
];
