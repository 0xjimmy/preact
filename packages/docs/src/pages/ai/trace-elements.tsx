import { useComputed, useSignal } from "@preact/signals";
import {
  AiMessage, AiTerminal, Bubble, BubbleContent, Button, CodeBlock, Message, MessageContent, PromptInput, Reasoning, Suggestion, SuggestionList, Trace,
  type AiTerminalState,
} from "@0xjimmy/preact-ui-components";
import { Preview, SectionHeading } from "../../site/page";
import type { AiDoc } from "./index";
import { useFixtureReplay } from "./replay";

const examples = [
  { prompt: "Add a dark mode toggle", reply: "The theme toggle now uses the existing color-mode signal." },
  { prompt: "Fix the failing build", reply: "The app had a missing import. The build now completes." },
  { prompt: "Write tests for the form", reply: "The tests cover empty, invalid, and valid form values." },
  { prompt: "Upgrade Preact", reply: "The example checks the updated package and runs typecheck." },
  { prompt: "Add a loading state", reply: "The page shows a skeleton while the data loads." },
  { prompt: "Find unused dependencies", reply: "The audit found three packages that no source file imports." },
] as const;

function SuggestionDemo() {
  const turn = useSignal<{ prompt: string; reply: string; files: readonly string[] } | undefined>(undefined);
  const send = (prompt: string, files: readonly string[] = []) => {
    const reply = examples.find((example) => example.prompt === prompt)?.reply;
    turn.value = { prompt, reply: reply ?? "This demo has replies for the suggested prompts.", files };
  };
  return (
    <div class="flex w-full max-w-lg flex-col gap-6 py-6 text-sm">
      {turn.value !== undefined && <div class="flex flex-col gap-4" aria-live="polite">
        <AiMessage role="user">{turn.value.prompt}{turn.value.files.length > 0 && <small class="mt-1 block text-muted-foreground">{turn.value.files.join(", ")}</small>}</AiMessage>
        <AiMessage role="assistant">{turn.value.reply}</AiMessage>
      </div>}
      <div class="flex min-w-0 flex-col gap-2">
        <SuggestionList aria-label="Suggested prompts">
          {examples.map(({ prompt }) => <Suggestion key={prompt} text={prompt} onSelect={(value) => send(value)} />)}
        </SuggestionList>
        <PromptInput placeholder="Ask the agent to change your code…" onSend={({ text, files }) => send(text, files.map(({ name }) => name))} />
      </div>
    </div>
  );
}

const reasons = [
  "The deploy log has three phases. Install takes 38 seconds.",
  "The production build takes 52 seconds.",
  "\n\nImage optimization takes almost four minutes.",
  "The cache key includes the commit hash, so each deploy processes every image again.",
];
const response = "Use a cache key based on the lockfile and image directory. Reuse the images when those files do not change.";

function ReasoningReplay() {
  const replay = useFixtureReplay(reasons.length + 1, 450);
  const reasoning = useComputed(() => reasons.slice(0, replay.step.value).join(" ").trim());
  return (
    <div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6">
      <Message align="end"><MessageContent><Bubble align="end" variant="muted"><BubbleContent>Why is the checkout deploy so slow?</BubbleContent></Bubble></MessageContent></Message>
      <Message><MessageContent>
        <Trace>
          <Reasoning key={replay.cycle.value} text={reasoning} running={replay.running} duration={5} defaultOpen />
        </Trace>
        {!replay.running.value && <p>{response}</p>}
      </MessageContent></Message>
      <Button type="button" variant="outline" size="sm" class="mt-auto self-start" onClick={replay.start} disabled={replay.running.value}>Replay</Button>
    </div>
  );
}

const commands = [
  { command: "pnpm lint", lines: ["> app lint", "> eslint .", "No errors found."] },
  { command: "pnpm test", lines: ["> app test", "✓ form.test.tsx (6 tests)", "✓ chat.test.tsx (9 tests)", "15 tests passed."] },
  { command: "pnpm build", lines: ["> app build", "✓ transformed 29 modules", "✓ built static pages"] },
] as const;

const lintError = "> app lint\n> eslint .\n\napp.tsx:14:7  error  Variable is assigned a value but never used.\n\nCommand failed with exit code 1.";

function TerminalReplay() {
  const total = commands.reduce((sum, command) => sum + command.lines.length, 0);
  const replay = useFixtureReplay(total, 260);
  const progress = replay.step.value;
  const output = commands.map(({ command, lines }, index) => {
    const starts = commands.slice(0, index).reduce((sum, entry) => sum + entry.lines.length, 0);
    const count = progress - starts;
    if (count < 0) return null;
    const state: AiTerminalState = count < lines.length ? { kind: "running" } : { kind: "exited", exitCode: 0 };
    return <AiTerminal key={`${command}:${replay.cycle.value}`} command={command} state={state} output={lines.slice(0, count).join("\n")} />;
  });
  return (
    <div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6">
      <Message align="end"><MessageContent><Bubble align="end" variant="muted"><BubbleContent>Run the checks, then build the app.</BubbleContent></Bubble></MessageContent></Message>
      <Message><MessageContent>
        <Trace>{output}</Trace>
        {!replay.running.value && <p>Lint, tests, and build passed.</p>}
      </MessageContent></Message>
      <Button type="button" variant="outline" size="sm" class="mt-auto self-start" onClick={replay.start} disabled={replay.running.value}>Replay</Button>
    </div>
  );
}

function RunningTerminal() {
  const replay = useFixtureReplay(commands[2].lines.length, 500);
  const state = useComputed<AiTerminalState>(() => replay.running.value ? { kind: "running" } : { kind: "exited", exitCode: 0 });
  const output = useComputed(() => commands[2].lines.slice(0, replay.step.value).join("\n"));
  return (
    <Trace class="max-w-sm">
      <AiTerminal key={replay.cycle.value} command="pnpm build" state={state} output={output} />
      <Button type="button" variant="outline" size="sm" class="self-start" onClick={replay.start} disabled={replay.running.value}>Replay build</Button>
    </Trace>
  );
}

const suggestionCode = `import { Suggestion, SuggestionList } from "@/components/ai/suggestion";

<SuggestionList aria-label="Suggested prompts">
  {prompts.map((text) => <Suggestion key={text} text={text} onSelect={send} />)}
</SuggestionList>`;

const reasoningCode = `import { Reasoning } from "@/components/ai/reasoning";
import { Trace } from "@/components/ui/trace";

<Trace>
  <Reasoning text={notes} running={isRunning} duration={seconds} />
</Trace>`;

const terminalCode = `import { AiTerminal } from "@/components/ai/terminal";
import { Trace } from "@/components/ui/trace";

<Trace>
  <AiTerminal command="pnpm build" state={{ kind: "exited", exitCode: 0 }} output={buildOutput} />
</Trace>`;

export const traceAiDocs = [
  {
    slug: "suggestion",
    title: "Suggestion",
    description: "Select a short prompt and pass its text to your app.",
    code: suggestionCode,
    preview: SuggestionDemo,
    examples: () => <>
      <SectionHeading id="scrolling">Scrolling</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">When the suggestions do not fit, the row scrolls across the page. Add the <a class="underline" href="/components/utils/scroll-fade">Scroll Fade</a> stylesheet to show a fade at each scroll edge.</p>
      <SectionHeading id="selection">Selection</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Use <code>onSelect</code> to handle the selected text. The component does not submit a form or make a network request.</p>
    </>,
  },
  {
    slug: "reasoning",
    title: "Reasoning",
    description: "Show reasoning text and status as the text arrives.",
    code: reasoningCode,
    preview: ReasoningReplay,
    mini: () => <Trace><Reasoning text="The cache key changes with every commit. Use the source files instead." duration={5} defaultOpen /></Trace>,
    examples: () => <>
      <SectionHeading id="duration">Duration</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Pass the elapsed time in seconds. The duration appears when the reasoning ends.</p>
      <Preview code={'<Reasoning text="Image optimization ran on every deploy." duration={12} />'} className="mt-3">
        <Trace class="max-w-sm"><Reasoning text="Image optimization ran on every deploy." duration={12} /></Trace>
      </Preview>
      <SectionHeading id="open-state">Open state</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">The row opens during a run when text is available. The reader can close it. Pass <code>open</code> and <code>onOpenChange</code> to control it from your app.</p>
      <SectionHeading id="api-reference">API reference</SectionHeading>
      <CodeBlock code={'ReasoningProps\n  text: Reactive<string>\n  running?: Reactive<boolean>\n  duration?: Reactive<number | undefined>\n  open?: Reactive<boolean>\n  defaultOpen?: boolean\n  onOpenChange?: (open: boolean) => void'} />
    </>,
  },
  {
    slug: "terminal",
    title: "Terminal",
    description: "Show a command, exit status, and console output.",
    code: terminalCode,
    preview: TerminalReplay,
    mini: () => <Trace><AiTerminal command="bun run build" state={{ kind: "exited", exitCode: 0 }} output="Build complete" defaultOpen /></Trace>,
    examples: () => <>
      <SectionHeading id="exit-code">Exit code</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">A zero exit code shows a completed command. Other exit codes show an error and include the exit code in the title.</p>
      <Preview code={'<AiTerminal command="pnpm lint" state={{ kind: "exited", exitCode: 1 }} output={lintOutput} defaultOpen />'} className="mt-3">
        <Trace class="max-w-sm">
          <AiTerminal command="pnpm install" state={{ kind: "exited", exitCode: 0 }} />
          <AiTerminal command="pnpm lint" state={{ kind: "exited", exitCode: 1 }} output={lintError} defaultOpen />
        </Trace>
      </Preview>
      <SectionHeading id="open-while-running">Open while running</SectionHeading>
      <Preview code={'<AiTerminal command="pnpm build" state={commandState} output={output} />'} className="mt-3"><RunningTerminal /></Preview>
      <SectionHeading id="api-reference">API reference</SectionHeading>
      <CodeBlock code={'AiTerminalProps\n  command: Reactive<string>\n  output?: Reactive<string>\n  state: Reactive<{ kind: "running" } | { kind: "exited"; exitCode: number }>\n  open?: Reactive<boolean>\n  defaultOpen?: boolean\n  onOpenChange?: (open: boolean) => void'} />
      <p class="pt-2 text-sm text-muted-foreground">The example displays local text. No command runs when you replay it.</p>
    </>,
  },
] as const satisfies readonly AiDoc[];
