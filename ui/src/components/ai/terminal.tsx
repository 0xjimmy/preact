import { useSignal } from "@preact/signals";
import type { JSX } from "preact";
import { Terminal as TerminalIcon } from "../../lib/icons";
import { read, type Reactive } from "../../lib/reactive";
import { CodeBlock } from "../ui/code-block";
import {
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
  type TraceStatus,
} from "../ui/trace";

export type AiTerminalState =
  | { kind: "running" }
  | { kind: "exited"; exitCode: number };

export type AiTerminalProps = Omit<JSX.IntrinsicElements["details"], "children" | "open" | "onToggle"> & {
  command: Reactive<string>;
  output?: Reactive<string>;
  state: Reactive<AiTerminalState>;
  defaultOpen?: boolean;
  open?: Reactive<boolean>;
  onOpenChange?: (open: boolean) => void;
};

export function AiTerminal({ command, output = "", state, defaultOpen = false, open, onOpenChange, ...props }: AiTerminalProps) {
  const text = read(output);
  const value = read(state);
  const commandText = read(command);
  const running = value.kind === "running";
  const status: TraceStatus | undefined = running ? "running" : value.exitCode === 0 ? undefined : "error";
  const title = running ? `Running ${commandText}` : value.exitCode === 0 ? `Ran ${commandText}` : `${commandText} exited with code ${value.exitCode}`;
  const override = useSignal<boolean | undefined>(undefined);
  const line = <TraceLine status={status}><TraceIcon><TerminalIcon /></TraceIcon><TraceTitle>{title}</TraceTitle></TraceLine>;

  if (!text) return line;

  return (
    <TraceCollapsible {...props}
      open={open === undefined ? override.value ?? (running || defaultOpen) : read(open)}
      onOpenChange={(next) => {
        if (open === undefined) override.value = next;
        onOpenChange?.(next);
      }}
    >
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <CodeBlock mode="terminal" size="sm" wrap code={text} codeClassName="max-h-64 text-foreground" />
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}
