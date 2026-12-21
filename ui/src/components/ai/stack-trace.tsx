import { useComputed } from "@preact/signals";
import type { JSX } from "preact";
import { ChevronRight, Terminal, X } from "../../lib/icons";
import { read, type Reactive } from "../../lib/reactive";
import { CodeBlock } from "../ui/code-block";
import {
  Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceIcon, TraceLine, TraceTitle,
} from "../ui/trace";

export type StackFrame = {
  raw: string;
  name?: string;
  file?: string;
  line?: number;
  column?: number;
  internal: boolean;
};

export function parseStackTrace(stack: string) {
  const lines = stack.split(/\r?\n/u).map((line) => line.trim()).filter(Boolean);
  const isFrame = (line: string) => line.startsWith("at ") || /^[^@]*@.+:\d+:\d+$/u.test(line);
  const firstFrame = lines.findIndex(isFrame);
  const message = firstFrame === 0 ? "Stack trace"
    : firstFrame === -1 ? lines.join("\n") || "Unknown error"
      : lines.slice(0, firstFrame).join("\n");
  const frames = firstFrame === -1 ? [] : lines.slice(firstFrame).map((raw): StackFrame => {
    const v8 = /^at (.+) \((.+)\)$/u.exec(raw);
    const firefox = /^([^@]*)@(.+)$/u.exec(raw);
    const location = v8?.[2] ?? firefox?.[2] ?? raw.replace(/^at /u, "");
    const coordinates = /^(.+):(\d+):(\d+)$/u.exec(location);
    const name = v8?.[1] || firefox?.[1];
    return {
      raw,
      ...(name === undefined ? {} : { name }),
      ...(coordinates === null ? {} : { file: coordinates[1] ?? "", line: Number(coordinates[2]), column: Number(coordinates[3]) }),
      internal: /(?:^|[(/\\])node_modules[/\\]|\bnode:internal\b/u.test(location),
    };
  });
  return { message, frames };
}

export type StackTraceProps = Omit<JSX.IntrinsicElements["details"], "children" | "open" | "onToggle"> & {
  stack: Reactive<string>;
  defaultOpen?: boolean;
  open?: Reactive<boolean>;
  onOpenChange?: (open: boolean) => void;
  groupInternal?: boolean;
  getFrameHref?: (frame: StackFrame) => string | undefined;
};

function usableHref(value: string | undefined) {
  if (value === undefined || !URL.canParse(value, "https://example.invalid")) return;
  const url = new URL(value, "https://example.invalid");
  return url.protocol === "http:" || url.protocol === "https:" ? value : undefined;
}

export function StackTrace({ stack, defaultOpen = true, groupInternal = true, getFrameHref, ...props }: StackTraceProps) {
  const parsed = useComputed(() => parseStackTrace(read(stack)));
  const { message, frames } = parsed.value;
  const appFrames = groupInternal ? frames.filter((frame) => !frame.internal) : frames;
  const internal = groupInternal ? frames.filter((frame) => frame.internal) : [];
  return <TraceCollapsible {...props} defaultOpen={defaultOpen} data-stack-trace="">
    <TraceCollapsibleTrigger><TraceLine status="error"><TraceIcon><X /></TraceIcon><TraceTitle>Failed: {message.split("\n")[0]}</TraceTitle></TraceLine></TraceCollapsibleTrigger>
    <TraceCollapsibleContent class="flex flex-col gap-2">
      <p class="font-mono text-xs break-words whitespace-pre-wrap text-destructive">{message}</p>
      {!groupInternal && getFrameHref === undefined && frames.length > 0
        ? <CodeBlock code={frames.map((frame) => frame.raw).join("\n")} size="sm" syntaxHighlighting={false} copyable={false} codeClassName="max-h-64" />
        : <Trace>
        {appFrames.map((frame, index) => {
          const location = frame.file === undefined ? frame.raw : `${frame.file}:${frame.line}`;
          const href = usableHref(getFrameHref?.(frame));
          const row = <TraceLine data-stack-trace-frame=""><TraceIcon><Terminal /></TraceIcon><TraceTitle>{frame.name === undefined ? location : `${frame.name} in ${location}`}</TraceTitle></TraceLine>;
          return href === undefined ? <span key={index}>{row}</span> : <a key={index} href={href} class="rounded-sm focus-visible:outline-2 focus-visible:outline-ring">{row}</a>;
        })}
        {internal.length > 0 && <TraceCollapsible data-stack-trace-internal="">
          <TraceCollapsibleTrigger><TraceLine><TraceIcon><ChevronRight /></TraceIcon><TraceTitle>{internal.length} framework {internal.length === 1 ? "frame" : "frames"}</TraceTitle></TraceLine></TraceCollapsibleTrigger>
          <TraceCollapsibleContent><CodeBlock code={internal.map((frame) => frame.raw).join("\n")} size="sm" syntaxHighlighting={false} copyable={false} codeClassName="max-h-64" /></TraceCollapsibleContent>
        </TraceCollapsible>}
      </Trace>}
    </TraceCollapsibleContent>
  </TraceCollapsible>;
}
