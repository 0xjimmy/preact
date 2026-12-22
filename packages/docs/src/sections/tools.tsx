import { componentPages } from "../site/component-routes";
import { BlockPreviewPage } from "../pages/component-pages/block-preview";
import { DocsControlsPage } from "../pages/component-pages/docs-controls";
import { CodeBlockComponentPage } from "../pages/component-pages/code-block";
import { DataTablePage } from "../pages/component-pages/data-table";

export default componentPages({ "block-preview": BlockPreviewPage, "docs-controls": DocsControlsPage, "code-block": CodeBlockComponentPage, "data-table": DataTablePage });
