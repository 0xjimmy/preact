import type { JSX } from "preact";
import { ChevronRight, Terminal } from "../../lib/icons";
import { read, type Reactive } from "../../lib/reactive";
import { Button } from "../ui/button";
import { CodeBlock } from "../ui/code-block";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "../ui/item";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "../ui/sheet";
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceIcon, TraceLine, TraceTitle } from "../ui/trace";

export type ToolState =
  | { kind: "running" }
  | { kind: "succeeded"; output?: string }
  | { kind: "error"; message: string }
  | { kind: "denied" }
  | { kind: "approval-requested"; description: string };

export type ToolProps = Omit<JSX.IntrinsicElements["div"], "children" | "title"> & {
  name: Reactive<string>;
  state: Reactive<ToolState>;
  input?: Reactive<string>;
  title?: Reactive<string>;
  outputDisplay?: "inline" | "sheet";
  outputLabel?: string;
  defaultOpen?: boolean;
  onDecision?: (approved: boolean) => void;
};

const verbs = {
  running: "Running",
  succeeded: "Ran",
  error: "Failed to run",
  denied: "Denied",
} as const;

export function Tool({ name, state, input, title, outputDisplay = "inline", outputLabel, defaultOpen = false, onDecision, ...props }: ToolProps) {
  const value = read(state);
  const label = read(name);
  if (value.kind === "approval-requested") {
    return (
      <Item variant="outline" size="sm" {...props}>
        <ItemMedia variant="icon"><Terminal aria-hidden="true" /></ItemMedia>
        <ItemContent><ItemTitle>Run {label}?</ItemTitle><ItemDescription>{value.description}</ItemDescription></ItemContent>
        {onDecision !== undefined && <ItemActions>
          <Button type="button" size="sm" variant="outline" onClick={() => onDecision(false)}>Deny</Button>
          <Button type="button" size="sm" onClick={() => onDecision(true)}>Approve</Button>
        </ItemActions>}
      </Item>
    );
  }
  const inputText = read(input);
  const output = value.kind === "succeeded" ? value.output : value.kind === "error" ? value.message : undefined;
  const text = read(title) ?? `${verbs[value.kind]} ${label}`;
  const status = value.kind === "error" || value.kind === "running" ? value.kind : undefined;
  const hasDetails = Boolean(inputText || output);
  const useSheet = hasDetails && outputDisplay === "sheet";
  const line = <TraceLine status={status}><TraceIcon><Terminal /></TraceIcon><TraceTitle>{text}</TraceTitle></TraceLine>;
  const details = (
    <div class="flex min-w-0 flex-col gap-3">
      {inputText && <CodeBlock label="Input" code={inputText} size="sm" wrap />}
      {output && <CodeBlock {...(outputLabel === undefined ? {} : { label: outputLabel })} variant={status === "error" ? "destructive" : "default"} code={output} mode="terminal" size="sm" wrap codeClassName="max-h-64 text-foreground" />}
    </div>
  );
  return (
    <Trace {...props}>
      {useSheet ? (
        <Sheet>
          <SheetTrigger variant="ghost" class="h-auto justify-start rounded-sm p-0.5">
            {line}<ChevronRight class="size-3" aria-hidden="true" />
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>{outputLabel ?? label}</SheetTitle>
              <SheetDescription>{output ? `${output.split("\n").length} output lines` : "Tool inputs and outputs."}</SheetDescription>
            </SheetHeader>
            {details}
          </SheetContent>
        </Sheet>
      ) : hasDetails ? (
        <TraceCollapsible defaultOpen={defaultOpen}>
          <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
          <TraceCollapsibleContent>{details}</TraceCollapsibleContent>
        </TraceCollapsible>
      ) : line}
    </Trace>
  );
}
