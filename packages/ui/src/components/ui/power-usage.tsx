import type { ComponentChildren } from "preact";
import { type Reactive, read } from "../../lib/reactive";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";
import { ComparisonChart } from "./charts/comparison";
import { ChartSurface } from "./charts/options";
import { Separator } from "./separator";

export type PowerReading = { hour: string; kilowatts: number };

export type PowerUsageProps = {
  plot?: ComponentChildren;
  readings: Reactive<readonly PowerReading[]>;
  current: Reactive<number>;
  solar: Reactive<number>;
  title?: string;
  description?: string;
  class?: string;
};

function PowerReadings({ readings }: Pick<PowerUsageProps, "readings">) {
  const samples = read(readings);
  const data = samples.map(({ hour, kilowatts }) => ({ id: hour, label: hour, values: { kilowatts } }));
  return (
    <>
      <ChartSurface>
        <ComparisonChart label="Power usage by hour" data={data} spec={{ mark: "columns", series: [{ id: "kilowatts", label: "kW", color: "var(--chart-2)" }] }} />
      </ChartSurface>
      <ul class="sr-only" aria-label="Power usage by hour">
        {samples.map(({ hour, kilowatts }) => (
          <li key={hour}>
            {hour}, {kilowatts} kW
          </li>
        ))}
      </ul>
    </>
  );
}

function PowerTotals({ current, solar }: Pick<PowerUsageProps, "current" | "solar">) {
  const solarValue = read(solar);
  return (
    <dl class="grid grid-cols-2 gap-4">
      <div class="flex flex-col gap-0.5">
        <dt class="text-sm text-muted-foreground">Currently Using</dt>
        <dd class="text-lg font-semibold tabular-nums">{read(current)} kW</dd>
      </div>
      <div class="flex flex-col gap-0.5">
        <dt class="text-sm text-muted-foreground">Solar Gen</dt>
        <dd class="text-lg font-semibold tabular-nums">
          {solarValue > 0 ? "+" : ""}
          {solarValue} kW
        </dd>
      </div>
    </dl>
  );
}

export function PowerUsage({ readings, plot, current, solar, title = "Power Usage", description = "Whole Home", class: className }: PowerUsageProps) {
  return (
    <Card class={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent class="@container/power flex flex-col gap-4">
        {plot ?? <PowerReadings readings={readings} />}
        <Separator />
        <PowerTotals current={current} solar={solar} />
      </CardContent>
    </Card>
  );
}
