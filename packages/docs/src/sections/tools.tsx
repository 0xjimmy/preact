import { componentPages } from "../site/component-routes";
import { powerUsagePages } from "../pages/component-pages/power-usage";
import { BlockPreviewPage } from "../pages/component-pages/block-preview";
import { PresetPickerPage } from "../pages/component-pages/preset-picker";
import { designerControlsPages } from "../pages/component-pages/designer-controls";
import { PortfolioPreviewPage } from "../pages/component-pages/portfolio-preview";
import { DocsControlsPage } from "../pages/component-pages/docs-controls";
import { CodeBlockComponentPage } from "../pages/component-pages/code-block";
import { DataTablePage } from "../pages/component-pages/data-table";

export default componentPages({
  ...designerControlsPages,
  ...powerUsagePages,
  "preset-picker": PresetPickerPage,
  "block-preview": BlockPreviewPage,
  "portfolio-preview": PortfolioPreviewPage,
  "docs-controls": DocsControlsPage,
  "code-block": CodeBlockComponentPage,
  "data-table": DataTablePage,
});
