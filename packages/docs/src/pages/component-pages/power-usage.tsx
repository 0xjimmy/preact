import { PowerUsage } from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { SectionHeading } from "../../site/page";
import { ComponentPageLayout } from "../component-page-layout";
import { homePowerReadings } from "../home-data";

const code = `import { PowerUsage } from "@/components/ui/power-usage";

<PowerUsage readings={[
  { hour: "6a", kilowatts: 1.2 },
  { hour: "8a", kilowatts: 2.8 },
  { hour: "10a", kilowatts: 3.1 },
  { hour: "12p", kilowatts: 2.4 },
  { hour: "2p", kilowatts: 3.4 },
  { hour: "4p", kilowatts: 2.9 },
  { hour: "6p", kilowatts: 3.8 },
  { hour: "8p", kilowatts: 3.2 },
]} current={3.4} solar={1.2} />`;

function Preview() {
  return <PowerUsage readings={homePowerReadings} current={3.4} solar={1.2} class="w-full max-w-sm" />;
}

export const powerUsageDoc: ComponentDoc = {
  slug: "power-usage",
  title: "Power Usage",
  category: "Display",
  description: "Show hourly power readings, current use, and solar output.",
  exportName: "PowerUsage",
  preview: Preview,
  code,
};

function PowerUsagePage() {
  return <ComponentPageLayout slug={powerUsageDoc.slug} title={powerUsageDoc.title} description={powerUsageDoc.description}
    preview={<Preview />} previewCode={code} sections={["Installation", "Usage"]}>
    <SectionHeading id="usage">Usage</SectionHeading>
    <p>Pass readings in time order. Use a unique hour label for each reading. The values are in kilowatts. Pass values or read-only signals.</p>
  </ComponentPageLayout>;
}

export const powerUsagePages = { "power-usage": PowerUsagePage };
