import { useComputed, useSignal, useSignalEffect } from "@preact/signals";
import type { ComponentChildren } from "preact";
import {
  Bubble, BubbleContent, Button, CodeBlock, ContextIndicator, Message, MessageContent,
  Subagent, Tool, Trace, type ContextUsage, type SubagentRun, type ToolState, type WorkflowStep,
} from "@0xjimmy/preact-ui-components";
import { Preview, SectionHeading } from "../../site/page";
import type { AiDoc } from "./index";
import { useFixtureReplay } from "./replay";

const usage = { input: 8420, output: 1260, reasoning: 980, limit: 128000 } satisfies ContextUsage;

function ContextDemo() {
  return <div class="flex h-52 items-start justify-center py-5"><ContextIndicator usage={usage} /></div>;
}

const work = [
  { action: "Find the cache key", output: "scripts/optimize-images.ts:14: const cacheKey = process.env.COMMIT_SHA" },
  { action: "Read the image optimization script", output: "The cache key changes when the commit changes." },
  { action: "Count the image files", output: "1,240 image files." },
] as const;

function subagentAt(current: number): SubagentRun {
  const done = current >= work.length;
  const steps: WorkflowStep[] = work.slice(0, current + 1).map(({ action, output }, index) => ({
    id: String(index), title: action, status: index < current ? "done" : "running",
    ...(index < current ? { details: <CodeBlock code={output} mode="terminal" size="sm" /> } : {}),
  }));
  return {
    name: "the research agent",
    state: done ? "done" : "running",
    steps,
    ...(done ? { result: "The cache uses the commit SHA. Every new commit processes all 1,240 images again." } : {}),
  };
}

function Conversation({ question, children }: { question: string; children: ComponentChildren }) {
  return (
    <div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6">
      <Message align="end"><MessageContent><Bubble align="end" variant="muted"><BubbleContent>{question}</BubbleContent></Bubble></MessageContent></Message>
      {children}
    </div>
  );
}

function SubagentDemo() {
  const replay = useFixtureReplay(work.length, 620);
  const run = useComputed(() => subagentAt(replay.step.value));
  return (
    <Conversation question="Why does image optimization rerun on every deploy?">
      <Message><MessageContent>
        <Subagent key={replay.cycle.value} run={run} />
        {!replay.running.value && <p>Use a cache key based on the image files instead of the commit SHA.</p>}
      </MessageContent></Message>
      <Button type="button" variant="outline" size="sm" onClick={replay.start} disabled={replay.running.value} class="mt-auto self-start">Replay</Button>
    </Conversation>
  );
}

const tools = [
  { name: "node --version", result: { kind: "succeeded", output: "v24.18.0" } },
  { name: "npm --version", result: { kind: "succeeded", output: "11.6.2" } },
  { name: "pnpm --version", result: { kind: "error", message: "command not found: pnpm" } },
] as const satisfies readonly { name: string; result: ToolState }[];

function ToolDemo() {
  const replay = useFixtureReplay(tools.length, 580);
  const step = replay.step.value;
  return (
    <Conversation question="Which package managers are installed?">
      <Message><MessageContent>
        {tools.slice(0, step + 1).map(({ name, result }, index) => <Tool key={`${name}:${replay.cycle.value}`} name={name} state={step > index ? result : { kind: "running" }} />)}
        {!replay.running.value && <p>Node 24 and npm 11 are installed. pnpm is not.</p>}
      </MessageContent></Message>
      <Button type="button" variant="outline" size="sm" onClick={replay.start} disabled={replay.running.value} class="mt-auto self-start">Replay</Button>
    </Conversation>
  );
}

function ToolStates() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-2">
      <Tool name="git status --short" state={{ kind: "succeeded", output: " M app.tsx\n M components/chat.tsx" }} />
      <Tool name="pnpm dev" state={{ kind: "error", message: "Command timed out." }} />
      <Tool name="remove generated preview" state={{ kind: "denied" }} />
      <Tool name="pnpm test" state={{ kind: "running" }} />
    </div>
  );
}

const packageOutput = `{
  "name": "preact-chat",
  "private": true,
  "dependencies": {
    "preact": "^10.27.0",
    "@preact/signals": "^2.0.0"
  }
}`;

function ToolSheetDemo() {
  const sent = useSignal(false);
  return (
    <Conversation question="Which Preact version does this app use?">
      {sent.value && <Message><MessageContent>
        <Tool name="read package.json" title="Read package.json" state={{ kind: "succeeded", output: packageOutput }} outputDisplay="sheet" outputLabel="package.json" />
        <p>This example uses Preact 10.</p>
      </MessageContent></Message>}
      <Button type="button" variant="outline" size="sm" class="mt-auto self-start" onClick={() => { sent.value = !sent.peek(); }}>{sent.value ? "Reset" : "Send message"}</Button>
    </Conversation>
  );
}

const requested: ToolState = { kind: "approval-requested", description: "This fixture only changes the preview shown here." };

function ToolApprovalDemo() {
  const state = useSignal<ToolState | undefined>(undefined);
  const running = useComputed(() => state.value?.kind === "running");
  useSignalEffect(() => {
    if (!running.value) return;
    const id = window.setTimeout(() => { state.value = { kind: "succeeded", output: "The demo preview was marked as cleared." }; }, 550);
    return () => window.clearTimeout(id);
  });
  const current = state.value;

  return (
    <Conversation question="Clear the generated preview.">
      {current !== undefined && <Message><MessageContent>
        <Tool name="clear the preview" state={current} onDecision={(approved) => { state.value = approved ? { kind: "running" } : { kind: "denied" }; }} />
        {current.kind === "denied" && <p>The preview is unchanged.</p>}
        {current.kind === "succeeded" && <p>The demo preview is clear.</p>}
      </MessageContent></Message>}
      <Button type="button" variant="outline" size="sm" class="mt-auto self-start" onClick={() => { state.value = current === undefined ? requested : undefined; }} disabled={running.value}>
        {current === undefined ? "Send message" : "Reset"}
      </Button>
    </Conversation>
  );
}

const contextCode = `import { ContextIndicator } from "@/components/ai/context";

<ContextIndicator usage={{ input: 8420, output: 1260, reasoning: 980, limit: 128000 }} />`;

const subagentCode = `import { Subagent } from "@/components/ai/subagent";

<Subagent run={{ name: "the research agent", state: "done", steps, result: "The cache key uses the commit SHA." }} />`;

const toolCode = `import { Tool } from "@/components/ai/tool";

<Tool name="node --version" state={{ kind: "succeeded", output: "v24.18.0" }} />`;

export const inspectionAiDocs = [
  {
    slug: "context",
    title: "Context",
    description: "Show the portion of the context window used by a conversation.",
    code: contextCode, preview: ContextDemo,
    examples: () => <>
      <SectionHeading id="token-usage">Token usage</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Pass the token counts and context limit from your app. The indicator adds the counts, divides by the limit, and shows the breakdown on hover or focus. Omit reasoning when the app does not report it.</p>
    </>,
  },
  {
    slug: "subagent",
    title: "Subagent",
    description: "Show a subagent run, its activity, and its result.",
    code: subagentCode, preview: SubagentDemo,
    mini: () => <Subagent run={subagentAt(work.length)} />,
    examples: () => <>
      <SectionHeading id="running">Running</SectionHeading>
      <Preview className="mt-3" code={'<Subagent run={{ name: "the research agent", state: "running", steps }} />'}><Subagent run={subagentAt(1)} class="max-w-sm" /></Preview>
      <SectionHeading id="details">Details</SectionHeading>
      <Preview className="mt-3" code={'<Subagent defaultOpen run={{ name: "the research agent", state: "done", steps, model: "Local model", tools: ["readFile"], durationSeconds: 48 }} />'}>
        <Subagent defaultOpen class="max-w-sm" run={{ ...subagentAt(work.length), prompt: "Find why image optimization reruns on every deploy.", model: "Local model", tools: ["readFile"], durationSeconds: 48 }} />
      </Preview>
      <SectionHeading id="api-reference">API reference</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Pass a <code>SubagentRun</code> value or read-only Signal. A run contains its name, status, and workflow steps. Add model, tool names, duration, the prompt, or a result when you have them.</p>
    </>,
  },
  {
    slug: "tool",
    title: "Tool",
    description: "Show a tool call, approval request, or result.",
    code: toolCode, preview: ToolDemo,
    mini: () => <Trace><Tool name="git status" state={{ kind: "succeeded", output: " M app.tsx" }} /></Trace>,
    examples: () => <>
      <SectionHeading id="states">States</SectionHeading>
      <Preview className="mt-3" code={toolCode}><ToolStates /></Preview>
      <SectionHeading id="output-in-a-sheet">Output in a sheet</SectionHeading>
      <Preview className="mt-3" code={'<Tool name="read package.json" title="Read package.json" state={{ kind: "succeeded", output }} outputDisplay="sheet" outputLabel="package.json" />'}><ToolSheetDemo /></Preview>
      <SectionHeading id="approval">Approval</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Use <code>onDecision</code> to handle the user's choice. The component does not run the tool. This example changes only local fixture state.</p>
      <Preview className="mt-3" code={'<Tool name="clear the preview" state={toolState} onDecision={decide} />'}><ToolApprovalDemo /></Preview>
      <SectionHeading id="api-reference">API reference</SectionHeading>
      <CodeBlock class="mt-3" code={'ToolState\n  { kind: "running" }\n  | { kind: "succeeded"; output?: string }\n  | { kind: "error"; message: string }\n  | { kind: "denied" }\n  | { kind: "approval-requested"; description: string }'} />
    </>,
  },
] as const satisfies readonly AiDoc[];
