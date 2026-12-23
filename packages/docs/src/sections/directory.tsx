import { ExampleIndex } from "../pages/framework/examples";
import { ComponentsIndex, Directory } from "../pages/directory";

export default [
  { path: "/framework/examples", title: "Framework examples", render: () => <ExampleIndex /> },
  { path: "/docs", title: "Documentation", render: () => <Directory /> },
  { path: "/components", title: "Components", render: () => <ComponentsIndex /> },
];
