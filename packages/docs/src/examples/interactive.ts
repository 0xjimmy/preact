import { hydrateIslands, prefetchLinks } from "@0xjimmy/preact/client";

const islands = hydrateIslands({ counter: () => import("../../../starter/src/counter"), editor: () => import("./editor") });
prefetchLinks({ target: "main", islands });
document.querySelector("#activate")?.addEventListener("click", async (event) => {
  const root = document.querySelector<HTMLElement>('[data-when="manual"]');
  const button = event.currentTarget;
  if (root && button instanceof HTMLButtonElement && (await islands.activate(root))) button.disabled = true;
});
