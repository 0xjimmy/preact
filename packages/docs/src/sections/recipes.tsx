import { BlocksGuide, CreateGuide } from "../pages/recipes";

export default [
  { path: "/blocks/docs", title: "Using blocks", render: () => <BlocksGuide /> },
  { path: "/create/docs", title: "Using presets", render: () => <CreateGuide /> },
];
