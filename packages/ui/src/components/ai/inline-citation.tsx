import type { JSX } from "preact";
import { read, type Reactive } from "../../lib/reactive";
import { cn } from "../../lib/utils";
import { buttonVariants } from "../ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../ui/hover-card";
import { parseSourceLink, type SourceLink } from "./source-link";

export type InlineCitationProps = {
  source: Reactive<SourceLink>;
  side?: "top" | "bottom";
  align?: "start" | "center" | "end";
  class?: JSX.IntrinsicElements["button"]["class"];
  className?: JSX.IntrinsicElements["button"]["className"];
};

export function InlineCitation({ source, side = "bottom", align = "center", class: classAttribute, className }: InlineCitationProps) {
  const citation = parseSourceLink(read(source));
  if (citation === undefined) return null;

  return (
    <HoverCard openDelay={10} closeDelay={100}>
      <HoverCardTrigger
        as="button"
        class={buttonVariants({
          variant: "secondary",
          size: "xs",
          className: cn("mx-0.5 rounded-full px-2 align-middle", classAttribute, className),
        })}
        aria-label={`Citation: ${citation.hostname}`}
        onClick={(event) => event.currentTarget.focus()}
      >
        {citation.hostname}
      </HoverCardTrigger>
      <HoverCardContent as="span" side={side} align={align} class="flex w-64 flex-col gap-1 p-3 text-sm">
        <strong class="font-medium">{citation.title}</strong>
        {citation.description && <span class="text-muted-foreground">{citation.description}</span>}
        <a href={citation.href} target="_blank" rel="noreferrer" class="w-fit rounded-sm text-xs text-muted-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          {citation.hostname}<span class="sr-only"> (opens in a new tab)</span>
        </a>
      </HoverCardContent>
    </HoverCard>
  );
}
