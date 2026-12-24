import { hydrate } from "preact";
import { prefetchLinks } from "@0xjimmy/preact/client";
import type { Page } from "./app";
import { sectionFor } from "./site/navigation";

// A click on an already focused control can keep :focus-visible until blur.
// Change only that control's ring. Text editing still uses native focus cues.
function pointerFocus(event: PointerEvent) {
  const focused = document.activeElement;
  if (!focused || !(event.target instanceof Node) || !focused.contains(event.target) || !focused.matches(":focus-visible")) return;
  if (focused.matches("textarea, [contenteditable], input:not([type=button],[type=submit],[type=reset],[type=checkbox],[type=radio],[type=range])")) return;
  focused.toggleAttribute("data-pointer-focus", true);
}

function keyboardFocus(event: Event) {
  if (event.target instanceof Element && event.target.hasAttribute("data-pointer-focus")) event.target.removeAttribute("data-pointer-focus");
}

// The server selects the section. Its entry has only the views that share this script.
export function start(pages: readonly Page[], view?: (page: Page) => ReturnType<Page["render"]>) {
  const root = document.getElementById("app");
  if (!root) throw new Error("Missing #app root element");
  const path = location.pathname.replace(/\/$/, "") || "/";
  const page = pages.find((item) => item.path === path) ?? pages.find((item) => item.path === "/404");
  if (!page) throw new Error("Missing page " + path);
  // One capture path per document also covers controls mounted after hydration.
  document.addEventListener("pointerdown", pointerFocus, true);
  document.addEventListener("keydown", keyboardFocus, true);
  document.addEventListener("blur", keyboardFocus, true);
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
