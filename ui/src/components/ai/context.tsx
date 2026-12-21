import { read, type Reactive } from "../../lib/reactive";
import { buttonVariants } from "../ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../ui/hover-card";
import { Progress } from "../ui/progress";

export type ContextUsage = {
  input: number;
  output: number;
  reasoning?: number;
  limit: number;
};

export type ContextIndicatorProps = {
  usage: Reactive<ContextUsage>;
  className?: string;
};

function count(value: number) {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

function formatTokens(value: number) {
  return value < 1000 ? String(value) : `${(value / 1000).toFixed(1).replace(/\.0$/, "")}k`;
}

export function ContextIndicator({ usage, className }: ContextIndicatorProps) {
  const value = read(usage);
  const rows = [
    ["Input", count(value.input)],
    ["Output", count(value.output)],
    ...(value.reasoning === undefined ? [] : [["Reasoning", count(value.reasoning)]] as const),
  ] as const;
  const used = count(value.input) + count(value.output) + count(value.reasoning ?? 0);
  const limit = count(value.limit);
  const percent = limit > 0 ? Math.round(used / limit * 100) : undefined;
  return (
    <HoverCard openDelay={10} closeDelay={100}>
      <HoverCardTrigger as="button" class={buttonVariants({ variant: "outline", size: "sm", ...(className === undefined ? {} : { className }) })} onClick={(event) => event.currentTarget.focus()}>
        {percent === undefined ? "Context" : `${percent}% context`}
      </HoverCardTrigger>
      <HoverCardContent class="flex flex-col gap-3 text-sm">
        <header class="flex justify-between gap-2">
          <strong class="font-medium">Context</strong>
          <span class="text-muted-foreground tabular-nums">{formatTokens(used)}{limit > 0 ? ` / ${formatTokens(limit)}` : ""}</span>
        </header>
        {percent !== undefined && <Progress value={Math.min(100, percent)} aria-label="Context used" aria-valuetext={`${used} of ${limit} tokens`} />}
        <dl class="grid grid-cols-[1fr_auto] gap-1 tabular-nums">
          {rows.map(([label, tokens]) => <div key={label} class="contents"><dt class="text-muted-foreground">{label}</dt><dd class="text-end">{formatTokens(tokens)}</dd></div>)}
        </dl>
      </HoverCardContent>
    </HoverCard>
  );
}
