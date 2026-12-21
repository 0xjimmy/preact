import { useSignal } from "@preact/signals";
import type { ComponentChildren, JSX } from "preact";
import { CircleDot } from "lucide-preact";
import { AlertTriangle, CheckCircle, Circle } from "../../lib/icons";
import { read, type Reactive } from "../../lib/reactive";
import { Spinner } from "../ui/spinner";
import {
  Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon,
  TraceLine, TraceTitle, type TraceStatus,
} from "../ui/trace";

export type WorkflowStatus = "pending" | "running" | "done" | "error";

export type WorkflowStep = {
  id: string;
  title: string;
  status: WorkflowStatus;
  description?: ComponentChildren;
  details?: ComponentChildren;
};

export type WorkflowDisclosure = {
  open?: Reactive<boolean>;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

const stateText: Record<WorkflowStatus, string> = {
  pending: "Pending",
  running: "Running",
  done: "Done",
  error: "Failed",
};

function StepIcon({ status }: { status: WorkflowStatus }) {
  switch (status) {
    case "pending": return <Circle />;
    case "running": return <CircleDot />;
    case "done": return <CheckCircle />;
    case "error": return <AlertTriangle />;
  }
}

export function workflowStatus(steps: readonly WorkflowStep[]): TraceStatus | undefined {
  if (steps.some((step) => step.status === "error")) return "error";
  if (steps.some((step) => step.status === "running")) return "running";
  return undefined;
}

export function WorkflowSteps({ steps }: { steps: readonly WorkflowStep[] }) {
  return (
    <Trace>
      {steps.map(({ id, title, status, description, details }) => {
        const line = (
          <TraceLine key={id} status={status === "done" ? undefined : status}>
            <TraceIcon><StepIcon status={status} /></TraceIcon>
            <TraceTitle><span class="sr-only">{stateText[status]}: </span>{title}</TraceTitle>
            {description != null && <TraceDescription>{description}</TraceDescription>}
          </TraceLine>
        );
        return details == null ? line : (
          <TraceCollapsible key={id}>
            <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
            <TraceCollapsibleContent>{details}</TraceCollapsibleContent>
          </TraceCollapsible>
        );
      })}
    </Trace>
  );
}

type WorkflowGroupProps = WorkflowDisclosure & {
  title: string;
  status?: TraceStatus | undefined;
  icon?: ComponentChildren;
  description?: ComponentChildren;
  children: ComponentChildren;
  autoOpen?: boolean;
};

export function WorkflowGroup({ title, description, status, icon, children, open, defaultOpen, onOpenChange, autoOpen = false }: WorkflowGroupProps) {
  const override = useSignal<boolean | undefined>(undefined);
  const expanded = open === undefined ? override.value ?? (Boolean(defaultOpen || (autoOpen && status === "running"))) : read(open);
  return (
    <TraceCollapsible open={expanded} onOpenChange={(next) => {
      if (open === undefined) override.value = next;
      onOpenChange?.(next);
    }}>
      <TraceCollapsibleTrigger>
        <TraceLine status={status}>
          <TraceIcon>{icon ?? (status === "running" ? <Spinner aria-hidden="true" /> : <StepIcon status={status ?? "done"} />)}</TraceIcon>
          <TraceTitle>{title}</TraceTitle>
          {description != null && <TraceDescription>{description}</TraceDescription>}
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>{children}</TraceCollapsibleContent>
    </TraceCollapsible>
  );
}


export type WorkflowActivityProps = Omit<JSX.IntrinsicElements["div"], "children" | "title"> & WorkflowDisclosure & {
  title: Reactive<string>;
  steps: Reactive<readonly WorkflowStep[]>;
};

export function WorkflowActivity({ title, steps, open, onOpenChange, defaultOpen, ...props }: WorkflowActivityProps) {
  const items = read(steps);
  return (
    <Trace {...props}>
      <WorkflowGroup
        title={read(title)} status={workflowStatus(items)} autoOpen
        {...(open === undefined ? {} : { open })}
        {...(defaultOpen === undefined ? {} : { defaultOpen })}
        {...(onOpenChange === undefined ? {} : { onOpenChange })}
      >
        <WorkflowSteps steps={items} />
      </WorkflowGroup>
    </Trace>
  );
}
