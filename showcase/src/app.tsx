import { Route, Router, useLocation } from "preact-iso";
import { Toaster } from "@preact-shad/ui";
import { Header } from "./site/header";
import { SiteFooter } from "./site/footer";
import { Sidebar } from "./site/sidebar";
import { HomePage } from "./pages/home";
import { ComponentsIndexPage, ComponentPage } from "./pages/components";
import { CliPage, DocsIntroPage, InstallationPage, ViteInstallationPage, NotFoundPage, ThemingPage } from "./pages/docs";

import { ScrollFadePage, ShimmerPage } from "./pages/utility-pages/utility-pages";

import { DarkModePage, RtlPage, TypesPage, ComponentsJsonPage, PackageImportsPage, MonorepoPage, JavaScriptPage, ChangelogPage, SkillsPage } from "./pages/reference-docs";

import { CreatePage, CreatePreviewPage } from "./pages/create";

import { TypesetDocsPage, TypesetPage, TypesetPreviewPage } from "./pages/typeset";

import { AiElementPage, AiElementsPage } from "./pages/ai";

import { DirectoryPage, RegistryDocsPage } from "./pages/registry-docs";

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
              <Route path="/docs" component={DocsIntroPage} />
              <Route path="/docs/installation" component={InstallationPage} />
              <Route path="/docs/installation/vite" component={ViteInstallationPage} />
              <Route path="/docs/theming" component={ThemingPage} />
              <Route path="/docs/cli" component={CliPage} />
              <Route path="/docs/components" component={ComponentsIndexPage} />
              <Route path="/docs/components/base/:slug" component={ComponentPage} />
              <Route path="/docs/components/:slug" component={ComponentPage} />
              <Route path="/docs/utils/scroll-fade" component={ScrollFadePage} />
              <Route path="/docs/utils/shimmer" component={ShimmerPage} />
              <Route path="/docs/types" component={TypesPage} />
              <Route path="/docs/dark-mode" component={DarkModePage} />
              <Route path="/docs/rtl" component={RtlPage} />
              <Route path="/blocks" component={BlocksPage} />
              <Route path="/blocks/sidebar" component={BlocksPage} />
              <Route path="/blocks/login" component={BlocksPage} />
              <Route path="/blocks/signup" component={BlocksPage} />
              <Route path="/create" component={CreatePage} />
              <Route path="/typeset" component={TypesetPage} />
              <Route path="/docs/typeset" component={TypesetDocsPage} />
              <Route path="/docs/ai-elements" component={AiElementsPage} />
              <Route path="/docs/ai-elements/base/:slug" component={AiElementPage} />
              <Route path="/docs/components-json" component={ComponentsJsonPage} />
              <Route path="/docs/package-imports" component={PackageImportsPage} />
              <Route path="/docs/monorepo" component={MonorepoPage} />
              <Route path="/docs/javascript" component={JavaScriptPage} />
              <Route path="/docs/directory" component={DirectoryPage} />
              <Route path="/docs/registry" component={RegistryDocsPage} />
              <Route path="/docs/skills" component={SkillsPage} />
              <Route path="/docs/changelog" component={ChangelogPage} />
              <Route default component={NotFoundPage} />
            </Router>
          </main>
        </div>
        {(path === "/" || path.startsWith("/blocks")) && <SiteFooter />}
        <Toaster />
      </div>
  );
}
