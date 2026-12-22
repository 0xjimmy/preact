import { Toaster } from "@0xjimmy/preact-ui-components";
import type { ComponentChildren } from "preact";
import { ai, blockIds, components, createPreviewPaths } from "../.generated/navigation.json";
import { framework } from "./site/navigation";
import { SitePath } from "./site/location";
import { Header } from "./site/header";
import { SiteFooter } from "./site/footer";
import { Sidebar } from "./site/sidebar";

type Page = { title: string; load: () => Promise<ComponentChildren> };
export const pages = new Map<string, Page>();
function add(path: string, title: string, load: Page["load"]) {
  if (pages.has(path)) throw new Error("Duplicate page " + path);
  pages.set(path, { title, load });
}

// One list registers Hono paths and selects the matching module for native hydration.
add("/", "UI components for Preact", async () => {
  const { HomePage } = await import("./pages/home");
  return <HomePage />;
});
for (const path of ["/docs", "/docs/installation"])
  add(path, "Installation", async () => {
    const { InstallationPage } = await import("./pages/docs");
    return <InstallationPage />;
  });
add("/docs/theming", "Theming", async () => {
  const { ThemingPage } = await import("./pages/docs");
  return <ThemingPage />;
});
add("/docs/types", "Types", async () => {
  const { TypesPage } = await import("./pages/reference-docs");
  return <TypesPage />;
});
add("/docs/components", "Components", async () => {
  const { ComponentsIndexPage } = await import("./pages/components");
  return <ComponentsIndexPage />;
});
for (const { slug, title } of components)
  add("/docs/components/" + slug, title, async () => {
    const { ComponentPage } = await import("./pages/components");
    return <ComponentPage slug={slug} />;
  });
add("/docs/ai-elements", "AI elements", async () => {
  const { AiElementsPage } = await import("./pages/ai");
  return <AiElementsPage />;
});
for (const { slug, title } of ai)
  add("/docs/ai-elements/" + slug, title, async () => {
    const { AiElementPage } = await import("./pages/ai");
    return <AiElementPage slug={slug} />;
  });
add("/docs/utils/scroll-fade", "Scroll fade", async () => {
  const { ScrollFadePage } = await import("./pages/utility-pages/utility-pages");
  return <ScrollFadePage />;
});
add("/docs/utils/shimmer", "Shimmer", async () => {
  const { ShimmerPage } = await import("./pages/utility-pages/utility-pages");
  return <ShimmerPage />;
});
for (const path of ["/blocks", "/blocks/all", "/blocks/login", "/blocks/signup", "/blocks/sidebar"])
  add(path, "Blocks", async () => {
    const { BlocksPage } = await import("./pages/blocks");
    return <BlocksPage />;
  });
for (const id of blockIds)
  add("/view/new-york-v4/" + id, id, async () => {
    const { StandaloneBlock } = await import("./pages/blocks");
    return <StandaloneBlock id={id} />;
  });
add("/create", "Create", async () => {
  const { CreatePage } = await import("./pages/create");
  return <CreatePage />;
});
for (const path of createPreviewPaths)
  add(path, "Theme preview", async () => {
    const { CreatePreviewPage } = await import("./pages/create");
    return <CreatePreviewPage name={path.slice("/preview/base/".length)} />;
  });
add("/typeset", "Typeset", async () => {
  const { TypesetPage } = await import("./pages/typeset");
  return <TypesetPage />;
});
add("/typeset/docs", "Typeset docs", async () => {
  const { TypesetDocsPage } = await import("./pages/typeset");
  return <TypesetDocsPage />;
});
for (const name of ["docs", "chat", "article", "changelog", "notes"])
  add("/preview/typeset/" + name, "Typeset preview", async () => {
    const { TypesetPreviewPage } = await import("./pages/typeset");
    return <TypesetPreviewPage name={name} />;
  });

for (const [title, path] of framework)
  add(path, title, async () => {
    const { FrameworkPage } = await import("./pages/framework");
    return <FrameworkPage path={path} />;
  });

export async function view(path: string) {
  const entry = pages.get(path);
  const page = entry ? await entry.load() : await import("./pages/docs").then(({ NotFoundPage }) => <NotFoundPage />);
  const standalone = path.startsWith("/preview/") || path.startsWith("/view/");
  return (
    <SitePath path={path}>
      {standalone ? (
        page
      ) : (
        <div class="min-h-dvh bg-background text-foreground">
          <Header />
          <div class="flex w-full">
            {path.startsWith("/docs") && <Sidebar />}
            <main class="min-w-0 flex-1">{page}</main>
          </div>
          {(path === "/" || path.startsWith("/blocks")) && <SiteFooter />}
          <Toaster />
        </div>
      )}
    </SitePath>
  );
}
