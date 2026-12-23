import { Agents, Setup, Structure } from "../pages/project";
import { InstallationPage, NotFoundPage, ThemingPage } from "../pages/docs";
import { TypesPage } from "../pages/reference-docs";
import { ScrollFadePage, ShimmerPage } from "../pages/utility-pages/utility-pages";
import type { Page } from "../app";

export default [
  { path: "/docs/setup", title: "Project setup", render: () => <Setup /> },
  { path: "/docs/structure", title: "Project structure", render: () => <Structure /> },
  { path: "/docs/agents", title: "AI agents", render: () => <Agents /> },
  { path: "/components/installation", title: "Installation", render: () => <InstallationPage /> },
  { path: "/components/theming", title: "Theming", render: () => <ThemingPage /> },
  { path: "/components/types", title: "TypeScript", render: () => <TypesPage /> },
  { path: "/components/utils/scroll-fade", title: "Scroll fade", render: () => <ScrollFadePage /> },
  { path: "/components/utils/shimmer", title: "Shimmer", render: () => <ShimmerPage /> },
  { path: "/404", title: "Page not found", render: () => <NotFoundPage /> },
] satisfies Page[];
