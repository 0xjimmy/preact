import { componentPages } from "../site/component-routes";
import { expandedPrerequisitePages } from "../pages/component-pages/prerequisite-details";
import { NavigationBarComponentPage } from "../pages/component-pages/navigation-bar";
import { NavigationMenuComponentPage } from "../pages/component-pages/navigation-menu";
import { SidebarComponentPage } from "../pages/component-pages/sidebar";
import { DirectionComponentPage } from "../pages/component-pages/direction";
import { browserControlComponentPages } from "../pages/component-pages/browser-controls";

export default componentPages({
  ...expandedPrerequisitePages,
  ...browserControlComponentPages,
  sidebar: SidebarComponentPage,
  direction: DirectionComponentPage,
  "navigation-menu": NavigationMenuComponentPage,
  "navigation-bar": NavigationBarComponentPage,
});
