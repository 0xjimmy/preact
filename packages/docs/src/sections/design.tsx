import { componentPages } from "../site/component-routes";
import { powerUsagePages } from "../pages/component-pages/power-usage";
import { PresetPickerPage } from "../pages/component-pages/preset-picker";
import { designerControlsPages } from "../pages/component-pages/designer-controls";
import { PortfolioPreviewPage } from "../pages/component-pages/portfolio-preview";

export default componentPages({ ...designerControlsPages, ...powerUsagePages, "preset-picker": PresetPickerPage, "portfolio-preview": PortfolioPreviewPage });
