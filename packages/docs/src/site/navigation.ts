import { families } from "../pages/charts/contract";

export type Link = readonly [label: string, href: string];

export const navigation = [
  ["Framework", "/framework"],
  ["Components", "/components"],
  ["Blocks", "/blocks"],
  ["Charts", "/charts"],
  ["Typeset", "/typeset"],
  ["Create", "/create"],
] as const;

export const mainLinks = [["Docs", "/docs"], ...navigation] as const;

export const framework = [
  ["Getting started", "/framework"],
  ["Routing and data", "/framework/routing"],
  ["Rendering", "/framework/rendering"],
  ["Islands and navigation", "/framework/islands"],
  ["Caching and ISR", "/framework/cache"],
  ["Build settings", "/framework/build"],
  ["Deployment", "/framework/deployment"],
  ["API reference", "/framework/api"],
] as const;

export const sections = {
  "/docs": [
    ["Overview", "/docs"],
    ["Project setup", "/docs/setup"],
    ["Project structure", "/docs/structure"],
    ["Agents", "/docs/agents"],
  ],
  "/framework": [...framework, ["Examples", "/framework/examples"]],
  "/components": [
    ["Overview", "/components"],
    ["Installation", "/components/installation"],
    ["Theming", "/components/theming"],
    ["TypeScript", "/components/types"],
    ["Component gallery", "/components/gallery"],
    ["AI Elements", "/components/ai-elements"],
    ["Scroll fade", "/components/utils/scroll-fade"],
    ["Shimmer", "/components/utils/shimmer"],
  ],
  "/blocks": [
    ["Featured blocks", "/blocks"],
    ["Using blocks", "/blocks/docs"],
    ["All blocks", "/blocks/all"],
    ["Sidebars", "/blocks/sidebar"],
    ["Login", "/blocks/login"],
    ["Signup", "/blocks/signup"],
  ],
  "/charts": [["Chart examples", "/charts"], ...families.map(([id, label]) => [label, "/charts/" + id] as const)],
  "/typeset": [
    ["Typeset editor", "/typeset"],
    ["Typeset guide", "/typeset/docs"],
  ],
  "/create": [
    ["Create a theme", "/create"],
    ["Using presets", "/create/docs"],
  ],
} as const satisfies Record<(typeof mainLinks)[number][1], readonly Link[]>;

export function sectionFor(path: string) {
  return mainLinks.find(([, root]) => path === root || path.startsWith(root + "/"))?.[1];
}

export function hasSidebar(path: string) {
  const section = sectionFor(path);
  return section === "/docs" || section === "/components" || section === "/framework" || path.endsWith("/docs");
}
