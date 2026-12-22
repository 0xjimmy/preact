import { DOCS } from "../docs/registry";
import { CreatePreviewPage } from "../pages/create";

// Direct links to a specific component must include the preview in the prerendered page.
export default DOCS.map(({ slug, preview: Preview }) => ({
  path: "/preview/base/" + slug + "-example",
  title: "Theme preview",
  render: () => (
    <CreatePreviewPage name={slug + "-example"}>
      <Preview />
    </CreatePreviewPage>
  ),
}));
