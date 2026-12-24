import { FlowChart, type FlowSpec } from "@0xjimmy/preact-ui-components";
import type { ChartExample } from "./contract";

function table(spec: FlowSpec): ChartExample["data"] {
  switch (spec.kind) {
    case "funnel":
      return { columns: ["Stage", "People", "Change"], rows: spec.stages.map(({ id, count }, i) => [id, count, i ? count - spec.stages[i - 1]!.count : null]) };
    case "trace":
      return {
        columns: ["Operation", "Parent", "Start (ms)", "End (ms)", "Time (ms)", "Slow path"],
        rows: spec.spans.map(({ id, parent, start, end, critical }) => [id, parent ?? null, start, end, end - start, critical ? "Yes" : "No"]),
      };
    case "network":
    case "branch":
      return { columns: spec.kind === "network" ? ["Service", "Connected service"] : ["From", "To"], rows: spec.links.map(({ source, target }) => [source, target]) };
    default:
      return {
        columns: spec.kind === "chord" ? ["Team A", "Team B", "Shared reviews"] : ["From", "To", "Sessions"],
        rows: spec.links.map(({ source, target, weight }) => [source, target, weight]),
      };
  }
}

function example(id: string, title: string, description: string, label: string, spec: FlowSpec): ChartExample {
  return {
    id,
    title,
    description,
    data: table(spec),
    render: () => <FlowChart spec={spec} label={label} />,
    code: `import { ChartSurface, FlowChart, type FlowSpec } from "@0xjimmy/preact-ui-components";

const spec: FlowSpec = ${JSON.stringify(spec, null, 2)};

export function Example() {
  return (
    <ChartSurface hover selection outline>
      <FlowChart label=${JSON.stringify(label)} spec={spec} />
    </ChartSurface>
  );
}`,
  };
}

const examples: readonly ChartExample[] = [
  example("funnel", "Funnel", "Follow visitors through checkout. The last column shows the change from the previous stage.", "Checkout stages", {
    kind: "funnel",
    stages: [
      { id: "Visit", count: 1280 },
      { id: "Browse", count: 950 },
      { id: "Cart", count: 602 },
      { id: "Address", count: 448 },
      { id: "Pay", count: 315 },
    ],
  }),
  example("sankey", "Sankey", "Follow 600 sessions from source to outcome. Select a step to trace its incoming and outgoing traffic.", "Session routes", {
    kind: "sankey",
    stages: [
      ["Search", "Direct", "Social"],
      ["Shop", "Guide"],
      ["Buy", "Exit"],
    ],
    links: [
      { source: "Search", target: "Shop", weight: 230 },
      { source: "Search", target: "Guide", weight: 70 },
      { source: "Direct", target: "Shop", weight: 120 },
      { source: "Direct", target: "Guide", weight: 60 },
      { source: "Social", target: "Shop", weight: 20 },
      { source: "Social", target: "Guide", weight: 100 },
      { source: "Shop", target: "Buy", weight: 260 },
      { source: "Shop", target: "Exit", weight: 110 },
      { source: "Guide", target: "Buy", weight: 65 },
      { source: "Guide", target: "Exit", weight: 165 },
    ],
  }),
  example("chord", "Chord", "Wider ribbons mean more shared code reviews. Select a team to isolate its partners.", "Shared reviews by team", {
    kind: "chord",
    groups: ["Web", "API", "Data", "Ops", "Mobile"],
    links: [
      { source: "Web", target: "API", weight: 22 },
      { source: "Web", target: "Data", weight: 9 },
      { source: "Web", target: "Mobile", weight: 13 },
      { source: "API", target: "Data", weight: 18 },
      { source: "API", target: "Ops", weight: 6 },
      { source: "API", target: "Mobile", weight: 11 },
      { source: "Data", target: "Ops", weight: 14 },
      { source: "Ops", target: "Mobile", weight: 4 },
    ],
  }),
  example("network", "Node network", "Select a service to see its direct connections. Distance has no measured value.", "Service connections", {
    kind: "network",
    nodes: [
      { id: "Web", x: 0, y: 0.3 },
      { id: "Mobile", x: 0.08, y: 0.92 },
      { id: "API", x: 0.33, y: 0.48 },
      { id: "Auth", x: 0.42, y: 0 },
      { id: "Queue", x: 0.55, y: 1 },
      { id: "Store", x: 0.72, y: 0.34 },
      { id: "Cache", x: 1, y: 0.08 },
      { id: "Worker", x: 0.94, y: 0.88 },
    ],
    links: [
      { source: "Web", target: "API" },
      { source: "Web", target: "Auth" },
      { source: "Mobile", target: "API" },
      { source: "API", target: "Auth" },
      { source: "API", target: "Queue" },
      { source: "API", target: "Store" },
      { source: "Auth", target: "Store" },
      { source: "Store", target: "Cache" },
      { source: "Queue", target: "Worker" },
      { source: "Worker", target: "Store" },
    ],
  }),
  example("branch", "Branch diagram", "Read from left to right. The release requires both checks. Select a step to see its path.", "Release checks", {
    kind: "branch",
    nodes: [
      { id: "Build", x: 0, y: 0.5 },
      { id: "Test", x: 0.33, y: 0.05 },
      { id: "Audit", x: 0.33, y: 0.95 },
      { id: "Approve", x: 0.66, y: 0.5 },
      { id: "Deploy", x: 1, y: 0.5 },
    ],
    links: [
      { source: "Build", target: "Test" },
      { source: "Build", target: "Audit" },
      { source: "Test", target: "Approve" },
      { source: "Audit", target: "Approve" },
      { source: "Approve", target: "Deploy" },
    ],
  }),
  example("trace", "Trace waterfall", "Each operation uses the same clock. Underlined spans show the slow path through the request.", "Request spans", {
    kind: "trace",
    unit: " ms",
    spans: [
      { id: "Request", start: 0, end: 400, critical: true },
      { id: "Auth", parent: "Request", start: 4, end: 58, critical: true },
      { id: "Load", parent: "Request", start: 58, end: 312, critical: true },
      { id: "Cache", parent: "Load", start: 58, end: 99 },
      { id: "Query", parent: "Load", start: 58, end: 312, critical: true },
      { id: "Render", parent: "Request", start: 312, end: 400, critical: true },
    ],
  }),
];
export default examples;
