import { WorkflowActivity, type WorkflowActivityProps } from "./workflow-step";

export type ChainOfThoughtProps = WorkflowActivityProps;

export function ChainOfThought(props: ChainOfThoughtProps) {
  return <WorkflowActivity {...props} />;
}
