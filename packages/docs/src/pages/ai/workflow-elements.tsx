import { useComputed } from "@preact/signals";
import type { ComponentChildren } from "preact";
import {
  Bubble, BubbleContent, Button, ChainOfThought, CodeBlock, Message, MessageContent, Plan, Queue, Sources, Task,
  type WorkflowStatus, type WorkflowStep,
} from "@0xjimmy/preact-ui-components";
import { Preview, SectionHeading } from "../../site/page";
import type { AiDoc } from "./index";
import { useFixtureReplay } from "./replay";

type ConversationFixtureProps = {
  question: string;
  answer: string;
  replay: ReturnType<typeof useFixtureReplay>;
  children: ComponentChildren;
};

function ConversationFixture({ question, answer, replay, children }: ConversationFixtureProps) {
  const running = replay.running.value;
  return (
    <div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6">
      <Message align="end"><MessageContent><Bubble align="end" variant="muted"><BubbleContent>{question}</BubbleContent></Bubble></MessageContent></Message>
      <Message><MessageContent>
        {children}
        {!running && <p>{answer}</p>}
      </MessageContent></Message>
      <Button type="button" variant="outline" size="sm" class="mt-auto self-start" onClick={replay.start} disabled={running}>Replay</Button>
    </div>
  );
}

function statusAt(index: number, current: number): WorkflowStatus {
  return index < current ? "done" : index === current ? "running" : "pending";
}

function stages(titles: readonly string[], current: number): readonly WorkflowStep[] {
  return titles.map((title, index) => ({ id: String(index), title, status: statusAt(index, current) }));
}

const researchSources = [
  { url: "https://docs.astro.build/en/guides/images/", title: "Images | Astro docs" },
  { url: "https://vite.dev/guide/assets.html", title: "Static asset handling | Vite" },
] as const;

const research: readonly { running: string; done: string; details: ComponentChildren }[] = [
  {
    running: "Reading the build log",
    done: "Read the build log",
    details: <CodeBlock code={"install    41s\ncompile    38s\nimages   3m 52s"} mode="terminal" />,
  },
  {
    running: "Searching for image cache keys",
    done: "Searched for image cache keys",
    details: <Sources sources={researchSources} defaultOpen />,
  },
  {
    running: "Checking the image script",
    done: "Checked the image script",
    details: <CodeBlock code={"vite.config.ts\nscripts/optimize-images.ts"} syntaxHighlighting={false} />,
  },
];

function ResearchDemo() {
  const replay = useFixtureReplay(research.length, 620);
  const title = useComputed(() => replay.running.value ? "Researching" : `Researched in ${research.length} steps`);
  const steps = useComputed<readonly WorkflowStep[]>(() => research.slice(0, replay.step.value + 1).map((step, index) => ({
    id: String(index), title: index < replay.step.value ? step.done : step.running, status: statusAt(index, replay.step.value),
    ...(index < replay.step.value ? { details: step.details } : {}),
  })));
  return (
    <ConversationFixture question="Why is the checkout deploy so slow?" answer="Image optimization runs on every commit. Cache the output by the image directory and reuse it when the image files do not change." replay={replay}>
      <ChainOfThought key={replay.cycle.value} title={title} steps={steps} />
    </ConversationFixture>
  );
}

const planItems = ["Select the native dialog API", "Adapt Dialog", "Adapt Alert Dialog", "Run the type checker"] as const;

function PlanDemo() {
  const replay = useFixtureReplay(planItems.length, 620);
  const steps = useComputed(() => stages(planItems, replay.step.value));
  return (
    <ConversationFixture question="Port the dialog components to Preact." answer="Dialog and Alert Dialog now use native browser dialogs. The type checker passes." replay={replay}>
      <Plan key={replay.cycle.value} title="Plan: port the dialogs to Preact" steps={steps} />
    </ConversationFixture>
  );
}

const taskFixtures = [
  {
    active: "Finding the project files",
    done: "Found the project files",
    steps: ["Find the metadata export", "Read app/layout.tsx", "Read app/page.tsx"],
  },
  {
    active: "Updating the page metadata",
    done: "Updated the page metadata",
    steps: ["Edit app/layout.tsx", "Edit app/page.tsx"],
  },
] as const;

function TaskDemo() {
  const total = taskFixtures.reduce((count, item) => count + item.steps.length, 0);
  const replay = useFixtureReplay(total, 620);
  return (
    <ConversationFixture question="Add Open Graph metadata to the home page." answer="The home page now has an Open Graph title, description, and image." replay={replay}>
      {taskFixtures.map((fixture, index) => {
        const start = taskFixtures.slice(0, index).reduce((count, item) => count + item.steps.length, 0);
        const current = replay.step.value - start;
        if (current < 0) return null;
        return <Task key={`${fixture.active}:${replay.cycle.value}`} title={current < fixture.steps.length ? fixture.active : fixture.done} steps={stages(fixture.steps.slice(0, current + 1), current)} />;
      })}
    </ConversationFixture>
  );
}

const queueItems = [
  "Add a dark variant to the theme tokens",
  "Read the selected theme",
  "Add a toggle to the settings page",
  "Check contrast on the charts",
] as const;

function QueueDemo() {
  const replay = useFixtureReplay(queueItems.length, 620);
  const items = useComputed(() => stages(queueItems, replay.step.value));
  return (
    <ConversationFixture question="Add dark mode to the settings page." answer="The theme toggle is in Settings under Appearance." replay={replay}>
      <Queue key={replay.cycle.value} items={items} />
    </ConversationFixture>
  );
}

const chainCode = `import { ChainOfThought } from "@/components/ai/chain-of-thought";

<ChainOfThought title="Researched in 3 steps" steps={steps} />`;

const planCode = `import { Plan } from "@/components/ai/plan";

<Plan title="Plan: port the dialogs to Preact" steps={steps} />`;

const taskCode = `import { Task } from "@/components/ai/task";

<Task title="Updating the page metadata" steps={steps} />`;

const queueCode = `import { Queue } from "@/components/ai/queue";

<Queue items={items} />`;

const stepType = `type WorkflowStep = {
  id: string;
  title: string;
  status: "pending" | "running" | "done" | "error";
  description?: ComponentChildren;
  details?: ComponentChildren;
};`;

function WorkflowApi({ queue = false }: { queue?: boolean }) {
  return (
    <>
      <SectionHeading id="api-reference">API reference</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Pass a list or a read-only Signal in <code>{queue ? "items" : "steps"}</code>. Use <code>description</code> for short secondary text and <code>details</code> for content the reader can expand.</p>
      <CodeBlock code={stepType} class="mt-3" />
    </>
  );
}

const detailedPlan = [
  { id: "types", title: "Define the prop types", status: "done" },
  { id: "keyboard", title: "Check keyboard behavior", status: "running", details: "Check Escape, Tab order, and focus return after the dialog closes." },
  { id: "docs", title: "Update the examples", status: "pending" },
] as const satisfies readonly WorkflowStep[];

const detailedQueue = [
  { id: "ring", title: "Fix the focus ring on the select trigger", status: "pending", details: "The field clips the focus ring with overflow-hidden." },
  { id: "width", title: "Check the layout on mobile", status: "running", description: "390px" },
  { id: "format", title: "Apply the format rules", status: "done" },
] as const satisfies readonly WorkflowStep[];

export const workflowAiDocs = [
  {
    slug: "chain-of-thought",
    title: "Chain of Thought",
    description: "Show an expandable summary of the steps an agent took.",
    code: chainCode, preview: ResearchDemo,
    mini: () => <ChainOfThought title="Checked the build" steps={stages(research.map(step => step.done), research.length)} defaultOpen />,
    examples: () => <>
      <SectionHeading id="steps">Steps</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Set each step status as the app receives progress. The summary opens while a step runs. A reader can close it.</p>
      <SectionHeading id="search-results">Search results</SectionHeading>
      <Preview className="mt-3" code={'<ChainOfThought title="Researched in 1 step" steps={[{ id: "search", title: "Searched for image cache keys", status: "done", details: <Sources sources={references} /> }]} />'}>
        <ChainOfThought class="max-w-sm" title="Researched in 1 step" defaultOpen steps={[{ id: "search", title: "Searched for image cache keys", status: "done", details: <Sources sources={researchSources} defaultOpen /> }]} />
      </Preview>
      <WorkflowApi />
    </>,
  },
  {
    slug: "plan",
    title: "Plan",
    description: "Show the steps the agent plans to take and how many are complete.",
    code: planCode, preview: PlanDemo,
    mini: () => <Plan title="Port dialogs to Preact" steps={stages(planItems, 2)} />,
    examples: () => <>
      <SectionHeading id="details">Details</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Use details to explain what a planned step includes. The header counts only completed steps.</p>
      <Preview className="mt-3" code={planCode}><Plan class="max-w-sm" title="Plan: review the dialog" steps={detailedPlan} /></Preview>
      <WorkflowApi />
    </>,
  },
  {
    slug: "task",
    title: "Task",
    description: "Show the steps an agent takes as it works.",
    code: taskCode, preview: TaskDemo,
    mini: () => <Task title="Update metadata" steps={stages(taskFixtures[0].steps, 1)} defaultOpen />,
    examples: () => <>
      <SectionHeading id="task-or-plan">Task or plan</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Use a Task for steps that the agent has started or completed. Use a Plan for the steps it still intends to do.</p>
      <SectionHeading id="status">Status</SectionHeading>
      <Preview className="mt-3" code={'<Task title="Check the build" steps={steps} defaultOpen />'}>
        <Task class="max-w-sm" title="Check the build" defaultOpen steps={[
          { id: "test", title: "Read the settings", status: "done" },
          { id: "build", title: "Build the app", status: "error", details: "The app refers to a missing file." },
        ]} />
      </Preview>
      <WorkflowApi />
    </>,
  },
  {
    slug: "queue",
    title: "Queue",
    description: "Split a todo list into the items that remain and the items that are complete.",
    code: queueCode, preview: QueueDemo,
    mini: () => <Queue items={detailedQueue} />,
    examples: () => <>
      <SectionHeading id="descriptions">Descriptions</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Give the reader more context in an expandable row. Completed items move to their own group.</p>
      <Preview className="mt-3" code={queueCode}><Queue class="max-w-sm" items={detailedQueue} /></Preview>
      <WorkflowApi queue />
    </>,
  },
] as const satisfies readonly AiDoc[];
