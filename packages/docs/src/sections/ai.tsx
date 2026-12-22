import { ai } from "../../.generated/navigation.json";
import { AiElementsPage, AiElementPage } from "../pages/ai";

export default [
  { path: "/docs/ai-elements", title: "AI elements", render: () => <AiElementsPage /> },
  ...ai.map(({ slug, title }) => ({ path: "/docs/ai-elements/" + slug, title, render: () => <AiElementPage slug={slug} /> })),
];
