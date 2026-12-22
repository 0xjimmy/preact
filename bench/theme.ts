import assert from "node:assert/strict";
import { preview } from "@0xjimmy/preact/build";
import { browser, evaluate, results, settle, viewport } from "./browser";

const server = await preview({ outDir: "packages/docs/dist", port: 0 });
const view = await browser();
const open = (path: string) => view.navigate(new URL(path, server.url).href);
const key = "preact-ui:theme-mode";
const read = () =>
  evaluate(view, () => {
    const root = document.documentElement;
    return { dark: root.classList.contains("dark"), scheme: root.style.colorScheme, background: getComputedStyle(root).backgroundColor, first: root.dataset["firstScheme"] };
  });

try {
  await view.cdp("Network.enable");
  await view.cdp("Network.setCacheDisabled", { cacheDisabled: true });
  await view.cdp("Page.addScriptToEvaluateOnNewDocument", {
    source: `
    if (window === top) {
      const observe = new MutationObserver(() => {
        if (!document.body) return;
        const root = document.documentElement;
        root.dataset.firstScheme = root.style.colorScheme || "unset";
        observe.disconnect();
      });
      observe.observe(document, { childList: true, subtree: true });
    }
  `,
  });
  await open("/examples/about");
  // A reader can activate a server-rendered button before the scheduled hydration runs.
  await viewport(view, 1024, "light");
  const { identifier } = await view.cdp<{ identifier: string }>("Page.addScriptToEvaluateOnNewDocument", {
    source: `document.addEventListener("DOMContentLoaded", () => {
      const toggle = document.querySelector('[aria-label="Toggle light or dark theme"]');
      toggle.click();
      document.documentElement.dataset.afterEarlyClick = document.documentElement.style.colorScheme;
    }, { once: true })`,
  });
  await open("/components/tabs");
  await view.cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier });
  await settle(view);
  assert.equal((await read()).first, "light");
  assert.equal(await evaluate(view, () => document.documentElement.dataset["afterEarlyClick"]), "dark");
  assert.equal((await read()).scheme, "dark");
  const records = [];
  for (const [system, stored, expected] of [
    ["light", "dark", "dark"],
    ["dark", "light", "light"],
    ["dark", null, "dark"],
    ["light", null, "light"],
    ["dark", "invalid", "dark"],
  ] as const) {
    await viewport(view, 1024, system);
    await evaluate(view, (key, mode) => (mode === null ? localStorage.removeItem(key) : localStorage.setItem(key, mode)), key, stored);
    // Hold back both styles and modules. The HTML alone must select the correct canvas.
    await view.cdp("Network.setBlockedURLs", { urls: ["*/assets/*.js", "*/assets/*.css"] });
    await open("/framework/getting-started");
    await settle(view);
    const early = await read();
    assert.equal(early.first, expected, JSON.stringify({ system, stored, early }));
    assert.equal(early.scheme, expected);
    assert.equal(early.dark, expected === "dark");
    assert.equal(early.background, expected === "dark" ? "rgb(10, 10, 10)" : "rgb(255, 255, 255)");
    await view.cdp("Network.setBlockedURLs", { urls: [] });
    await open("/components/theming");
    await settle(view);
    const loaded = await read();
    assert.equal(loaded.first, expected);
    assert.equal(loaded.scheme, expected);
    assert.equal(loaded.dark, expected === "dark");
    const selected = await evaluate(view, () => document.querySelector('[aria-label="Color mode"] [aria-pressed=true]')?.textContent);
    assert.equal(selected, stored === "dark" || stored === "light" ? stored : "system");
    records.push({ system, stored, early, loaded });
  }
  await viewport(view, 390, "light");
  await settle(view);
  assert.equal((await read()).scheme, "light");
  const changes = await evaluate(view, async () => {
    const header = document.querySelector('[data-slot="site-header"]');
    const button = document.querySelector<HTMLButtonElement>('[aria-label="Toggle light or dark theme"]')!;
    const mutations: string[] = [];
    const observer = new MutationObserver((batch) => {
      for (const record of batch) mutations.push(record.attributeName || record.type);
    });
    observer.observe(document.documentElement, { attributes: true });
    button.focus();
    button.click();
    await new Promise(requestAnimationFrame);
    observer.disconnect();
    return { mutations, focus: button === document.activeElement, header: header === document.querySelector('[data-slot="site-header"]') };
  });
  assert.deepEqual(changes, { mutations: ["class", "style"], focus: true, header: true });
  assert.equal((await read()).scheme, "dark");
  assert.equal(await evaluate(view, (key) => localStorage.getItem(key), key), "dark");
  await open("/components/tabs");
  await settle(view);
  assert.equal((await read()).first, "dark");
  const previous = await evaluate(view, () => performance.timeOrigin);
  await view.cdp("Page.reload", { ignoreCache: true });
  const deadline = performance.now() + 5000;
  while (!(await evaluate(view, (time) => document.readyState === "complete" && performance.timeOrigin !== time, previous))) {
    if (performance.now() > deadline) throw new Error("Reload did not complete");
    await Bun.sleep(20);
  }
  assert.equal((await read()).first, "dark");
  await open("/framework/getting-started");
  await settle(view);
  await evaluate(view, (key) => document.querySelector("iframe")!.contentWindow!.localStorage.setItem(key, "light"), key);
  await settle(view);
  assert.equal((await read()).scheme, "light");
  await evaluate(view, (key) => localStorage.removeItem(key), key);
  await viewport(view, 390, "dark");
  await view.cdp("Page.addScriptToEvaluateOnNewDocument", { source: 'Object.defineProperty(window, "localStorage", {get(){throw new DOMException("Storage disabled");}})' });
  await open("/framework/build");
  await settle(view);
  assert.equal((await read()).first, "dark");
  await evaluate(view, () => document.querySelector<HTMLButtonElement>('[aria-label="Toggle light or dark theme"]')!.click());
  await settle(view);
  assert.equal((await read()).scheme, "light");
  await Bun.write(results + "/framework/theme.json", JSON.stringify({ records, changes }, null, 2));
  console.log("Initial canvas, stored and system themes, toggle, navigation, reload, cross-window updates and disabled storage passed");
} finally {
  view.close();
  await server.stop(true);
}
