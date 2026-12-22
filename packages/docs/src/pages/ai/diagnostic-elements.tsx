import { useComputed } from "@preact/signals";
import {
  AiTerminal, Bubble, BubbleContent, Button, CodeBlock, Message, MessageContent,
  StackTrace, TestResults, Trace, type AiTerminalState, type TestResult, type TestResultSuite, type TestRunState,
} from "@0xjimmy/preact-ui-components";
import { Preview, SectionHeading } from "../../site/page";
import type { AiDoc } from "./index";
import { useFixtureReplay } from "./replay";

const stack = `TypeError: Cannot read properties of undefined (reading 'email')
    at seedUsers (prisma/seed.ts:27:34)
    at main (prisma/seed.ts:51:9)
    at Module._compile (node:internal/modules/cjs/loader:1554:14)
    at Object.transformer (node_modules/tsx/dist/register.cjs:3:1104)
    at Module.load (node:internal/modules/cjs/loader:1289:32)
    at process.processTicksAndRejections (node:internal/process/task_queues:105:5)`;

const basicStack = `TypeError: Cannot read properties of undefined (reading 'map')
    at UserList (app/components/user-list.tsx:15:23)
    at renderVNode (node_modules/preact-render-to-string/dist/index.js:90:16)
    at renderToString (node_modules/preact-render-to-string/dist/index.js:35:12)`;

const suites: readonly TestResultSuite[] = [
  { name: "cart.test.ts", tests: [
    { name: "adds an item", status: "passed" },
    { name: "removes an item", status: "passed" },
    { name: "applies a discount code", status: "passed" },
  ] },
  { name: "payment.test.ts", tests: [
    { name: "charges the saved card", status: "passed" },
    { name: "retries a declined card", status: "failed", error: "Expected 2 charge attempts, received 1\n\n    at Object.<anonymous> (src/payment.test.ts:58:22)" },
  ] },
];

const formatTests: readonly TestResult[] = [
  { name: "formats a price in USD", status: "passed" },
  { name: "formats a price in EUR", status: "passed" },
  { name: "rounds to two decimals", status: "failed", error: 'Expected "$10.13", received "$10.125"\n\n    at Object.<anonymous> (src/format-price.test.ts:31:18)' },
  { name: "formats zero as free", status: "passed" },
  { name: "rejects a negative price", status: "skipped" },
];

function StackTraceReplay() {
  const replay = useFixtureReplay(3, 480);
  const migrationState = useComputed<AiTerminalState>(() => replay.step.value === 0 ? { kind: "running" } : { kind: "exited", exitCode: 0 });
  return <div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
    <Message align="end"><MessageContent><Bubble align="end" variant="muted"><BubbleContent>Run the migrations and seed the database.</BubbleContent></Bubble></MessageContent></Message>
    <Message><MessageContent class="gap-4">
      <Trace key={replay.cycle.value} aria-live="polite">
        <AiTerminal command="pnpm prisma migrate deploy" state={migrationState}
          output={replay.step.value > 0 ? "Migrations applied successfully.\n\n  20260912_init\n  20260920_add_profiles" : ""} />
        {replay.step.value === 1 && <AiTerminal command="pnpm prisma db seed" state={{ kind: "running" }} />}
        {replay.step.value >= 2 && <StackTrace stack={stack} />}
      </Trace>
      {!replay.running.value && <p>The migrations ran, but the seed failed in seedUsers. One fixture has no profile.</p>}
    </MessageContent></Message>
    <Button type="button" variant="outline" size="sm" class="mt-auto self-start" disabled={replay.running.value} onClick={replay.start}>Replay</Button>
  </div>;
}

function TestResultsReplay() {
  const replay = useFixtureReplay(3, 500);
  const state = useComputed<TestRunState>(() => replay.step.value < 2 ? { kind: "running" } : { kind: "complete" });
  return <div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
    <Message align="end"><MessageContent><Bubble align="end" variant="muted"><BubbleContent>Run the checkout tests.</BubbleContent></Bubble></MessageContent></Message>
    <Message><MessageContent class="gap-4">
      <Trace key={replay.cycle.value} aria-live="polite"><TestResults suites={suites} state={state} command="pnpm test checkout" /></Trace>
      {!replay.running.value && <p>One test failed. The payment client does not retry a declined card.</p>}
    </MessageContent></Message>
    <Button type="button" variant="outline" size="sm" class="mt-auto self-start" disabled={replay.running.value} onClick={replay.start}>Replay</Button>
  </div>;
}

const stackCode = `import { StackTrace } from "@/components/ai/stack-trace";

<StackTrace stack={failureText} />`;

const testsCode = `import { TestResults } from "@/components/ai/test-results";

<TestResults tests={[
  { name: "formats a price in USD", status: "passed" },
  { name: "rounds to two decimals", status: "failed", error: "Expected $10.13" },
  { name: "rejects a negative price", status: "skipped" },
]} />`;

export const diagnosticAiDocs = [
  {
    slug: "stack-trace", title: "Stack Trace",
    description: "Displays an error, its application frames, and optional framework frames.", code: stackCode, preview: StackTraceReplay,
    mini: () => <Trace><StackTrace stack={basicStack} /></Trace>,
    examples: () => <>
      <Preview className="mt-3" code={'<StackTrace stack={failureText} groupInternal={false} />'}><Trace class="max-w-sm"><StackTrace stack={basicStack} groupInternal={false} /></Trace></Preview>
      <SectionHeading id="frame-links">Frame Links</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Return a source link from getFrameHref. A frame without a link stays plain text.</p>
      <Preview code={'<StackTrace stack={failureText} getFrameHref={(frame) => frame.file === "prisma/seed.ts" ? "#seed-example" : undefined} />'} className="mt-3">
        <div class="flex w-full max-w-sm flex-col gap-4"><Trace><StackTrace stack={stack} getFrameHref={(frame) => frame.file === "prisma/seed.ts" ? "#seed-example" : undefined} /></Trace>
          <p id="seed-example" class="scroll-mt-20 text-xs text-muted-foreground">Example source target for prisma/seed.ts.</p></div>
      </Preview>
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <CodeBlock code={'stack: Reactive<string>\ngetFrameHref?: (frame: StackFrame) => string | undefined\ngroupInternal?: boolean\nopen?: Reactive<boolean>\ndefaultOpen?: boolean\nonOpenChange?: (open: boolean) => void'} />
      <p class="pt-2 text-sm text-muted-foreground">The replay shows local fixture data. It does not connect to a database or run a command.</p>
    </>,
  },
  {
    slug: "test-results", title: "Test Results",
    description: "Shows passed, skipped, and failed tests with failure details.", code: testsCode, preview: TestResultsReplay,
    mini: () => <Trace><TestResults tests={formatTests.slice(0, 2)} /></Trace>,
    examples: () => <>
      <Preview className="mt-3" code={testsCode}><Trace class="max-w-sm"><TestResults tests={formatTests} /></Trace></Preview>
      <SectionHeading id="suites">Suites</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Group results by their test file or suite. Failed suites open by default.</p>
      <Preview code={'<TestResults suites={checkoutSuites} />'} className="mt-3"><Trace class="max-w-sm"><TestResults suites={suites} /></Trace></Preview>
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <CodeBlock code={'tests: Reactive<readonly TestResult[]>\n// Or provide suites instead:\nsuites: Reactive<readonly TestResultSuite[]>\nstate?: Reactive<TestRunState>\ncommand?: Reactive<string | undefined>\nopen?: Reactive<boolean>\ndefaultOpen?: boolean\nonOpenChange?: (open: boolean) => void'} />
      <p class="pt-2 text-sm text-muted-foreground">The replay shows saved test results. It does not run tests.</p>
    </>,
  },
] satisfies readonly AiDoc[];
