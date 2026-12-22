import { Toaster } from "@0xjimmy/preact-ui-components";
import type { ComponentChildren } from "preact";
import { hasSidebar } from "./site/navigation";
import { SitePath } from "./site/location";
import { Header } from "./site/header";
import { SiteFooter } from "./site/footer";
import { Sidebar } from "./site/sidebar";

export type Page = { path: string; title: string; render: () => ComponentChildren };

export function view({ path, render }: Page) {
  const standalone = path.startsWith("/preview/") || path.startsWith("/view/");
  return (
    <SitePath path={path}>
      {standalone ? (
        render()
      ) : (
        <div class={path === "/" ? "bg-background text-foreground" : "min-h-dvh bg-background text-foreground"}>
          <Header />
          <div class="flex w-full">
            {hasSidebar(path) && <Sidebar />}
            <main class="min-w-0 flex-1">{render()}</main>
          </div>
          {(path === "/docs" || path.startsWith("/blocks")) && <SiteFooter />}
          <Toaster />
        </div>
      )}
    </SitePath>
  );
}
