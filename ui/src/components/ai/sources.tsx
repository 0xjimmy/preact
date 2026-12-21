import type { JSX } from "preact";
import { ArrowUpRight, Globe } from "lucide-preact";
import { read, type Reactive } from "../../lib/reactive";
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceIcon, TraceLine, TraceTitle } from "../ui/trace";
import { parseSourceLink, type SourceLink } from "./source-link";

export type SourcesProps = Omit<JSX.IntrinsicElements["div"], "children"> & {
  sources: Reactive<readonly SourceLink[]>;
  defaultOpen?: boolean;
  open?: Reactive<boolean>;
  onOpenChange?: (open: boolean) => void;
};

export function Sources({ sources, defaultOpen = false, open, onOpenChange, ...props }: SourcesProps) {
  const rows = new Map<string, NonNullable<ReturnType<typeof parseSourceLink>>>();
  for (const source of read(sources)) {
    const parsed = parseSourceLink(source);
    if (parsed !== undefined && !rows.has(parsed.href)) rows.set(parsed.href, parsed);
  }
  if (rows.size === 0) return null;

  return (
    <Trace {...props}>
      <TraceCollapsible
        defaultOpen={defaultOpen}
        {...(open === undefined ? {} : { open: read(open) })}
        {...(onOpenChange === undefined ? {} : { onOpenChange })}
      >
        <TraceCollapsibleTrigger>
          <TraceLine><TraceIcon><Globe /></TraceIcon><TraceTitle>Used {rows.size} {rows.size === 1 ? "source" : "sources"}</TraceTitle></TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {[...rows.values()].map(({ href, title }) => (
              <a key={href} href={href} target="_blank" rel="noreferrer" class="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                <TraceLine>
                  <TraceTitle>{title}<span class="sr-only"> (opens in a new tab)</span></TraceTitle>
                  <TraceIcon><ArrowUpRight /></TraceIcon>
                </TraceLine>
              </a>
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
