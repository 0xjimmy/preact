import { ComponentPreview } from "../docs/component-preview";
import { CreatePage, CreatePreviewPage } from "../pages/create";

export default [
  { path: "/create", title: "Create", render: () => <CreatePage preview={(slug) => <ComponentPreview slug={slug} />} /> },
  ...["preview", "preview-02"].map((name) => ({ path: "/preview/base/" + name, title: "Theme preview", render: () => <CreatePreviewPage name={name} /> })),
];
