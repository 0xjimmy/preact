import { useComputed, useSignal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import {
  AiTerminal, Bubble, BubbleContent, Button, CheckCircle, CodeBlock, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
  DialogTrigger, GitBranch, Message, MessageContent, Reasoning, Search, Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger,
  Terminal, Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine,
  TraceTitle, type TraceStatus,
} from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { useFixtureReplay } from "../ai/replay";
import { Preview, SectionHeading } from "../../site/page";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";

const traceCode = `import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceIcon, TraceLine, TraceTitle } from "@/components/ui/trace";
import { Terminal } from "lucide-preact";

<Trace>
  <TraceCollapsible>
    <TraceCollapsibleTrigger>
      <TraceLine><TraceIcon><Terminal /></TraceIcon><TraceTitle>Ran node --version</TraceTitle></TraceLine>
    </TraceCollapsibleTrigger>
    <TraceCollapsibleContent>v24.18.0</TraceCollapsibleContent>
  </TraceCollapsible>
</Trace>`;

function Row({ title, detail, status, icon }: { title: string; detail?: string; status?: TraceStatus | undefined; icon?: ComponentChildren }) {
  return (
    <TraceLine status={status}>
      {icon !== undefined && <TraceIcon>{icon}</TraceIcon>}
      <TraceTitle>{title}</TraceTitle>
      {detail !== undefined && <TraceDescription>{detail}</TraceDescription>}
    </TraceLine>
  );
}

function DetailsRow({ title, detail, icon, status, children }: { title: string; detail?: string; icon?: ComponentChildren; status?: TraceStatus | undefined; children: ComponentChildren }) {
  return (
    <TraceCollapsible>
      <TraceCollapsibleTrigger><Row title={title} {...(detail === undefined ? {} : { detail })} icon={icon} status={status} /></TraceCollapsibleTrigger>
      <TraceCollapsibleContent>{children}</TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

const commandFixtures = [
  { command: "pnpm --version", output: "10.18.0", exitCode: 0 },
  { command: "git diff --stat HEAD~1 -- package.json pnpm-lock.yaml", output: " package.json | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)", exitCode: 0 },
  { command: "pnpm install --frozen-lockfile", output: "ERR_PNPM_OUTDATED_LOCKFILE\nThe lockfile is not up to date with package.json.", exitCode: 1 },
] as const;

function TraceDemo() {
  const replay = useFixtureReplay(6, 470);
  const stage = replay.step.value;
  const cycle = replay.cycle.value;
  return (
    <div class="flex min-h-72 w-full max-w-lg flex-col gap-4 py-5">
      <Message align="end"><MessageContent><Bubble variant="muted" align="end"><BubbleContent>Why does pnpm install fail in CI?</BubbleContent></Bubble></MessageContent></Message>
      <Message><MessageContent>
        <Trace>
          <Reasoning key={cycle} text={stage === 0 ? "" : "A frozen install stops when package.json and pnpm-lock.yaml disagree. Check the last commit and reproduce the install."} running={stage < 2} duration={5} />
          {commandFixtures.map(({ command, output, exitCode }, index) => stage < index + 2 ? null : (
            <AiTerminal key={`${command}:${cycle}`} command={command} output={stage > index + 2 ? output : ""} state={stage > index + 2 ? { kind: "exited", exitCode } : { kind: "running" }} />
          ))}
          {stage >= 5 && <DetailsRow title="Used 2 sources" icon={<Search />}>
            <Trace>
              <a href="https://pnpm.io/cli/install#--frozen-lockfile"><Row title="pnpm install" /></a>
              <a href="https://pnpm.io/continuous-integration"><Row title="Continuous integration" /></a>
            </Trace>
          </DetailsRow>}
        </Trace>
        {!replay.running.value && <p>The last commit changed a dependency without updating the lockfile. Run pnpm install locally and include the lockfile in the commit.</p>}
      </MessageContent></Message>
      <Button type="button" variant="outline" size="sm" class="mt-auto self-start" disabled={replay.running.value} onClick={replay.start}>Replay</Button>
    </div>
  );
}

export const traceDoc = {
  slug: "trace",
  title: "Trace",
  category: "Display",
  description: "Display steps, commands, source links, and other activity.",
  exportName: "Trace",
  preview: TraceDemo,
  mini: () => <Trace><Row title="Read package.json" icon={<CheckCircle />} /><Row title="Running tests" icon={<Terminal />} status="running" /></Trace>,
  code: traceCode,
} satisfies ComponentDoc;

function TraceExample({ id, title, code, children }: { id: string; title: string; code: string; children: ComponentChildren }) {
  return <><SectionHeading id={id}>{title}</SectionHeading><Preview code={code} className="mt-3">{children}</Preview></>;
}

function SourceRows() {
  return (
    <Trace>
      <a href="/components/installation">
        <Row title="Installation" icon={<Search />} />
      </a>
      <a href="/components/theming">
        <Row title="Theming guide" icon={<Search />} />
      </a>
    </Trace>
  );
}

function ControlledExample() {
  const running = useSignal(false);
  const override = useSignal<boolean | undefined>(undefined);
  const open = useComputed(() => override.value ?? running.value);
  return (
    <Trace class="max-w-sm">
      <Button type="button" variant="outline" size="sm" class="w-fit" onClick={() => { override.value = undefined; running.value = !running.peek(); }}>{running.value ? "Stop run" : "Start run"}</Button>
      <TraceCollapsible open={open.value} onOpenChange={(value) => { override.value = value; }}>
        <TraceCollapsibleTrigger><Row title={running.value ? "Running build" : "Build output"} status={running.value ? "running" : undefined} icon={<Terminal />} /></TraceCollapsibleTrigger>
        <TraceCollapsibleContent>The output becomes available while the step runs.</TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}

function FileSheet() {
  return (
    <Sheet>
      <SheetTrigger variant="ghost" class="h-auto justify-start gap-2 rounded-sm p-0.5"><Row title="Edited app.tsx" detail="+4 −1" icon={<GitBranch />} /></SheetTrigger>
      <SheetContent>
        <SheetHeader><SheetTitle>app.tsx</SheetTitle><SheetDescription>See the updated import.</SheetDescription></SheetHeader>
        <CodeBlock code={'- import { Button } from "./old";\n+ import { Button } from "./components/ui/button";'} label="app.tsx" />
      </SheetContent>
    </Sheet>
  );
}

const patternLinks = [
  ["Reasoning", "/components/ai-elements/reasoning", "Text and duration for a reasoning step."],
  ["Terminal", "/components/ai-elements/terminal", "Command output and exit status."],
] as const;

const parts = ["Trace", "TraceLine", "TraceIcon", "TraceTitle", "TraceDescription", "TraceCollapsible", "TraceCollapsibleTrigger", "TraceCollapsibleContent"] as const;

export function TracePage() {
  return (
    <ComponentPageLayout {...traceDoc} sections={["Built with Trace", "Installation", "Usage", "Composition", "Features", "Trace Line", "Status", "Description", "Collapsible", "Open State", "Link", "Dialog", "Sheet", "Group", "Sources", "Chain of Thought", "Commit", "Whole Turn", "Reasoning", "Tool", "Accessibility", "API Reference", ...parts]} previewCode={traceCode} preview={<TraceDemo />}>
      <SectionHeading id="built-with-trace">Built with Trace</SectionHeading>
      <ul class="mt-3 grid gap-2 text-sm">
        {patternLinks.map(([title, href, description]) => <li key={href}><a class="font-medium underline" href={href}>{title}</a> {description}</li>)}
      </ul>
      <SectionHeading id="usage">Usage</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Use a Trace Line for a single step. Wrap it in a collapsible trigger when it has more detail.</p>
      <CodeBlock code={traceCode} class="mt-3" />
      <SectionHeading id="composition">Composition</SectionHeading>
      <CodeBlock code={"Trace\n└── TraceCollapsible\n    ├── TraceCollapsibleTrigger\n    │   └── TraceLine\n    └── TraceCollapsibleContent"} syntaxHighlighting={false} class="mt-3" />
      <SectionHeading id="features">Features</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Show status, nest lines, add duration or counts, or put the line in a link, dialog, or sheet. For a running title, import the <a class="underline" href="/components/utils/shimmer">Shimmer</a> stylesheet.</p>

      <TraceExample id="trace-line" title="Trace Line" code={"<TraceLine><TraceTitle>Ran pnpm install</TraceTitle></TraceLine>"}><Trace class="max-w-sm"><Row title="Ran pnpm install" icon={<CheckCircle />} /></Trace></TraceExample>
      <TraceExample id="status" title="Status" code={'<TraceLine status="running"><TraceTitle>Running pnpm build</TraceTitle></TraceLine>'}>
        <Trace class="max-w-sm">
          <Row title="Ran pnpm install" icon={<CheckCircle />} />
          <Row title="Running pnpm build" status="running" icon={<Terminal />} />
          <Row title="Run pnpm test" status="pending" icon={<Terminal />} />
          <Row title="pnpm lint exited with code 1" status="error" icon={<Terminal />} />
        </Trace>
      </TraceExample>
      <TraceExample id="description" title="Description" code={"<TraceLine><TraceTitle>Edited app.tsx</TraceTitle><TraceDescription>+4 −1</TraceDescription></TraceLine>"}><Trace class="max-w-sm"><Row title="Edited app.tsx" detail="+4 −1" icon={<GitBranch />} /></Trace></TraceExample>
      <TraceExample id="collapsible" title="Collapsible" code={traceCode}><Trace class="max-w-sm"><DetailsRow title="Ran node --version" icon={<Terminal />}>v24.18.0</DetailsRow></Trace></TraceExample>
      <TraceExample id="open-state" title="Open State" code={"<TraceCollapsible open={open.value} onOpenChange={(value) => { override.value = value; }}>…</TraceCollapsible>"}><ControlledExample /></TraceExample>
      <TraceExample id="link" title="Link" code={'<a href="/components/installation"><TraceLine><TraceTitle>Installation</TraceTitle></TraceLine></a>'}><div class="w-full max-w-sm"><SourceRows /></div></TraceExample>
      <TraceExample id="dialog" title="Dialog" code={"<DialogTrigger><TraceLine><TraceTitle>Searched for cache keys</TraceTitle></TraceLine></DialogTrigger>"}>
        <Trace class="max-w-sm">
          <Dialog>
            <DialogTrigger variant="ghost" class="h-auto justify-start p-0.5"><Row title="Searched for cache keys" icon={<Search />} /></DialogTrigger>
            <DialogContent><DialogHeader><DialogTitle>Sources</DialogTitle><DialogDescription>Inspect the pages for this step.</DialogDescription></DialogHeader><SourceRows /></DialogContent>
          </Dialog>
        </Trace>
      </TraceExample>
      <TraceExample id="sheet" title="Sheet" code={"<SheetTrigger><TraceLine><TraceTitle>Edited app.tsx</TraceTitle></TraceLine></SheetTrigger>"}><Trace class="max-w-sm"><FileSheet /></Trace></TraceExample>
      <TraceExample id="group" title="Group" code={"<Trace><TraceLine>…</TraceLine><TraceLine>…</TraceLine></Trace>"}><Trace class="max-w-sm"><Row title="Installed packages" /><Row title="Built the app" /><Row title="Checked the output" /></Trace></TraceExample>
      <TraceExample id="sources" title="Sources" code={"<TraceCollapsible><TraceCollapsibleTrigger>Sources</TraceCollapsibleTrigger><TraceCollapsibleContent><Trace>…</Trace></TraceCollapsibleContent></TraceCollapsible>"}><Trace class="max-w-sm"><DetailsRow title="Sources" detail="2" icon={<Search />}><SourceRows /></DetailsRow></Trace></TraceExample>
      <TraceExample id="chain-of-thought" title="Chain of Thought" code={"<TraceCollapsible><TraceCollapsibleTrigger>Checked the build</TraceCollapsibleTrigger><TraceCollapsibleContent><Trace>…</Trace></TraceCollapsibleContent></TraceCollapsible>"}><Trace class="max-w-sm"><DetailsRow title="Checked the build" detail="2 steps"><Trace><Row title="Read the build log" /><Row title="Checked the cache key" /></Trace></DetailsRow></Trace></TraceExample>
      <TraceExample id="commit" title="Commit" code={"<TraceCollapsibleContent><Sheet>…</Sheet></TraceCollapsibleContent>"}><Trace class="max-w-sm"><DetailsRow title="Updated src files" detail="1 file" icon={<GitBranch />}><FileSheet /></DetailsRow></Trace></TraceExample>
      <TraceExample id="whole-turn" title="Whole Turn" code={"<Trace>…</Trace><p>The build is ready.</p><Trace>…</Trace>"}><div class="flex w-full max-w-sm flex-col gap-3"><Trace><Row title="Checked the logs" icon={<Search />} /></Trace><p class="text-sm">The build is ready.</p><Trace><Row title="Checked the generated pages" icon={<CheckCircle />} /></Trace></div></TraceExample>
      <TraceExample id="reasoning" title="Reasoning" code={'<Reasoning text="The cache key changed." duration={12} />'}><Trace class="max-w-sm"><Reasoning text="The cache key changed." duration={12} /></Trace></TraceExample>
      <TraceExample id="tool" title="Tool" code={'<AiTerminal command="pnpm build" state={{ kind: "exited", exitCode: 0 }} output="Build completed." />'}><Trace class="max-w-sm"><AiTerminal command="pnpm build" state={{ kind: "exited", exitCode: 0 }} output="Build completed." /></Trace></TraceExample>

      <SectionHeading id="accessibility">Accessibility</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Describe the step and status in its title. The icon is hidden from assistive technology. Static lines do not take keyboard focus. Native summary, link, and button controls supply keyboard behavior.</p>
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      {parts.map((part) => (
        <ApiSection key={part} id={part.toLowerCase()} title={part} description={`The ${part} part forwards native element attributes.`} rows={[
          ["className", "string", "-"],
          ...(part === "TraceLine" ? [["status", 'Reactive<"running" | "error" | "pending">', "-"]] as const : []),
          ...(part === "TraceCollapsible" ? [["open", "Reactive<boolean>", "-"], ["defaultOpen", "boolean", "false"], ["onOpenChange", "(open: boolean) => void", "-"]] as const : []),
        ]} />
      ))}
    </ComponentPageLayout>
  );
}
