import { hydrate } from "preact";
import { prefetchLinks } from "@0xjimmy/preact/client";
import type { Page } from "./app";
import { sectionFor } from "./site/navigation";

// The server selects the section. Its entry has only the views that share this script.
export function start(pages: readonly Page[], view?: (page: Page) => ReturnType<Page["render"]>) {
  const root = document.getElementById("app");
  if (!root) throw new Error("Missing #app root element");
  const path = location.pathname.replace(/\/$/, "") || "/";
  const page = pages.find((item) => item.path === path) ?? pages.find((item) => item.path === "/404");
  if (!page) throw new Error("Missing page " + path);
  prefetchLinks({ hoverDelay: 80, intent: ({ pathname, search }) => !search && (pathname === "/" || !!sectionFor(pathname)) });

  // Give the prerendered page a paint first. Early input must attach handlers before the event reaches its control.
  const pending = new AbortController();
  const activate = () => {
    if (pending.signal.aborted) return;
    pending.abort();
    const start = performance.now();
    hydrate(view ? view(page) : page.render(), root);
    performance.measure("docs:hydrate", { start });
  };
  for (const event of ["pointerdown", "keydown", "focusin", "click"]) document.addEventListener(event, activate, { capture: true, signal: pending.signal });
  requestAnimationFrame(() => setTimeout(activate, 0));
}
