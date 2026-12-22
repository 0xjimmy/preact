import { interactionComponentPages } from "../pages/component-pages/interaction";
import { ContextMenuComponentPage, MenubarComponentPage } from "../pages/component-pages/menu-family";
import { componentPages } from "../site/component-routes";

export default componentPages({ ...interactionComponentPages, "context-menu": ContextMenuComponentPage, menubar: MenubarComponentPage });
