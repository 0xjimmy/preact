import type { ComponentChildren } from "preact";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";

export type EnvironmentVariable = { name: string } & ({ masked: true } | { value: string; masked?: false });

export type EnvironmentVariablesProps = {
  variables: readonly EnvironmentVariable[];
  description?: string;
  actions?: ComponentChildren;
  className?: string;
};

export function EnvironmentVariables({ variables, description, actions, className }: EnvironmentVariablesProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Environment Variables</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <dl class="grid grid-cols-1 gap-2">
          {variables.map((variable) => (
            <div key={variable.name} class="flex justify-between gap-2 rounded-lg border px-2.5 py-2 font-mono text-xs">
              <dt class="min-w-0 truncate font-medium" title={variable.name}>{variable.name}</dt>
              <dd class="min-w-0 truncate text-muted-foreground">{variable.masked ? <span role="img" aria-label="Hidden value">••••••••</span> : variable.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
      {actions && <CardFooter class="flex-wrap justify-between gap-2">{actions}</CardFooter>}
    </Card>
  );
}
