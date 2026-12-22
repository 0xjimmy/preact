import { DOCS } from "../docs/registry";
import { CatalogPage } from "../pages/catalog";

export default [{ path: "/docs/components", title: "Components", render: () => <CatalogPage entries={DOCS} family="components" /> }];
