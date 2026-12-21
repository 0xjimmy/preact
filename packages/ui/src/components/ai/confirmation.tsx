import type { ComponentChildren } from "preact";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

export type ConfirmationState = "pending" | "approved" | "denied";
export type ConfirmationProps = { title: string; children?: ComponentChildren; state: ConfirmationState; onDecision: (decision: "approved" | "denied") => void };

export function Confirmation({ title, children, state, onDecision }: ConfirmationProps) {
  return <Card>
    <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
    <CardContent class="grid gap-3">
      {children}
      {state === "pending" ? <div class="flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={() => onDecision("denied")}>Deny</Button>
        <Button size="sm" onClick={() => onDecision("approved")}>Approve</Button>
      </div> : <p role="status" class="capitalize text-sm text-muted-foreground">{state}</p>}
    </CardContent>
  </Card>;
}
