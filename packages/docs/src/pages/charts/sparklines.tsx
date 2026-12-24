import { InspectableSparkline, Sparkline, type SparklineProps } from "@0xjimmy/preact-ui-components";
import type { ChartExample } from "./contract";

const months = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr"];
const examples = [
  ["line", "Line sparkline", "A static summary for a table cell. The break marks a missed reading.", "Weekly visits", [8, 14, 11, 16, 13, 19, null, 17, 21, 18, 24, 25]],
  ["area", "Area sparkline", "Move over the line or use the arrow keys. The fill starts at zero.", "Orders", [18, 23, 16, 30, 28, 35, 21, 26, 33, 28, 39, 42]],
  ["bar", "Bar sparkline", "Six monthly contributions. A short mark means zero. A blank space means no report.", "Contributions ($)", [650, 0, 750, null, 500, 900]],
  ["signed", "Win and loss", "Changes above and below zero share a scale.", "Net change", [6, -4, 2, 8, -3, -7, 0, 4, 6, -2, 5, 9]],
  ["status", "Status strip", "Tall marks indicate success. Short marks indicate failure. Outlines mark unknown results.", "Daily checks", [1, 1, 1, 1, 0, null, 1, 1, 1, 0, 1, 1]],
  ["range", "Range sparkline", "The dot shows the latest reading within the range for the last 12 hours.", "Temperature (°C)", [12, 11, 13, 12, 15, 16, 18, 21, 20, 18, 16, 17]],
] as const satisfies readonly [NonNullable<SparklineProps["variant"]>, string, string, string, readonly (number | null)[]][];

export default examples.map(([variant, title, description, label, values]) => {
  const inspect = variant !== "line" && variant !== "range";
  const name = inspect ? "InspectableSparkline" : "Sparkline";
  const labels = values.map((_, i) => (variant === "bar" ? months[i]! : (variant === "range" ? "Hour " : variant === "line" ? "Week " : "Day ") + (i + 1)));
  const readings = values.map((v) => (v == null ? "Missing" : variant === "status" ? (v ? "Pass" : "Fail") : String(v)));
  const summary = variant === "range" ? "11–21 °C" : variant === "line" ? "8 → 25" : "Last " + values.length + (variant === "bar" ? " months" : " days");
  return {
    id: variant,
    title,
    description,
    render: () => (
      <div class="mx-auto grid w-full max-w-64 gap-3">
        <div class="flex items-center justify-between gap-2 text-sm">
          <strong>{label}</strong>
          <span class="text-xs text-muted-foreground">{summary}</span>
        </div>
        <div class="text-chart-1">
          {variant === "line" || variant === "range" ? (
            <div class="flex items-center justify-between gap-5">
              <strong class="text-2xl text-foreground tabular-nums">{values.at(-1)}</strong>
              <Sparkline values={values} variant={variant} class="h-8 w-32" aria-label={label + " · " + summary + ", latest " + values.at(-1)} />
            </div>
          ) : (
            <InspectableSparkline values={values} variant={variant} aria-label={label} format={(_, i) => labels[i] + " · " + readings[i]} />
          )}
        </div>
      </div>
    ),
    data: { columns: ["Period", label], rows: labels.map((time, i) => [time, variant === "status" ? readings[i]! : values[i]!]) },
    code: `import { ${name} } from "@0xjimmy/preact-ui-components";

<${name} variant="${variant}" aria-label="${label}" values={${JSON.stringify(values)}} />`,
  };
}) satisfies ChartExample[];
