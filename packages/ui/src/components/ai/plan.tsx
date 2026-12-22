import type { JSX } from "preact";
import { Route } from "lucide-preact";
import { read, type Reactive } from "../../lib/reactive";
import { Trace } from "../ui/trace";
import { WorkflowGroup, WorkflowSteps, workflowStatus, type WorkflowDisclosure, type WorkflowStep } from "./workflow-step";

export type PlanProps = Omit<JSX.IntrinsicElements["div"], "children" | "title"> & WorkflowDisclosure & {
  title: Reactive<string>;
  steps: Reactive<readonly WorkflowStep[]>;
};

export function Plan({ title, steps, defaultOpen = true, open, onOpenChange, ...props }: PlanProps) {
  const items = read(steps);
  const done = items.reduce((count, { status }) => count + (status === "done" ? 1 : 0), 0);
  return (
    <Trace {...props}>
      <WorkflowGroup title={read(title)} description={`${done} of ${items.length} done`} status={workflowStatus(items)} icon={<Route />} defaultOpen={defaultOpen}
        {...(open === undefined ? {} : { open })}
        {...(onOpenChange === undefined ? {} : { onOpenChange })}
      >
        <WorkflowSteps steps={items} />
      </WorkflowGroup>
    </Trace>
  );
}
