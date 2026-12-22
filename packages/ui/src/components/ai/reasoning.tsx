import { useSignal } from "@preact/signals";
import { CheckCircle } from "../../lib/icons";
import { read, type Reactive } from "../../lib/reactive";
import type { JSX } from "preact";
import {
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "../ui/trace";

export type ReasoningProps = Omit<JSX.IntrinsicElements["details"], "children" | "open" | "onToggle"> & {
  text: Reactive<string>;
  running?: Reactive<boolean>;
  duration?: Reactive<number | undefined>;
  defaultOpen?: boolean;
  open?: Reactive<boolean>;
  onOpenChange?: (open: boolean) => void;
};

export function Reasoning({ text, running = false, duration, defaultOpen = false, open, onOpenChange, ...props }: ReasoningProps) {
  const content = read(text);
  const active = read(running);
  const seconds = read(duration);
  const override = useSignal<boolean | undefined>(undefined);
  const line = (
    <TraceLine status={active ? "running" : undefined}>
      {!active && <TraceIcon><CheckCircle /></TraceIcon>}
      <TraceTitle>{active ? "Thinking" : "Thought"}</TraceTitle>
      {!active && seconds !== undefined && <TraceDescription>{seconds}s</TraceDescription>}
    </TraceLine>
  );

  if (!content) return line;

  return (
    <TraceCollapsible {...props}
      open={open === undefined ? override.value ?? (active || defaultOpen) : read(open)}
      onOpenChange={(next) => {
        if (open === undefined) override.value = next;
        onOpenChange?.(next);
      }}
    >
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent class="whitespace-pre-wrap">{content}</TraceCollapsibleContent>
    </TraceCollapsible>
  );
}
