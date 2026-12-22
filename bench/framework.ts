import assert from "node:assert/strict";
import { preview } from "@0xjimmy/preact/build";
import { browser, evaluate, results, settle, unnamedControls, viewport } from "./browser";
import { framework } from "../packages/docs/src/site/navigation";

const output = results + "/framework";
const server = await preview({ outDir: "packages/docs/dist", port: 0 });
const view = await browser();
const url = (path: string) => new URL(path, server.url).href;
const open = (path: string) => view.navigate(url(path));

async function until(label: string, check: () => boolean) {
  const end = performance.now() + 4500;
  while (!(await evaluate(view, check))) {
    if (performance.now() > end) throw new Error(label + " at " + view.url);
    await settle(view);
  }
}

async function capture(name: string) {
  await settle(view);
  const { data } = await view.cdp<{ data: string }>("Page.captureScreenshot", { format: "png" });
  await Bun.write(output + "/" + name + ".png", Buffer.from(data, "base64"));
}

async function noScript() {
  await view.cdp("Emulation.setScriptExecutionDisabled", { value: true });
  async function documentNode() {
    const { root } = await view.cdp<{ root: { nodeId: number } }>("DOM.getDocument");
    return root.nodeId;
  }
  async function html() {
    const { outerHTML } = await view.cdp<{ outerHTML: string }>("DOM.getOuterHTML", { nodeId: await documentNode() });
    return outerHTML;
  }
  try {
    await open("/examples/about");
    assert.doesNotMatch(await html(), /<script/i);
    await open("/examples/article");
    const summary = await view.cdp<{ nodeId: number }>("DOM.querySelector", { nodeId: await documentNode(), selector: "summary" });
    await view.cdp("DOM.focus", summary);
    await view.press("Enter");
    assert.match(await html(), /<details open/);
    await open("/examples/stream");
    const ordered = await html();
    assert.match(ordered, /Ordered stream[\s\S]*Second section[\s\S]*Last section/);
    assert.doesNotMatch(ordered, /<script/i);
    await open("/examples/progressive");
    assert.match(await html(), /Details are unavailable/);
    await open("/examples");
    const { nodeId } = await view.cdp<{ nodeId: number }>("DOM.querySelector", { nodeId: await documentNode(), selector: 'input[name="name"]' });
    await view.cdp("DOM.focus", { nodeId });
    await view.cdp("Input.insertText", { text: "Ada" });
    await view.press("Enter");
    const end = performance.now() + 3000;
    while (!view.url?.includes("/live?name=Ada") && performance.now() < end) await Bun.sleep(25);
    assert.match(await html(), /Hello, Ada/);
    console.log("Script-free page, streaming order, fallback and native form passed");
  } finally {
    await view.cdp("Emulation.setScriptExecutionDisabled", { value: false });
  }
}

interface Coverage {
  result: { url: string; functions: { functionName: string; ranges: { startOffset: number; endOffset: number; count: number }[] }[] }[];
}

async function counters() {
  await viewport(view);
  await view.cdp("Profiler.enable");
  await view.cdp("Profiler.startPreciseCoverage", { callCount: true, detailed: true });
  await open("/examples/islands");
  await until("initial activations", () =>
    ["load", "idle", "visible", "media"].every((mode) => document.querySelector('[data-when="' + mode + '"]')?.hasAttribute("data-active") === true),
  );
  assert.equal(await evaluate(view, () => document.querySelector("#client")?.textContent), "2");
  assert.equal(
    await evaluate(view, () => {
      const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
      return new Set(ids).size === ids.length;
    }),
    true,
  );
  const first = await evaluate(view, async () => {
    const button = document.querySelector<HTMLButtonElement>('[data-when="interaction"] button')!;
    const article = document.getElementById("article");
    const sibling = document.getElementById("count-visible");
    const original = button.nextElementSibling;
    button.focus();
    button.click();
    for (let i = 0; i < 60 && original?.textContent !== "1"; i++) await new Promise(requestAnimationFrame);
    return {
      count: original?.textContent,
      focus: document.activeElement === button,
      article: article === document.getElementById("article"),
      sibling: sibling === document.getElementById("count-visible") && sibling?.textContent === "10",
    };
  });
  assert.deepEqual(first, { count: "1", focus: true, article: true, sibling: true });
  const before = await view.cdp<Coverage>("Profiler.takePreciseCoverage");
  const candidate = await Promise.all(
    before.result
      .filter((file) => file.url.startsWith(url("/assets/")))
      .map(async (file) => {
        const source = await Bun.file("packages/docs/dist/public" + new URL(file.url).pathname).text();
        const fn = file.functions.find((fn) => {
          const range = fn.ranges[0]!;
          const code = source.slice(range.startOffset, range.endOffset);
          return fn.functionName && code.includes("Add one") && code.includes("aria-controls");
        });
        return fn && { url: file.url, name: fn.functionName };
      }),
  );
  const counter = candidate.find(Boolean);
  assert.ok(counter, "Counter function was absent from the production coverage report");
  const update = await evaluate(view, async () => {
    const output = document.getElementById("count-interaction")!;
    const changed: string[] = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) changed.push((record.target.parentElement?.id || record.target.nodeName) + ":" + record.type);
    });
    observer.observe(document.querySelector("main")!, { childList: true, characterData: true, subtree: true, attributes: true });
    document.querySelector<HTMLButtonElement>('[data-when="interaction"] button')!.click();
    await new Promise(requestAnimationFrame);
    observer.disconnect();
    return { count: output.textContent, changed };
  });
  const after = await view.cdp<Coverage>("Profiler.takePreciseCoverage");
  const renders = after.result.find((file) => file.url === counter.url)?.functions.find((fn) => fn.functionName === counter.name)?.ranges[0]?.count ?? 0;
  await view.cdp("Profiler.stopPreciseCoverage");
  await view.cdp("Profiler.disable");
  assert.equal(update.count, "2");
  assert.equal(renders, 0);
  assert.deepEqual(update.changed, ["count-interaction:characterData"]);
  await evaluate(view, () => {
    document.querySelector('[data-when="hover"]')!.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
    document.querySelector<HTMLButtonElement>('[data-when="focus"] button')!.focus();
    const draft = document.querySelector<HTMLInputElement>("#draft")!;
    draft.value = "Keep this draft";
    draft.focus();
    document.getElementById("activate")!.click();
  });
  await until("manual editor", () => document.querySelector("#echo")?.textContent === "Keep this draft");
  assert.equal(await evaluate(view, () => document.activeElement?.id), "draft");
  assert.equal(await evaluate(view, () => document.querySelectorAll('[data-active="true"]').length), 9);
  assert.equal(await evaluate(view, () => document.querySelector<HTMLButtonElement>("#activate")?.disabled), true);
  await view.press("Tab");
  assert.notEqual(await evaluate(view, () => document.activeElement?.id), "activate");
  const report = { renders, ...update, first, sourceBytes: Bun.file("packages/starter/src/counter.tsx").size };
  await Bun.write(output + "/islands.json", JSON.stringify(report, null, 2));
  console.log("Island activation and DOM identity", report);
}

async function navigation() {
  await open("/examples/articles/one");
  await until("article ready", () => !!document.querySelector("[data-active]"));
  await evaluate(view, () => {
    const link = document.createElement("a");
    link.dataset["prefetch"] = "tap";
    link.download = "example";
    link.href = "/examples/about?download";
    document.body.append(link);
    const tap = () => link.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch" }));
    tap();
    link.removeAttribute("download");
    link.href = "/examples/about?tap";
    tap();
    link.remove();
  });
  await until("touch prefetch", () => performance.getEntriesByType("resource").some((item) => item.name.endsWith("/examples/about?tap")));
  assert.equal(await evaluate(view, () => performance.getEntriesByType("resource").some((item) => item.name.endsWith("/examples/about?download"))), false);
  await evaluate(view, () => {
    const note = document.querySelector<HTMLInputElement>('[name="note"]')!;
    note.value = "My note";
    const link = document.querySelector<HTMLAnchorElement>("[data-navigate]")!;
    link.focus();
    link.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
    link.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  });
  await until("prefetch", () => performance.getEntriesByType("resource").some((item) => item.name.endsWith("/examples/articles/two")));
  assert.equal(await evaluate(view, () => performance.getEntriesByType("resource").filter((item) => item.name.endsWith("/examples/articles/two")).length), 1);
  await view.press("Enter");
  await until("forward navigation", () => document.title === "Article two" && document.activeElement?.tagName === "MAIN");
  assert.equal(await evaluate(view, () => document.querySelector<HTMLInputElement>("[name=note]")?.value), "My note");
  await evaluate(view, () => history.back());
  await until("history", () => document.title === "Article one" && document.querySelector("#article-count")?.textContent === "0");
  assert.equal(await evaluate(view, () => document.querySelector<HTMLInputElement>("[name=note]")?.value), "My note");
  console.log("Keyboard navigation, prefetch, persistent header and history passed");
}

async function searchAndFragments() {
  for (const path of ["/examples/search", "/examples/client"]) {
    await open(path);
    await until("search mounted", () => !!document.querySelector("input[name=q]"));
    await evaluate(view, () => {
      const input = document.querySelector<HTMLInputElement>("input[name=q]")!;
      input.value = "server";
      input.form!.requestSubmit();
    });
    await until("typed results", () => document.querySelector('[role="status"]')?.textContent === "Server rendering, Server fragments");
    assert.equal(view.url, url(path));
    await evaluate(view, () => {
      const input = document.querySelector<HTMLInputElement>("input[name=q]")!;
      input.value = "zzzz";
      input.form!.requestSubmit();
    });
    await until("no matches", () => document.querySelector('[role="status"]')?.textContent === "No matches");
  }
  await open("/examples/deferred");
  await until("deferred HTML", () => !!document.querySelector('[data-deferred][data-loaded="true"]'));
  assert.equal(await evaluate(view, () => document.querySelectorAll('[data-loaded="true"]').length), 1);
  assert.equal(await evaluate(view, () => document.querySelector('[data-deferred$="/private"]')?.textContent), "Sign in to view private content.");
  await open("/examples/progressive");
  await until("progressive details", () => !!document.querySelector('[data-slot="details"][data-loaded]'));
  await until("progressive summary", () => !!document.querySelector('[data-slot="summary"][data-loaded]'));
  assert.equal(await evaluate(view, () => document.querySelectorAll("template").length), 0);
  await open("/examples/progressive?fail=1");
  await until("failure keeps fallback", () => !!document.querySelector('[data-slot="summary"][data-loaded]'));
  assert.equal(await evaluate(view, () => document.querySelector('[data-slot="details"]')?.textContent), "Details are unavailable.");
  console.log("Typed search, client rendering, streamed and protected fragments passed");
}

async function guides() {
  for (const [, path] of framework) {
    await open(path);
    await settle(view);
    assert.equal(await evaluate(view, () => !!document.querySelector("main article h1")), true, path);
    const issues = await unnamedControls(view);
    assert.deepEqual(issues, [], path);
  }
  for (const width of [390, 1024]) {
    for (const theme of ["light", "dark"]) {
      await viewport(view, width, theme);
      await open("/docs/framework/rendering");
      await evaluate(view, async () => {
        await document.fonts.ready;
      });
      await until("theme " + theme, theme === "dark" ? () => document.documentElement.classList.contains("dark") : () => !document.documentElement.classList.contains("dark"));
      await settle(view);
      const defect = await evaluate(view, () => {
        const root = document.documentElement;
        const frame = document.querySelector("iframe")!;
        return root.scrollWidth > root.clientWidth + 1 || frame.getBoundingClientRect().width < 250;
      });
      assert.equal(defect, false, width + " " + theme);
      await capture("rendering-" + width + "-" + theme);
      await evaluate(view, () => {
        document.documentElement.dir = "rtl";
      });
      await settle(view);
      assert.equal(await evaluate(view, () => document.documentElement.scrollWidth <= innerWidth + 1), true, "RTL overflow");
      await evaluate(view, () => {
        document.documentElement.dir = "ltr";
      });
    }
  }
  console.log("Docs guides, accessible names and narrow layouts passed");
}

async function choose(label: string, endpoint = "/examples") {
  const selected = await evaluate(
    view,
    (name, path) => {
      const card = document.querySelector('[data-endpoint="' + path + '"]')!;
      const tab = [...card.querySelectorAll<HTMLButtonElement>('[role="tab"]')].find((el) => el.textContent === name)!;
      tab.focus();
      tab.click();
      return tab.getAttribute("aria-controls");
    },
    label,
    endpoint,
  );
  await settle(view);
  assert.ok(selected);
  assert.equal(await evaluate(view, (id) => !document.getElementById(id)?.hidden, selected), true, label);
}

async function dragDivider() {
  const { x, y, vertical, before } = await evaluate(view, () => {
    const handle = document.querySelector<HTMLElement>('[data-slot="resizable-handle"]')!;
    handle.scrollIntoView({ block: "center", behavior: "instant" });
    const rect = handle.getBoundingClientRect();
    const vertical = handle.getAttribute("aria-orientation") === "vertical";
    const frame = document.querySelector("iframe")!;
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, vertical, before: vertical ? frame.offsetWidth : frame.offsetHeight };
  });
  const target = { x: x + (vertical ? 22 : 0), y: y + (vertical ? 0 : 22) };
  await view.cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  await view.cdp("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", buttons: 1, clickCount: 1 });
  await view.cdp("Input.dispatchMouseEvent", { type: "mouseMoved", ...target, button: "left", buttons: 1 });
  await view.cdp("Input.dispatchMouseEvent", { type: "mouseReleased", ...target, button: "left", clickCount: 1 });
  await settle(view);
  const after = await evaluate(view, (vertical) => document.querySelector("iframe")![vertical ? "offsetWidth" : "offsetHeight"], vertical);
  assert.ok(Math.abs(after - before - 22) < 2, "drag the divider by 22px, got " + (after - before));
}

async function card() {
  await viewport(view, 1024, "dark");
  await open("/docs/framework");
  await until("starter ready", () => !!document.querySelector("iframe")?.contentDocument?.querySelector("#total"));
  await settle(view);
  await evaluate(view, () => {
    const card = document.querySelector("[data-endpoint]")!;
    scrollTo(0, card.getBoundingClientRect().top + scrollY - 80);
    const doc = card.querySelector("iframe")!.contentDocument!;
    doc.querySelector<HTMLInputElement>("[name=name]")!.value = "Unsent draft";
    doc.querySelector<HTMLButtonElement>("[aria-controls=total]")!.click();
    card.querySelector<HTMLButtonElement>('[role="tab"]')!.focus();
  });
  await until("first click in preview", () => document.querySelector("iframe")?.contentDocument?.querySelector("#total")?.textContent === "1");
  assert.equal(await evaluate(view, () => document.querySelector("[data-endpoint] [aria-selected=true]")?.textContent), "Signals");
  await view.press("ArrowRight");
  assert.equal(await evaluate(view, () => document.activeElement?.textContent), "Signals");
  await view.press("Enter");
  await until("live signals", () => document.querySelector('[aria-label="Island signals"] td:nth-child(3)')?.textContent === "1");
  assert.equal(await evaluate(view, () => document.querySelector("iframe")!.getBoundingClientRect().width > 0), true);
  await evaluate(view, () => document.querySelector("iframe")!.contentDocument!.querySelector<HTMLButtonElement>("[aria-controls=total]")!.click());
  await until("second click in signals", () => document.querySelector('[aria-label="Island signals"] td:nth-child(3)')?.textContent === "2");
  assert.equal(await evaluate(view, () => document.querySelector('[aria-label="Island signals"] td:nth-child(2)')!.textContent), "0");
  assert.equal(await evaluate(view, () => document.querySelector("[data-endpoint]")!.textContent!.includes("Unsent draft")), false);
  await capture("signals");
  await choose("Network");
  await until("request log", () => !!document.querySelector('[aria-label="Preview requests"] tbody tr'));
  await evaluate(view, () => document.querySelector<HTMLButtonElement>("[data-endpoint] [role=tabpanel]:not([hidden]) button")!.click());
  await until("response inspector", () => document.querySelector("[data-endpoint]")!.textContent!.includes("Original HTML"));
  assert.deepEqual(
    await evaluate(view, () => {
      const card = document.querySelector("[data-endpoint]")!;
      const text = card.textContent!;
      return [text.includes("Original HTML"), text.includes("cache-control:"), text.includes("<output"), text.includes("/assets/"), text.includes("Unsent draft")];
    }),
    [true, true, true, true, false],
  );
  await capture("response");
  await choose("Source");
  assert.equal(await evaluate(view, () => document.querySelector("[data-endpoint] pre")!.textContent!.includes("prerender: true")), true);
  await capture("source");
  await evaluate(view, () => {
    const select = document.querySelector<HTMLSelectElement>('select[aria-label="Source file"]')!;
    select.value = "src/counter.tsx";
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await until("source changed", () => document.querySelector("[data-endpoint] pre")?.textContent?.includes("useSignal(initial)") === true);
  await choose("Config");
  assert.equal(await evaluate(view, () => document.querySelector("[data-endpoint] pre")!.textContent!.includes("script: assets.client")), true);
  await evaluate(view, () => {
    const select = document.querySelector<HTMLSelectElement>('select[aria-label="Configuration file"]')!;
    select.value = "build.ts";
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await until("build settings", () => document.querySelector("[data-endpoint] pre")?.textContent?.includes("@0xjimmy/preact/build") === true);
  await evaluate(view, () => {
    const select = document.querySelector<HTMLSelectElement>('select[aria-label="Configuration file"]')!;
    select.value = "cloudflare.config.ts";
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await until("cf settings", () => document.querySelector("[data-endpoint] pre")?.textContent?.includes("compatibilityDate") === true);
  await capture("config");
  await evaluate(view, () => document.querySelector<HTMLButtonElement>('[data-endpoint] [title="Toggle tools"]')!.click());
  await settle(view);
  assert.equal(
    await evaluate(view, () => {
      const frame = document.querySelector("iframe")!;
      return frame.offsetWidth >= frame.closest("[data-endpoint]")!.clientWidth - 1 && document.querySelector("[data-endpoint] [aria-expanded=false]") !== null;
    }),
    true,
    "collapse grants the preview the full width",
  );
  await capture("panel-collapsed");
  await evaluate(view, () => document.querySelector<HTMLButtonElement>('[data-endpoint] [title="Toggle tools"]')!.click());
  await settle(view);
  assert.equal(await evaluate(view, () => document.querySelector("[data-endpoint] pre")?.textContent?.includes("compatibilityDate")), true);
  const startWidth = await evaluate(view, () => {
    document.querySelector<HTMLElement>('[data-slot="resizable-handle"]')!.focus();
    return document.querySelector("iframe")!.offsetWidth;
  });
  await view.press("ArrowLeft");
  await settle(view);
  assert.ok((await evaluate(view, () => document.querySelector("iframe")!.offsetWidth)) < startWidth, "resize the preview from its divider");
  await dragDivider();
  assert.deepEqual(
    await evaluate(view, () => {
      const doc = document.querySelector("iframe")!.contentDocument!;
      return [doc.querySelector("#total")?.textContent, doc.querySelector<HTMLInputElement>("[name=name]")?.value];
    }),
    ["2", "Unsent draft"],
  );
  await evaluate(view, () => document.querySelector<HTMLButtonElement>('[data-slot="card-action"] button')!.click());
  await until("reset preview", () => document.querySelector("iframe")?.contentDocument?.querySelector("#total")?.textContent === "0");
  await evaluate(view, () => document.querySelector("iframe")!.contentDocument!.querySelector<HTMLAnchorElement>("[data-prefetch]")!.click());
  await until("new route", () => document.querySelector("[data-endpoint] code")?.textContent === "/examples/about");
  await choose("Signals");
  await until("no-script result", () => document.querySelector("[data-endpoint]")?.textContent?.includes("no client signals") === true);
  await choose("Source");
  assert.equal(await evaluate(view, () => document.querySelector("[data-endpoint] pre")!.textContent!.includes("About this page")), true);
  console.log("Live signals, isolated GET, route source, config, keyboard, reset and preview state passed");
}

async function network() {
  await viewport(view, 1440, "dark");
  await open("/docs/framework/islands");
  await evaluate(view, () => {
    const card = document.querySelector('[data-endpoint="/examples/articles/one"]')!;
    card.scrollIntoView({ block: "center" });
  });
  await until("article log", () => !!document.querySelector('section:has(> #links) [aria-label="Preview requests"] tbody tr'));
  const target = await evaluate(view, () => {
    const frame = document.querySelector<HTMLIFrameElement>("section:has(> #links) iframe")!;
    const anchor = frame.contentDocument!.querySelector<HTMLAnchorElement>("[data-prefetch]")!;
    const box = frame.getBoundingClientRect();
    const link = anchor.getBoundingClientRect();
    return {
      x: box.left + link.left + 4,
      y: box.top + link.top + 5,
      count: performance.getEntriesByType("resource").filter((r) => r.name.endsWith("/examples/articles/one")).length,
    };
  });
  assert.equal(target.count, 1, "the log must not generate a second GET");
  await view.cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: target.x, y: target.y });
  await until("actual hover prefetch", () =>
    [...document.querySelectorAll("section:has(> #links) tbody tr")].some((row) => row.textContent?.includes("/examples/articles/twofetch200")),
  );
  assert.equal(await evaluate(view, () => document.querySelector("section:has(> #links) [data-endpoint] code")?.textContent), "/examples/articles/one");
  await capture("prefetch");
  await view.cdp("Input.dispatchMouseEvent", { type: "mousePressed", button: "left", clickCount: 1, x: target.x, y: target.y });
  await view.cdp("Input.dispatchMouseEvent", { type: "mouseReleased", button: "left", clickCount: 1, x: target.x, y: target.y });
  await until("article path updates", () => document.querySelector("section:has(> #links) [data-endpoint] code")?.textContent === "/examples/articles/two");
  assert.equal(await evaluate(view, () => document.querySelector("section:has(> #activation) [role=tab][aria-selected=true]")?.textContent), "Signals");
  assert.equal(await evaluate(view, () => document.querySelector("section:has(> #links) [role=tab][aria-selected=true]")?.textContent), "Network");
  await open("/docs/framework/cache");
  await until("public cache", () => !!document.querySelector('[aria-label="Preview requests"] tbody tr'));
  await evaluate(view, () => document.querySelector<HTMLButtonElement>("[data-endpoint] [role=tabpanel]:not([hidden]) button")!.click());
  await until("local cache headers", () => document.querySelector("[data-endpoint] pre")?.textContent?.includes("age:") === true);
  await evaluate(view, () => scrollTo(0, document.querySelector("[data-endpoint]")!.getBoundingClientRect().top + scrollY - 80));
  await capture("cache");
  await choose("Config", "/examples/cached/one");
  await evaluate(view, () => {
    const select = document.querySelector<HTMLSelectElement>('select[aria-label="Configuration file"]')!;
    select.value = "policy";
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await until("page cache policy", () => document.querySelector("[data-endpoint] pre")?.textContent?.includes("revalidate: 10") === true);
  console.log("Hover prefetch, live network rows, current path, independent tabs and cache headers passed");
}

async function manual() {
  await viewport(view, 1440);
  await open("/docs/components/tabs");
  await settle(view);
  await evaluate(view, () => document.querySelector<HTMLButtonElement>('[aria-label="Installation method"] [id$="-manual"]')!.click());
  await until("copy source tree", () => !!document.querySelector('ul[aria-label="Files to copy"] button[aria-current=true]'));
  const item = await evaluate(view, () => {
    const tree = document.querySelector<HTMLElement>('ul[aria-label="Files to copy"]')!;
    tree.scrollIntoView({ block: "center" });
    const button = tree.querySelectorAll("button")[1]!;
    button.focus();
    return button.title;
  });
  await view.press("Enter");
  await settle(view);
  assert.ok(await evaluate(view, (item) => document.querySelector<HTMLAnchorElement>(".source-files a")?.href.endsWith("/" + item), item));
  await capture("manual");
  await viewport(view, 390);
  await settle(view);
  assert.ok(await evaluate(view, (item) => document.querySelector<HTMLSelectElement>('select[aria-label="Files to copy"]')!.value.endsWith("/" + item), item));
  console.log("Manual source selection, keyboard control, source link and narrow view passed");
}

async function layout() {
  const sizes = [];
  for (const width of [390, 1024, 1280, 2000]) {
    for (const theme of ["light", "dark"]) {
      await viewport(view, width, theme);
      if (width === 2000) await view.cdp("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: false });
      for (const path of ["/docs/framework", "/docs/components/tabs"]) {
        await open(path);
        await evaluate(view, async () => {
          await document.fonts.ready;
        });
        await until("theme " + theme, theme === "dark" ? () => document.documentElement.classList.contains("dark") : () => !document.documentElement.classList.contains("dark"));
        await settle(view);
        const metrics = await evaluate(view, () => {
          const root = document.documentElement;
          const article = document.querySelector<HTMLElement>(".site-article > article")!;
          const tabs = article.querySelector<HTMLElement>('[data-endpoint] [role="tablist"]');
          const outline = document.querySelector<HTMLElement>(".site-article > nav")!;
          return {
            article: Math.round(article.getBoundingClientRect().width),
            outline: outline.offsetWidth,
            overflow: root.scrollWidth > innerWidth + 1 || (!!tabs && tabs.scrollWidth > tabs.clientWidth + 1),
          };
        });
        sizes.push({ width, theme, path, ...metrics });
        assert.equal(metrics.overflow, false, JSON.stringify(sizes.at(-1)));
        assert.ok(metrics.article >= (width === 2000 ? 1000 : width === 1024 ? 700 : 340), JSON.stringify(sizes.at(-1)));
        assert.equal(metrics.outline > 0, width >= 1280);
        await capture((path.endsWith("tabs") ? "component-" : "getting-started-") + width + "-" + theme);
        if (!path.endsWith("tabs")) {
          const axis = await evaluate(view, () => document.querySelector('[data-slot="resizable-handle"]')?.getAttribute("aria-orientation"));
          assert.equal(axis, width === 390 ? "horizontal" : "vertical", "divider follows the card");
          if (width === 390) {
            const height = await evaluate(view, () => {
              document.querySelector<HTMLElement>('[data-slot="resizable-handle"]')!.focus();
              return document.querySelector("iframe")!.offsetHeight;
            });
            await view.press("ArrowUp");
            await settle(view);
            assert.ok((await evaluate(view, () => document.querySelector("iframe")!.offsetHeight)) < height);
            await view.press("ArrowDown");
            await settle(view);
            await dragDivider();
          }
          if (width === 1280) {
            await until("preview form", () => !!document.querySelector("iframe")?.contentDocument?.querySelector("form"));
            await evaluate(view, () => document.querySelector<HTMLElement>('[data-slot="resizable-handle"]')!.focus());
            await view.press("Home");
            await settle(view);
            assert.ok(
              await evaluate(view, () => {
                const root = document.querySelector("iframe")!.contentDocument!.documentElement;
                return root.scrollWidth <= root.clientWidth + 1;
              }),
              "the form shrinks with the preview",
            );
            await view.press("End");
            await settle(view);
            assert.ok(
              await evaluate(view, () => {
                const list = document.querySelector<HTMLElement>('[data-endpoint] [role="tablist"]')!;
                return list.scrollWidth <= list.clientWidth + 1;
              }),
              "all four tools fit at the narrowest panel width",
            );
          }
          for (const label of ["Signals", "Source", "Config", "Network"]) {
            await choose(label);
            if (label === "Network") await until("inspector ready", () => !!document.querySelector('[aria-label="Preview requests"]'));
            assert.equal(
              await evaluate(
                view,
                () =>
                  document.documentElement.scrollWidth <= innerWidth + 1 &&
                  [...document.querySelectorAll<HTMLElement>('[data-endpoint] [data-slot="table-container"]')].every((el) => el.scrollWidth <= el.clientWidth + 1),
              ),
              true,
              width + " " + label,
            );
            if (label === "Source" || label === "Config") {
              assert.equal(await evaluate(view, () => document.querySelector<HTMLElement>('[data-endpoint] [data-slot="file-tree"]')!.offsetWidth > 0), width === 2000);
              if (width === 2000 && label === "Source") {
                await evaluate(view, () => document.querySelector<HTMLButtonElement>('[data-endpoint] button[title="counter.tsx"]')!.focus());
                await view.press("Enter");
                await until("select source with keyboard", () => document.querySelector("[data-endpoint] pre")?.textContent?.includes("useSignal(initial)") === true);
                assert.equal(await evaluate(view, () => document.activeElement?.getAttribute("aria-current")), "true");
              }
            }
            if ((width === 390 || width === 2000) && theme === "dark") {
              await evaluate(view, () => scrollTo(0, document.querySelector("[data-endpoint]")!.getBoundingClientRect().top + scrollY - 80));
              await capture(label.toLowerCase() + "-" + width + "-dark");
            }
          }
          await evaluate(view, () => {
            document.documentElement.dir = "rtl";
          });
          await settle(view);
          await view.press("ArrowLeft");
          assert.equal(await evaluate(view, () => document.activeElement?.textContent), "Signals");
          assert.equal(await evaluate(view, () => document.documentElement.scrollWidth <= innerWidth + 1), true, "RTL overflow");
        }
      }
    }
  }
  await Bun.write(output + "/widths.json", JSON.stringify(sizes, null, 2));
  console.log(
    "Guide and component layouts passed",
    sizes.filter((row) => row.theme === "light" && row.path.endsWith("framework")),
  );
}

async function staticHost() {
  const live = await fetch(url("/examples/stream"));
  assert.equal(live.status, 404);
  const about = await fetch(url("/examples/about"));
  assert.equal(about.status, 200);
  assert.doesNotMatch(await about.text(), /<script/i);
  await open("/docs/framework/rendering");
  await settle(view);
  const preview = await evaluate(view, () => {
    const example = document.querySelector('[data-endpoint="/examples/stream"]')!;
    const selected = example.querySelector<HTMLButtonElement>('[role="tab"][aria-selected=true]')!;
    selected.focus();
    return {
      unavailable: [...example.querySelectorAll('[role="tab"]:disabled')].map((el) => el.textContent),
      selected: selected.textContent,
      source: example.querySelector("pre")?.textContent?.includes("async function*"),
      hasFrame: !!example.querySelector("iframe"),
    };
  });
  assert.deepEqual(preview, { unavailable: ["Network", "Signals"], selected: "Source", source: true, hasFrame: false });
  await view.press("ArrowLeft");
  assert.equal(await evaluate(view, () => document.activeElement?.textContent), "Config");
  await view.press("Enter");
  await until("static config", () => document.querySelector('[data-endpoint="/examples/stream"] pre')?.textContent?.includes("timeout: 4000") === true);
  await capture("static-host");
  await open("/docs/framework");
  await until("static starter", () => document.querySelector("iframe")?.contentDocument?.querySelector("#total")?.textContent === "0");
  await evaluate(view, () => document.querySelector("iframe")!.contentDocument!.querySelector<HTMLButtonElement>("[aria-controls=total]")!.click());
  await until("static interaction", () => document.querySelector('[aria-label="Island signals"] td:nth-child(3)')?.textContent === "1");
  console.log("Static starter, script-free HTML, server-only fallback, source and config passed");
}

try {
  await viewport(view);
  const manifest = await Bun.file("packages/docs/dist/manifest.json").json();
  if (manifest.server) {
    await noScript();
    await counters();
    await navigation();
    await searchAndFragments();
    await guides();
    await card();
    await network();
    await manual();
    await layout();
  } else await staticHost();
} finally {
  view.close();
  await server.stop(true);
}
