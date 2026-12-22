import { genericDocs } from "../../pages/component-pages/generic";
import { scrollDisplayDocs } from "../../pages/component-pages/scroll-display";
import { compactComponentDocs } from "../../pages/component-pages/compact";
import { nativeDisplayDocs } from "../../pages/component-pages/native-display";

export default [...genericDocs, ...nativeDisplayDocs, ...compactComponentDocs, ...scrollDisplayDocs];
