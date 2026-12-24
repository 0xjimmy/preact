import { ContributionHistory, PayoutThreshold, PortfolioPreview, SavingsTargets } from "@0xjimmy/preact-ui-components";
import { monthlyVisitors } from "../home-data";
import type { ComponentDoc } from "../../docs/registry";
import { Preview, SectionHeading } from "../../site/page";
import { ComponentPageLayout } from "../component-page-layout";

const code =
  'import { PortfolioPreview } from "@/components/blocks/portfolio-preview";\n\n<PortfolioPreview contributions={[650, 0, 750, null, 500, 900]} visitors={[58800, 64200, 69100, 71300, 76200, 78600]} />';
function PortfolioExample() {
  return (
    <div class="@container relative max-h-[min(32rem,70dvh)] w-full overflow-auto overscroll-contain rounded-xl border" tabIndex={0} aria-label="Scrollable portfolio preview">
      <PortfolioPreview contributions={[650, 0, 750, null, 500, 900]} visitors={monthlyVisitors} />
    </div>
  );
}

export const portfolioPreviewDoc: ComponentDoc = {
  slug: "portfolio-preview",
  title: "Portfolio Preview",
  category: "Blocks",
  description: "Compose interactive dashboard cards for a theme or landing preview.",
  exportName: "PortfolioPreview",
  code,
  preview: PortfolioExample,
  mini: () => <ContributionHistory contributions={[650, 0, 750, null, 500, 900]} />,
};
export function PortfolioPreviewPage() {
  return (
    <ComponentPageLayout
      slug="portfolio-preview"
      title="Portfolio Preview"
      description={portfolioPreviewDoc.description}
      sections={["Installation", "Cards", "Usage"]}
      previewCode={code}
      preview={<PortfolioExample />}
    >
      <SectionHeading id="cards">Cards</SectionHeading>
      <Preview code={"<ContributionHistory contributions={[650, 0, 750, null, 500, 900]} />\n<PayoutThreshold />\n<SavingsTargets />"}>
        <div class="grid w-full gap-4 sm:grid-cols-2">
          <ContributionHistory contributions={[650, 0, 750, null, 500, 900]} />
          <PayoutThreshold />
          <SavingsTargets />
        </div>
      </Preview>
      <SectionHeading id="usage">Usage</SectionHeading>
      <p>
        Use the board to preview a theme. Use individual cards in another layout. The examples use local data. Pass six monthly amounts in <code>contributions</code> to show a bar
        sparkline. Use null for a missing report. Pass monthly counts in <code>visitors</code>, oldest first, to show the analytics area chart. Set <code>defer</code> to render the
        first two columns and load the rest as you scroll. Omit it to render the full board on the server.
      </p>
    </ComponentPageLayout>
  );
}
