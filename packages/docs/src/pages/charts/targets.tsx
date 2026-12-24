import { useSignal } from "@preact/signals";
import { TargetChart, type TargetChartProps } from "@0xjimmy/preact-ui-components";
import type { ChartExample } from "./contract";

const balance = {
  type: "waterfall",
  label: "Monthly membership",
  initial: 280,
  unit: "members",
  data: [
    { id: "joined", label: "New", value: 112 },
    { id: "closed", label: "Left", value: -68 },
    { id: "return", label: "Back", value: 46 },
    { id: "paused", label: "Paused", value: -27 },
  ],
} as const;

const variance = {
  type: "diverging",
  label: "Change in weekly cycle trips",
  unit: "trips",
  data: [
    { id: "river", label: "River", value: 54 },
    { id: "quay", label: "Quay", value: -26 },
    { id: "hill", label: "Hill", value: 19 },
    { id: "park", label: "Park", value: 38 },
    { id: "lake", label: "Lake", value: -42 },
  ],
} as const;

const pace = { type: "bullet", label: "Hourly output", unit: "units", value: 84, max: 120, thresholds: [48, 78], target: 96 } as const;
const tank = { type: "gauge", label: "Rainwater tank", unit: "litres", value: 365, max: 500 } as const;
const goals = {
  type: "rings",
  label: "Daily activity",
  data: [
    { id: "walk", label: "Walk", value: 4.2, goal: 5, unit: "km" },
    { id: "ride", label: "Ride", value: 18, goal: 30, unit: "min" },
    { id: "climb", label: "Climb", value: 7, goal: 20, unit: "floors" },
  ],
} as const;

const quota = { type: "meter", label: "Workshop bookings", unit: "seats", value: 14, max: 20, warning: 16 } as const;

function example(title: string, description: string, props: TargetChartProps, data: ChartExample["data"]): ChartExample {
  const key = props.type === "bullet" ? "target" : props.type === "meter" ? "warning" : null;
  const render =
    props.type === "bullet"
      ? function Bullet() {
          const target = useSignal(Number(props.target));
          return <TargetChart {...props} target={target} />;
        }
      : props.type === "meter"
        ? function Meter() {
            const warning = useSignal(Number(props.warning));
            return <TargetChart {...props} warning={warning} />;
          }
        : () => <TargetChart {...props} />;
  return {
    id: props.type,
    title,
    description,
    render,
    code: `import { TargetChart } from "@0xjimmy/preact-ui-components";
${key ? 'import { useSignal } from "@preact/signals";\n' : ""}
const props = ${JSON.stringify(props, null, 2)} as const;

export function Example() {
${key ? `  const ${key} = useSignal<number>(props.${key});\n` : ""}  return <TargetChart {...props}${key ? ` ${key}={${key}}` : ""} />;
}`,
    data,
  };
}

function membershipRows() {
  let count: number = balance.initial;
  const changes = balance.data.map(({ label, value }) => {
    count += value;
    return [label, value, count];
  });
  return [["Start", null, balance.initial], ...changes, ["End", null, count]];
}

const examples: readonly ChartExample[] = [
  example("Waterfall", "Follow the membership balance as people join, leave, return or pause.", balance, { columns: ["Stage", "Change", "Members"], rows: membershipRows() }),
  example("Diverging bars", "Compare cycle trips with last week. Routes with fewer trips extend left of zero.", variance, {
    columns: ["Route", "Change in trips"],
    rows: variance.data.map(({ label, value }) => [label, value]),
  }),
  example("Bullet", "Move the hourly target to compare it with actual output. The three bands show low, typical and high output.", pace, {
    columns: ["Actual", "Low ends", "Typical ends", "Initial target", "Maximum"],
    rows: [[pace.value, ...pace.thresholds, pace.target, pace.max]],
  }),
  example("Gauge", "Read the volume of rainwater in a tank with a fixed capacity.", tank, { columns: ["Litres stored", "Capacity (litres)"], rows: [[tank.value, tank.max]] }),
  example("Activity rings", "Select an activity to hide or show its ring. A full ring means the goal is complete.", goals, {
    columns: ["Activity", "Actual", "Goal", "Unit"],
    rows: goals.data.map(({ label, value, goal, unit }) => [label, value, goal, unit]),
  }),
  example("Segmented meter", "Each block is one workshop seat. Move the warning level to see how close bookings are to it.", quota, {
    columns: ["Bookings", "Initial warning", "Seats"],
    rows: [[quota.value, quota.warning, quota.max]],
  }),
];

export default examples;
