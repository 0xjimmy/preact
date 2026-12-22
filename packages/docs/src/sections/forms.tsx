import { componentPages } from "../site/component-routes";
import { formComponentPages } from "../pages/component-pages/forms";
import { dateComponentPages } from "../pages/component-pages/dates";
import { choiceOverlayPages } from "../pages/component-pages/combobox-drawer";
import { ToggleComponentPage } from "../pages/component-pages/prerequisites";

export default componentPages({ ...formComponentPages, ...dateComponentPages, ...choiceOverlayPages, toggle: ToggleComponentPage });
