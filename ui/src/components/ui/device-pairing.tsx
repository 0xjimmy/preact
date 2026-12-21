import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";

export type PairingCodeProps = Omit<JSX.IntrinsicElements["svg"], "children"> & {
  rows: readonly string[];
  label: string;
};

export function PairingCode({ rows, label, class: classes, className, ...props }: PairingCodeProps) {
  const width = Math.max(1, ...rows.map((row) => row.length));
  const height = Math.max(1, rows.length);
  const path = rows.flatMap((row, y) => Array.from(row, (cell, x) => cell === "1" ? `M${x} ${y}h1v1h-1z` : "")).join("");
  return <svg viewBox={`-2 -2 ${width + 4} ${height + 4}`} role="img" aria-label={label} shape-rendering="crispEdges"
    class={cn("size-[194px] max-w-full rounded-2xl bg-white fill-black", classes, className)} {...props}>
    <path d={path} />
  </svg>;
}

export function DevicePairingCard({ rows, title, description, codeLabel }: { rows: readonly string[]; title: string; description: string; codeLabel: string }) {
  return (
    <Card>
      <CardContent class="flex justify-center pt-6"><PairingCode rows={rows} label={codeLabel} /></CardContent>
      <CardHeader class="text-center"><CardTitle>{title}</CardTitle><CardDescription class="text-balance">{description}</CardDescription></CardHeader>
    </Card>
  );
}
