import type { ComponentChildren } from "preact";
import { useComputed } from "@preact/signals";
import { type Reactive, read } from "../../lib/reactive";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";
import { Chart } from "./chart";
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
  const data = useComputed(() => read(readings).map(({ hour, kilowatts }) => ({ hour, kilowatts })));
  return <>
    <Chart data={data} xKey="hour" type="bar" height={250} showGrid={false} showLegend={false}
      class="@max-[480px]/power:[&_text]:text-[16px] @max-[360px]/power:[&_text]:text-[21px] @max-[270px]/power:[&_text]:text-[24px]"
      series={[{ key: "kilowatts", label: "Power usage in kilowatts", color: "var(--chart-2)" }]} />
    <ul class="sr-only" aria-label="Power usage by hour">
      {data.value.map(({ hour, kilowatts }) => <li key={hour}>{hour}, {kilowatts} kW</li>)}
    </ul>
  </>;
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
        <dd class="text-lg font-semibold tabular-nums">{solarValue > 0 ? "+" : ""}{solarValue} kW</dd>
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
