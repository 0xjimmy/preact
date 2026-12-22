import { BlocksGuide, ChartsPage, CreateGuide } from "../pages/recipes";

export default [
  { path: "/blocks/docs", title: "Using blocks", render: () => <BlocksGuide /> },
  { path: "/charts", title: "Charts", render: () => <ChartsPage /> },
  { path: "/create/docs", title: "Using presets", render: () => <CreateGuide /> },
];
