import assert from "node:assert/strict";
import { evaluate, results, settle, viewport } from "./browser";

const roots = ["/framework", "/components", "/blocks", "/charts", "/typeset", "/create"];
const pages = [
  "/",
  "/docs",
  "/docs/setup",
  "/docs/structure",
  "/docs/agents",
  ...roots,
  "/framework/examples",
  "/components/gallery",
  "/components/ai-elements/file-tree",
  "/components/tabs",
  "/framework/api",
  "/framework/deployment",
  "/components/installation",
  "/blocks/docs",
  "/typeset/docs",
  "/create/docs",
];

export async function checkSections(view: Bun.WebView, base: URL, staticOnly: boolean) {
  async function open(path: string) {
    await view.navigate(new URL(path, base).href);
    await evaluate(view, async () => {
      await document.fonts.ready;
    });
    await settle(view);
  }

  async function capture(name: string) {
    const { data } = await view.cdp<{ data: string }>("Page.captureScreenshot", { format: "png" });
    await Bun.write(results + "/framework/" + name + ".png", Buffer.from(data, "base64"));
  }

  const layouts = [];
  for (const width of [390, 960, 1024, 1920, 2560]) {
    for (const theme of ["light", "dark"]) {
      await viewport(view, width, theme);
      for (const path of width === 390 || width === 1024 ? pages : ["/"]) {
        await open(path);
        const result = await evaluate(view, () => {
          const header = document.querySelector<HTMLElement>('[data-slot="site-header"]')!;
          const nav = header.querySelector<HTMLElement>('nav[aria-label="Main"]')!;
          const sidebar = document.querySelector<HTMLElement>('[data-slot="site-docs-sidebar"]');
          const current = sidebar?.querySelector('a[aria-current="page"]')?.getBoundingClientRect();
          const bounds = sidebar?.getBoundingClientRect();
          return {
            visible: !bounds || !bounds.width || (!!current && current.top >= bounds.top && current.bottom <= bounds.bottom),
            width: document.documentElement.scrollWidth,
            header: header.scrollWidth,
            theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
            current: nav.querySelector("a[aria-current]")?.getAttribute("href") ?? "",
            sidebar: sidebar?.querySelector("a[aria-current]")?.getAttribute("href") ?? "",
            hydrated: performance.getEntriesByName("docs:hydrate").length,
            nav: nav.getBoundingClientRect().width > 0,
            links: Array.from(nav.querySelectorAll("a"), (a) => a.pathname),
          };
        });
        const name = (path.slice(1).replaceAll("/", "-") || "home") + "-" + width + "-" + theme;
        await capture(name);
        if (path === "/") {
          await evaluate(view, () => document.querySelector('[data-slot="landing-preview"]')!.scrollIntoView({ block: "center", behavior: "instant" }));
          await settle(view);
          const center = await evaluate(view, () => {
            const card = document.querySelector<HTMLElement>('[data-slot="landing-center"]')!;
            const { left, width } = card.getBoundingClientRect();
            const header = document.querySelector('[data-slot="site-header"]')!.getBoundingClientRect();
            const feed = document.querySelector<HTMLElement>('[data-slot="landing-preview"]')!;
            const grid = card.parentElement!;
            const first = [...grid.children].find((item) => item.getBoundingClientRect().width)!;
            return {
              offset: Math.abs(left + width / 2 - innerWidth / 2),
              edge: first.getBoundingClientRect().left,
              width: feed.offsetWidth,
              background: getComputedStyle(feed).backgroundImage,
              sides: getComputedStyle(grid).maskImage,
              bottom: getComputedStyle(feed).maskImage,
              headerTop: header.top,
            };
          });
          assert.ok(center.offset < 1, name);
          assert.ok(center.edge <= 1, name + " must fill the screen");
          assert.equal(center.width, width, name);
          assert.equal(center.background, "none", name);
          assert.equal(center.headerTop, 0, name);
          assert.match(center.sides, /linear-gradient/, name);
          assert.match(center.bottom, /linear-gradient/, name);
          await capture("landing-" + width + "-" + theme);
        }
        layouts.push({ path, width, theme, pageWidth: result.width, headerWidth: result.header });
        assert.equal(result.theme, theme, name);
        assert.equal(result.nav, width >= 1024, name);
        assert.deepEqual(result.links, ["/docs", ...roots], name);
        const section = path === "/" ? "" : "/" + path.split("/")[1];
        assert.equal(result.current, section, name);
        if (result.sidebar || ["/framework", "/components", "/docs"].includes(section)) assert.equal(result.sidebar, path, name);
        assert.equal(result.visible, true, name + " selected sidebar item is off screen");
        assert.equal(result.hydrated, 1, name);
        assert.ok(result.width <= width + 1 && result.header <= width + 1, name + " overflow " + JSON.stringify(result));
        await evaluate(view, () => {
          document.documentElement.dir = "rtl";
        });
        await settle(view);
        assert.ok(await evaluate(view, () => document.documentElement.scrollWidth <= innerWidth + 1), "RTL overflow " + name);
      }
    }
  }
  await Bun.write(results + "/framework/sections.json", JSON.stringify(layouts, null, 2));
  await viewport(view);
  await open("/framework/examples");
  const links = await evaluate(view, () => Array.from(document.querySelectorAll<HTMLAnchorElement>('main a[href^="/examples"]'), (link) => link.pathname));
  assert.equal(links.includes("/examples/live"), !staticOnly);
  assert.equal(links.includes("/examples/cached/one"), !staticOnly);
  assert.ok(links.includes("/examples/about"));
  assert.equal(await evaluate(view, () => document.querySelectorAll("iframe").length), 0);
  for (const [path, expected] of [
    ["/framework/api", ["## Route handlers", "import { Hono }", "`page(options?, view)`"]],
    ["/components/types", ["## Reactive values", "| Export | Use |", "| ThemeScript |"]],
  ] as const) {
    await open(path);
    await evaluate(view, () => document.querySelector<HTMLElement>('main [aria-label="Copy page options"]')!.click());
    await settle(view);
    await evaluate(view, () => document.querySelector<HTMLButtonElement>('main [role="menuitem"]')!.click());
    await settle(view);
    const text = await evaluate(view, () => document.querySelector<HTMLElement>("dialog[open] pre")!.innerText);
    for (const fragment of expected) assert.ok(text.includes(fragment), path + " Markdown missing " + fragment);
    assert.ok(!text.includes("View as Markdown") && !text.includes("Read or copy"), path + " Markdown includes controls");
    await view.press("Escape");
    await settle(view);
  }
  await open("/charts");
  await evaluate(view, () => document.querySelector<HTMLButtonElement>('main [role="tab"]')!.focus());
  await view.press("End");
  await view.press("Enter");
  await settle(view);
  const chart = await evaluate(view, () => {
    const selected = document.querySelector<HTMLButtonElement>('main [role="tab"][aria-selected="true"]')!;
    const panel = document.getElementById(selected.getAttribute("aria-controls")!)!;
    return { tab: selected.textContent, focused: document.activeElement === selected, bars: panel.querySelectorAll("svg[role=img] rect").length, visible: !panel.hidden };
  });
  assert.deepEqual(chart, { tab: "Bar", focused: true, bars: 5, visible: true });
  await viewport(view, 390);
  await view.cdp("Emulation.setScriptExecutionDisabled", { value: true });
  try {
    await view.navigate(new URL("/framework/rendering", base).href);
    const { root } = await view.cdp<{ root: { nodeId: number } }>("DOM.getDocument");
    const { nodeId } = await view.cdp<{ nodeId: number }>("DOM.querySelector", { nodeId: root.nodeId, selector: 'nav[aria-label="Main"] a[href="/components"]' });
    const { model } = await view.cdp<{ model: { width: number; height: number } }>("DOM.getBoxModel", { nodeId });
    assert.ok(model.width > 0 && model.height > 0, "Mobile navigation requires a working link when scripts are off");
  } finally {
    await view.cdp("Emulation.setScriptExecutionDisabled", { value: false });
  }
  await open("/framework/api");
  await evaluate(view, () => document.querySelector<HTMLButtonElement>('[aria-label="Open navigation menu"]')!.click());
  await settle(view);
  const menu = await evaluate(view, () => Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-slot="sheet"][open] a'), (a) => a.pathname));
  for (const path of [...roots, "/docs", "/framework/routing", "/framework/api", "/framework/examples"]) assert.equal(menu.filter((item) => item === path).length, 1, path);
  assert.ok(!menu.includes("/components/tabs"));
  await view.press("Escape");
  await settle(view);
  for (const [path, section] of [
    ["/docs/setup", "/docs"],
    ["/components/ai-elements/file-tree", "/components"],
  ] as const) {
    await open(path);
    await evaluate(view, () => document.querySelector<HTMLButtonElement>('[aria-label="Open navigation menu"]')!.click());
    await settle(view);
    const selected = await evaluate(view, () => {
      const nav = document.querySelector<HTMLElement>('[data-slot="sheet"][open] nav')!;
      return {
        section: nav.querySelector('a[aria-current="location"]')?.getAttribute("href"),
        path: nav.querySelector('a[aria-current="page"]')?.getAttribute("href"),
        local: Array.from(nav.querySelectorAll<HTMLAnchorElement>("section:not(:first-child) a"), (a) => a.pathname),
      };
    });
    assert.equal(selected.path, path);
    assert.equal(selected.section, section);
    assert.ok(selected.local.every((href) => href.startsWith(section + "/")) && selected.local.includes(path));
    if (section === "/components") assert.ok(selected.local.includes("/components/tabs"));
    await view.press("Escape");
    await settle(view);
  }
  console.log("Section routes, local navigation, chart keyboard controls, mobile menu, RTL, light and dark layouts passed");
}
