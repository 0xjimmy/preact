import { CompositionChart, type CompositionChartProps, type CompositionPart } from "@0xjimmy/preact-ui-components";
import type { ChartExample } from "./contract";

function readings(parts: readonly CompositionPart[], path = ""): (string | number)[][] {
  return parts.flatMap((part) => {
    const name = path + part.label;
    return part.children ? readings(part.children, name + " / ") : [[name, part.value]];
  });
}

function example(title: string, description: string, type: CompositionChartProps["type"], label: string, data: readonly CompositionPart[]): ChartExample {
  return {
    id: type,
    title,
    description,
    render: () => <CompositionChart type={type} label={label} data={data} />,
    code: `import { ChartSurface, CompositionChart } from "@0xjimmy/preact-ui-components";

const data = ${JSON.stringify(data, null, 2)} as const;

export function Example() {
  return (
    <ChartSurface hover selection outline>
      <CompositionChart type="${type}" label="${label}" data={data} />
    </ChartSurface>
  );
}`,
    data: { columns: ["Part", label], rows: readings(data) },
  };
}

const examples: readonly ChartExample[] = [
  example("Donut", "Select a ticket type to see its count and share of admissions.", "donut", "Admissions", [
    { id: "adult", label: "Adult", value: 684 },
    { id: "child", label: "Child", value: 328 },
    { id: "student", label: "Student", value: 156 },
    { id: "guest", label: "Guest", value: 72 },
  ]),
  example("Pie", "Compare how visitors reached the park. Select a travel mode to mark its slice.", "pie", "Visitors", [
    { id: "walk", label: "On foot", value: 270 },
    { id: "bus", label: "By bus", value: 192 },
    { id: "bike", label: "By bike", value: 138 },
  ]),
  example("Split bar", "Inspect the share of each order status in the daily queue.", "split", "Orders", [
    { id: "sent", label: "Shipped", value: 136 },
    { id: "packed", label: "Packed", value: 43 },
    { id: "open", label: "Pending", value: 26 },
    { id: "held", label: "On hold", value: 5 },
  ]),
  example("Waffle", "Each square is 1% of votes. Round shares down, then give spare squares to the largest remainders.", "waffle", "Votes", [
    { id: "garden", label: "Garden", value: 86 },
    { id: "play", label: "Play area", value: 54 },
    { id: "trails", label: "Trails", value: 37 },
  ]),
  example("Treemap", "Open a folder to compare file sizes in GB. Select All to return.", "treemap", "Storage (GB)", [
    {
      id: "media",
      label: "Media",
      children: [
        { id: "video", label: "Video", value: 48 },
        { id: "audio", label: "Audio", value: 16 },
        { id: "photos", label: "Photos", value: 12 },
      ],
    },
    {
      id: "apps",
      label: "Apps",
      children: [
        { id: "editing", label: "Editing", value: 22 },
        { id: "games", label: "Games", value: 14 },
      ],
    },
    {
      id: "files",
      label: "Files",
      children: [
        { id: "docs", label: "Documents", value: 9 },
        { id: "archive", label: "Archive", value: 7 },
      ],
    },
  ]),
  example("Sunburst", "The inner ring shows departments. Select one to inspect visits by service.", "sunburst", "Clinic visits", [
    {
      id: "care",
      label: "Primary care",
      children: [
        { id: "check", label: "Checkups", value: 132 },
        { id: "vaccines", label: "Vaccines", value: 96 },
        { id: "consult", label: "Consults", value: 42 },
      ],
    },
    {
      id: "dental",
      label: "Dental",
      children: [
        { id: "clean", label: "Cleaning", value: 112 },
        { id: "repair", label: "Fillings", value: 68 },
      ],
    },
    {
      id: "vision",
      label: "Vision",
      children: [
        { id: "exam", label: "Eye exams", value: 84 },
        { id: "lenses", label: "Lenses", value: 66 },
      ],
    },
  ]),
];

export default examples;
