import { useComputed } from "@preact/signals";
import type { JSX } from "preact";
import { Check, Circle, Terminal, X } from "../../lib/icons";
import { read, type Reactive } from "../../lib/reactive";
import { CodeBlock } from "../ui/code-block";
import {
  Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceIcon, TraceLine, TraceTitle,
} from "../ui/trace";

type TestName = { id?: string; name: string };
export type TestResult = TestName & ({ status: "passed" | "skipped" } | { status: "failed"; error?: string });
export type TestResultSuite = TestName & { tests: readonly TestResult[] };
export type TestRunState = { kind: "running" | "complete" } | { kind: "error"; message: string };

type TestInput =
  | { suites: Reactive<readonly TestResultSuite[]>; tests?: never }
  | { tests: Reactive<readonly TestResult[]>; suites?: never };

export type TestResultsProps = Omit<JSX.IntrinsicElements["details"], "children" | "open" | "onToggle"> & TestInput & {
  command?: Reactive<string | undefined>;
  state?: Reactive<TestRunState>;
  defaultOpen?: boolean;
  open?: Reactive<boolean>;
  onOpenChange?: (open: boolean) => void;
};

function count(tests: readonly TestResult[]) {
  let failed = 0;
  let skipped = 0;
  for (const test of tests) {
    if (test.status === "failed") failed += 1;
    if (test.status === "skipped") skipped += 1;
  }
  return { total: tests.length, failed, skipped };
}

function summary({ total, failed, skipped }: ReturnType<typeof count>) {
  return [`${total} ${total === 1 ? "test" : "tests"}`, failed > 0 ? `${failed} failed` : "", skipped > 0 ? `${skipped} skipped` : ""].filter(Boolean).join(", ");
}

function FailureOutput({ error }: { error: string }) {
  return <CodeBlock code={error} size="sm" wrap syntaxHighlighting={false} codeClassName="max-h-64" />;
}

function TestRow({ test }: { test: TestResult }) {
  const failed = test.status === "failed";
  const row = <TraceLine status={failed ? "error" : undefined} data-test-results-row="" data-test-status={test.status}>
    <TraceIcon>{failed ? <X /> : test.status === "skipped" ? <Circle /> : <Check />}</TraceIcon>
    <TraceTitle><span class="sr-only">{failed ? "Failed: " : test.status === "passed" ? "Passed: " : ""}</span>{test.status === "skipped" ? "Skipped " : ""}{test.name}</TraceTitle>
  </TraceLine>;
  if (test.status !== "failed" || !test.error) return row;
  return <TraceCollapsible defaultOpen>
    <TraceCollapsibleTrigger>{row}</TraceCollapsibleTrigger>
    <TraceCollapsibleContent><FailureOutput error={test.error} /></TraceCollapsibleContent>
  </TraceCollapsible>;
}

function TestRows({ tests }: { tests: readonly TestResult[] }) {
  return <Trace>{tests.map((test, index) => <TestRow key={test.id ?? `${test.name}:${index}`} test={test} />)}</Trace>;
}

function SuiteRow({ suite }: { suite: TestResultSuite }) {
  const counts = count(suite.tests);
  return <TraceCollapsible defaultOpen={counts.failed > 0} data-test-results-suite="">
    <TraceCollapsibleTrigger>
      <TraceLine status={counts.failed > 0 ? "error" : undefined}>
        <TraceIcon><Terminal /></TraceIcon><TraceTitle>{suite.name}, {summary(counts)}</TraceTitle>
      </TraceLine>
    </TraceCollapsibleTrigger>
    <TraceCollapsibleContent><TestRows tests={suite.tests} /></TraceCollapsibleContent>
  </TraceCollapsible>;
}

export function TestResults({ tests, suites, state, command, defaultOpen, ...props }: TestResultsProps) {
  const total = useComputed(() => count(tests === undefined ? (read(suites) ?? []).flatMap((suite) => suite.tests) : read(tests)));
  const run = read(state);
  const commandText = read(command);
  if (run?.kind === "running") return <TraceLine status="running" role="status" data-test-results="">
    <TraceIcon><Terminal /></TraceIcon><TraceTitle>Running {commandText ?? "tests"}</TraceTitle>
  </TraceLine>;
  if (run?.kind === "error") return <TraceCollapsible {...props} defaultOpen={defaultOpen ?? true} data-test-results="">
    <TraceCollapsibleTrigger><TraceLine status="error"><TraceIcon><X /></TraceIcon><TraceTitle>{commandText ? `Failed to run ${commandText}` : "Tests did not run"}</TraceTitle></TraceLine></TraceCollapsibleTrigger>
    <TraceCollapsibleContent><FailureOutput error={run.message} /></TraceCollapsibleContent>
  </TraceCollapsible>;

  const counts = total.value;
  return <TraceCollapsible {...props} defaultOpen={defaultOpen ?? counts.failed > 0} data-test-results="">
    <TraceCollapsibleTrigger><TraceLine status={counts.failed > 0 ? "error" : undefined}><TraceIcon><Terminal /></TraceIcon><TraceTitle>Ran {summary(counts)}</TraceTitle></TraceLine></TraceCollapsibleTrigger>
    <TraceCollapsibleContent>
      {tests === undefined ? <Trace>{(read(suites) ?? []).map((suite, index) => <SuiteRow key={suite.id ?? `${suite.name}:${index}`} suite={suite} />)}</Trace>
        : <TestRows tests={read(tests)} />}
    </TraceCollapsibleContent>
  </TraceCollapsible>;
}
