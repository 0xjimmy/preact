import { ai } from "../../.generated/navigation.json";
import { AiElementsPage, AiElementPage } from "../pages/ai";

export default [
  { path: "/components/ai-elements", title: "AI elements", render: () => <AiElementsPage /> },
  ...ai.map(({ slug, title }) => ({ path: "/components/ai-elements/" + slug, title, render: () => <AiElementPage slug={slug} /> })),
];
