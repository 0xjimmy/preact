import { createPreviewPaths } from "../../.generated/navigation.json";
import { CreatePage, CreatePreviewPage } from "../pages/create";

export default [
  { path: "/create", title: "Create", render: () => <CreatePage /> },
  ...createPreviewPaths.map((path) => ({ path, title: "Theme preview", render: () => <CreatePreviewPage name={path.slice("/preview/base/".length)} /> })),
];
