import { WorkflowActivity, type WorkflowActivityProps } from "./workflow-step";

export type TaskProps = WorkflowActivityProps;

export function Task(props: TaskProps) {
  return <WorkflowActivity {...props} />;
}
