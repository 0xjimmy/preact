import { Route, Router, useLocation } from "preact-iso";
import { Toaster } from "@0xjimmy/preact-ui-components";
import { Header } from "./site/header";
import { SiteFooter } from "./site/footer";
import { Sidebar } from "./site/sidebar";
import { HomePage } from "./pages/home";
import { ComponentsIndexPage, ComponentPage } from "./pages/components";
import { InstallationPage, NotFoundPage, ThemingPage } from "./pages/docs";

import { ScrollFadePage, ShimmerPage } from "./pages/utility-pages/utility-pages";

import { TypesPage } from "./pages/reference-docs";

import { CreatePage, CreatePreviewPage } from "./pages/create";

import { TypesetDocsPage, TypesetPage, TypesetPreviewPage } from "./pages/typeset";

import { AiElementPage, AiElementsPage } from "./pages/ai";

import { BlocksPage, StandaloneBlock } from "./pages/blocks";

export function App() {
  const { path } = useLocation();
  if (path.startsWith("/view/new-york-v4/")) {
    return <StandaloneBlock key={path} id={path.slice("/view/new-york-v4/".length)} />;
  }
  if (path.startsWith("/preview/base/")) {
    return <CreatePreviewPage key={path} name={path.slice("/preview/base/".length)} />;
  }
  if (path.startsWith("/preview/typeset/")) {
    return <TypesetPreviewPage name={path.slice("/preview/typeset/".length)} />;

  }
  return (
      <div class="min-h-dvh bg-background text-foreground">
        <Header />
        <div class="flex w-full">
          {path.startsWith("/docs") && <Sidebar />}
          <main class="min-w-0 flex-1">
            <Router>
              <Route path="/" component={HomePage} />
              <Route path="/docs" component={InstallationPage} />
              <Route path="/docs/installation" component={InstallationPage} />
              <Route path="/docs/theming" component={ThemingPage} />
              <Route path="/docs/components" component={ComponentsIndexPage} />
              <Route path="/docs/components/:slug" component={ComponentPage} />
              <Route path="/docs/utils/scroll-fade" component={ScrollFadePage} />
              <Route path="/docs/utils/shimmer" component={ShimmerPage} />
              <Route path="/docs/types" component={TypesPage} />
              <Route path="/blocks" component={BlocksPage} />
              <Route path="/blocks/all" component={BlocksPage} />
              <Route path="/blocks/sidebar" component={BlocksPage} />
              <Route path="/blocks/login" component={BlocksPage} />
              <Route path="/blocks/signup" component={BlocksPage} />
              <Route path="/create" component={CreatePage} />
              <Route path="/typeset" component={TypesetPage} />
              <Route path="/typeset/docs" component={TypesetDocsPage} />
              <Route path="/docs/ai-elements" component={AiElementsPage} />
              <Route path="/docs/ai-elements/:slug" component={AiElementPage} />
              <Route default component={NotFoundPage} />
            </Router>
          </main>
        </div>
        {(path === "/" || path.startsWith("/blocks")) && <SiteFooter />}
        <Toaster />
      </div>
  );
}
