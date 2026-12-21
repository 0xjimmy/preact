import type { JSX } from "preact";
import { ListChecks, ListTodo } from "lucide-preact";
import { read, type Reactive } from "../../lib/reactive";
import { Trace } from "../ui/trace";
import { WorkflowGroup, WorkflowSteps, type WorkflowStep } from "./workflow-step";

export type QueueProps = Omit<JSX.IntrinsicElements["div"], "children"> & {
  items: Reactive<readonly WorkflowStep[]>;
  defaultOpen?: boolean;
};

export function Queue({ items, defaultOpen = true, ...props }: QueueProps) {
  const remaining: WorkflowStep[] = [];
  const completed: WorkflowStep[] = [];
  for (const step of read(items)) (step.status === "done" ? completed : remaining).push(step);
  return (
    <Trace {...props}>
      {remaining.length > 0 && <WorkflowGroup title={`${remaining.length} to do`} icon={<ListTodo />} defaultOpen={defaultOpen}><WorkflowSteps steps={remaining} /></WorkflowGroup>}
      {completed.length > 0 && <WorkflowGroup title={`${completed.length} completed`} icon={<ListChecks />} defaultOpen={defaultOpen}><WorkflowSteps steps={completed} /></WorkflowGroup>}
    </Trace>
  );
}
