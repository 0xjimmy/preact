import { InstallationPage, NotFoundPage, ThemingPage } from "../pages/docs";
import { TypesPage } from "../pages/reference-docs";
import { ScrollFadePage, ShimmerPage } from "../pages/utility-pages/utility-pages";
import type { Page } from "../app";

export default [
  { path: "/docs", title: "Installation", render: () => <InstallationPage /> },
  { path: "/docs/installation", title: "Installation", render: () => <InstallationPage /> },
  { path: "/docs/theming", title: "Theming", render: () => <ThemingPage /> },
  { path: "/docs/types", title: "Types", render: () => <TypesPage /> },
  { path: "/docs/utils/scroll-fade", title: "Scroll fade", render: () => <ScrollFadePage /> },
  { path: "/docs/utils/shimmer", title: "Shimmer", render: () => <ShimmerPage /> },
  { path: "/404", title: "Page not found", render: () => <NotFoundPage /> },
] satisfies Page[];
