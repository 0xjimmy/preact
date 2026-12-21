import type { JSX } from "preact";
import { read, type Reactive } from "../../lib/reactive";
import { Badge } from "../ui/badge";
import { Trace } from "../ui/trace";
import { WorkflowGroup, WorkflowSteps, type WorkflowDisclosure, type WorkflowStep } from "./workflow-step";

export type SubagentRun = {
  name: string;
  state: "running" | "done" | "error";
  steps: readonly WorkflowStep[];
  durationSeconds?: number;
  model?: string;
  tools?: readonly string[];
  prompt?: string;
  result?: string;
};

export type SubagentProps = Omit<JSX.IntrinsicElements["div"], "children"> & WorkflowDisclosure & {
  run: Reactive<SubagentRun>;
};

export function Subagent({ run, open, defaultOpen, onOpenChange, ...props }: SubagentProps) {
  const { name, state, steps, durationSeconds, model, tools, prompt, result } = read(run);
  const title = `${state === "running" ? "Running" : state === "error" ? "Failed to run" : "Ran"} ${name}`;
  return (
    <Trace {...props}>
      <WorkflowGroup title={title} status={state === "done" ? undefined : state} autoOpen
        description={durationSeconds === undefined ? undefined : `${durationSeconds}s`}
        {...(open === undefined ? {} : { open })}
        {...(defaultOpen === undefined ? {} : { defaultOpen })}
        {...(onOpenChange === undefined ? {} : { onOpenChange })}
      >
        <div class="flex flex-col gap-3">
          {(Boolean(model) || Boolean(tools?.length)) && <div class="flex flex-wrap gap-1.5">
            {model && <Badge variant="secondary">{model}</Badge>}
            {tools?.map((tool) => <Badge key={tool} variant="outline" class="font-mono">{tool}</Badge>)}
          </div>}
          {prompt && <p>{prompt}</p>}
          <WorkflowSteps steps={steps} />
          {result && <p>{result}</p>}
        </div>
      </WorkflowGroup>
    </Trace>
  );
}
