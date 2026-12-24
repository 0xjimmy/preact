import { SparklinePage, StepperPage } from "../pages/component-pages/trends";
import { componentPages } from "../site/component-routes";
import { nativeDisplayPages } from "../pages/component-pages/native-display";
import { compactComponentPages } from "../pages/component-pages/compact";
import { displayComponentPages } from "../pages/component-pages/display";
import { scrollDisplayPages } from "../pages/component-pages/scroll-display";
import { ButtonComponentPage, AlertComponentPage } from "../pages/components";

export default componentPages({
  ...nativeDisplayPages,
  ...compactComponentPages,
  ...displayComponentPages,
  ...scrollDisplayPages,
  sparkline: SparklinePage,
  stepper: StepperPage,
  button: ButtonComponentPage,
  alert: AlertComponentPage,
});
