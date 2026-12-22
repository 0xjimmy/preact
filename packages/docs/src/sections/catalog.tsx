import { DOCS } from "../docs/registry";
import { CatalogPage } from "../pages/catalog";

export default [{ path: "/components/gallery", title: "Component gallery", render: () => <CatalogPage entries={DOCS} family="components" /> }];
