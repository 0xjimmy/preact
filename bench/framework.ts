import assert from "node:assert/strict";
import { preview } from "@0xjimmy/preact/build";
import { browser, evaluate, results, settle, unnamedControls, viewport } from "./browser";
import { checkSections } from "./sections";
import { framework } from "../packages/docs/src/site/navigation";
import { initialPreset } from "../packages/docs/src/site/preview-routes";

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
    await open("/framework/rendering");
    const later = await view.cdp<{ nodeId: number }>("DOM.querySelector", {
      nodeId: await documentNode(),
      selector: '[data-endpoint="/examples/stream"] .endpoint-panes a[href="/examples/stream"]',
    });
    assert.ok(later.nodeId, "A deferred preview needs a native link when scripts are off");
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

async function earlyCounter() {
  // The parser sets interactive before it runs the deferred module, even on a warm cache.
  const { identifier } = await view.cdp<{ identifier: string }>("Page.addScriptToEvaluateOnNewDocument", {
    source: `document.addEventListener("readystatechange", () => {
      if (document.readyState !== "interactive") return;
      const button = document.querySelector("[aria-controls=total]");
      button.focus();
      button.click();
      button.click();
    })`,
  });
  try {
    await open("/examples");
  } finally {
    await view.cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier });
  }
  await until("both clicks before the module", () => document.querySelector("#total")?.textContent === "2");
  await evaluate(view, () => document.querySelector<HTMLButtonElement>("[aria-controls=total]")!.click());
  await settle(view);
  assert.deepEqual(await evaluate(view, () => [document.activeElement?.getAttribute("aria-controls"), document.querySelector("#total")?.textContent]), ["total", "3"]);
  console.log("Early island clicks run once and keep focus");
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
  const transferred = await evaluate(
    view,
    () => (performance.getEntriesByType("resource") as PerformanceResourceTiming[]).filter((item) => item.name.endsWith("/examples/articles/two") && item.transferSize > 0).length,
  );
  assert.ok(transferred <= 1, "Activating a prefetched public article must reuse a fresh response");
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
  const privateRequests = () => evaluate(view, () => performance.getEntriesByType("resource").filter(({ name }) => name.endsWith("/fragment/private")).length);
  assert.equal(await privateRequests(), 0);
  await evaluate(view, () => document.querySelector<HTMLElement>("details summary")!.click());
  await until("protected fragment", () => performance.getEntriesByType("resource").some(({ name }) => name.endsWith("/fragment/private")));
  await evaluate(view, () => {
    const trigger = document.querySelector("details summary") as HTMLElement;
    trigger.click();
    trigger.click();
  });
  await settle(view);
  assert.equal(await privateRequests(), 1);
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
      await open("/framework/rendering");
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

async function coldLoads() {
  const budgets = [
    ["/", 5, 1],
    ["/components/gallery", 5, 1],
    ["/blocks", 10, 2],
    ["/create", 5, 1],
    ["/typeset", 5, 1],
    ["/components/installation", 5, 1],
    ["/components/tabs", 5, 1],
    ["/framework", 9, 3],
    ["/framework/routing", 7, 1],
    ["/framework/rendering", 7, 1],
    ["/framework/islands", 11, 5],
  ] as const;
  const reports = [];
  const watch = new AbortController();
  let requests: { type: string; path: string }[] = [];
  await viewport(view, 1024, "light", "no-preference");
  await view.cdp("Network.enable");
  await view.cdp("Network.setCacheDisabled", { cacheDisabled: true });
  // The parent performance timeline omits the preview's scripts, styles and data requests.
  view.addEventListener(
    "Network.requestWillBeSent",
    (event) => {
      const data = ("data" in event ? event.data : event) as { type: string; request: { url: string } };
      const url = new URL(data.request.url);
      if (url.protocol === "http:" || url.protocol === "https:") requests.push({ type: data.type, path: url.pathname });
    },
    { signal: watch.signal },
  );
  try {
    for (const [path, limit, scriptLimit] of budgets) {
      requests = [];
      await open(path);
      const hydration = await evaluate(view, async () => {
        await document.fonts.ready;
        await new Promise((done) => setTimeout(done, 1000));
        return performance.getEntriesByName("docs:hydrate", "measure").map((entry) => entry.duration);
      });
      assert.equal(hydration.length, 1, path + " must hydrate the document once");
      const scripts = requests.filter(({ type }) => type === "Script").length;
      const documents = requests.filter(({ type }) => type === "Document").length;
      assert.equal(documents, path === "/blocks" || path === "/framework" || path.startsWith("/framework/") ? 2 : 1, path);
      assert.ok(requests.length <= limit && scripts <= scriptLimit, path + " exceeded its request budget " + JSON.stringify(requests));
      reports.push({ path, scripts, requests, hydrationMs: hydration[0] });
    }
  } finally {
    watch.abort();
    await view.cdp("Network.setCacheDisabled", { cacheDisabled: false });
  }
  await Bun.write(output + "/requests.json", JSON.stringify(reports, null, 2));
  console.log(
    "Cold loads including frames passed",
    reports.map(({ path, requests }) => [path, requests.length]),
  );
}

async function checkGalleryCards(path: string) {
  await open(path);
  await until("interactive gallery", () => performance.getEntriesByName("docs:hydrate").length === 1);
  const result = await evaluate(view, async () => {
    const cards = [...document.querySelectorAll('[data-slot="catalog"] > ul > li')];
    const missing = [];
    for (const card of cards) {
      const link = card.querySelector<HTMLAnchorElement>("h2 a")!;
      card.scrollIntoView({ behavior: "instant", block: "center" });
      const start = performance.now();
      const button = () => card.querySelector<HTMLButtonElement>('[title="Restart preview"]');
      while (!button() && performance.now() - start < 1000) await new Promise(requestAnimationFrame);
      if (button()?.ariaLabel !== "Restart " + link.textContent + " preview" || card.querySelector("h2 a") !== link) missing.push(link.pathname);
    }
    return { count: cards.length, missing };
  });
  assert.ok(result.count > 4);
  assert.deepEqual(result.missing, [], path);
  console.log(path, result.count, "links and restart controls passed");
}

async function deferredSections() {
  await viewport(view, 390);
  const loads = () => evaluate(view, () => performance.getEntriesByType("resource").filter((item) => item.name.endsWith(".js")).length);
  await open("/");
  await until("home shell", () => performance.getEntriesByName("docs:hydrate").length === 1);
  assert.equal(await loads(), 1);
  await evaluate(view, () => document.querySelector('[data-slot="landing-preview"]')!.scrollIntoView());
  await settle(view);
  const preview = await evaluate(view, () => {
    const feed = document.querySelector<HTMLElement>('[data-slot="landing-preview"]')!;
    const middle = feed.querySelector<HTMLElement>('[data-slot="landing-center"]')!.getBoundingClientRect();
    const control = feed.querySelector<HTMLElement>("button, input")!;
    control.focus();
    return {
      inert: feed.inert && document.activeElement !== control,
      centered: Math.abs(middle.x + middle.width / 2 - innerWidth / 2) < 1,
      clipped: document.documentElement.scrollWidth === innerWidth,
    };
  });
  assert.deepEqual(preview, { inert: true, centered: true, clipped: true });
  assert.equal(await loads(), 1);

  await open("/components/gallery");
  await until("gallery shell", () => performance.getEntriesByName("docs:hydrate").length === 1);
  assert.equal(await evaluate(view, () => document.querySelectorAll('[data-slot="catalog"] [title="Restart preview"]').length), 4);
  const filter = (value: string) =>
    evaluate(
      view,
      (value) => {
        const field = document.querySelector<HTMLInputElement>('[data-slot="catalog"] input[type="search"]')!;
        field.value = value;
        field.dispatchEvent(new Event("input", { bubbles: true }));
      },
      value,
    );
  assert.equal(await loads(), 1);
  await filter("Checkbox");
  await until("lazy checkbox", () => !!document.querySelector('[data-slot="catalog-preview"] input[type="checkbox"]'));
  const reset = await evaluate(view, async () => {
    const current = () => document.querySelector<HTMLInputElement>('[data-slot="catalog-preview"] input[type="checkbox"]')!;
    const input = current();
    input.click();
    const search = document.querySelector('[data-slot="catalog"] input[type="search"]');
    document.querySelector<HTMLButtonElement>('[aria-label="Restart Checkbox preview"]')!.click();
    await new Promise(requestAnimationFrame);
    return !input.checked && !input.isConnected && search === document.querySelector('[data-slot="catalog"] input[type="search"]');
  });
  assert.ok(reset);
  await until("restarted checkbox", () => !!document.querySelector<HTMLInputElement>('[data-slot="catalog-preview"] input[type="checkbox"]')?.checked);
  await filter("Tabs");
  await until("lazy tabs", () => !!document.querySelector('[data-slot="catalog-preview"] [role="tab"]'));
  await evaluate(view, () => document.querySelectorAll<HTMLButtonElement>('[data-slot="catalog-preview"] [role="tab"]')[1]!.click());
  await until("interactive tabs", () => document.querySelector('[data-slot="catalog-preview"] [aria-selected="true"]')?.textContent === "Activity");
  assert.equal(await loads(), 2);
  await checkGalleryCards("/components/gallery");
  await checkGalleryCards("/components/ai-elements");

  await open("/blocks");
  await until("first block", () => !!document.querySelector("iframe")?.contentDocument?.querySelector("main"));
  const block = await evaluate(view, () => {
    const target = document.getElementById("sidebar-07")!;
    const first = document.querySelector("iframe")!;
    const state = { frames: document.querySelectorAll("iframe").length, height: target.offsetHeight };
    first.dataset["initial"] = "true";
    target.scrollIntoView({ block: "start", behavior: "instant" });
    return state;
  });
  assert.equal(block.frames, 1);
  await until("second block", () => !!document.querySelector<HTMLIFrameElement>("#sidebar-07 iframe")?.contentDocument?.querySelector("main"));
  assert.equal(await evaluate(view, () => document.getElementById("sidebar-07")!.offsetHeight), block.height);
  await evaluate(view, () => {
    const trigger = document.querySelector<HTMLButtonElement>('#sidebar-07 [data-slot="dialog-trigger"]')!;
    trigger.focus();
    trigger.click();
  });
  await until("block installation", () => !!document.querySelector('#sidebar-07 dialog[open] [role="tab"]'));
  await view.press("Escape");
  await until("block focus return", () => !document.querySelector("dialog[open]") && document.activeElement?.textContent === "Install");
  assert.ok(await evaluate(view, () => !!document.querySelector("#dashboard-01 iframe[data-initial]") && !document.querySelector("#login-04 iframe")));

  await open("/create");
  await until("editor shell", () => performance.getEntriesByName("docs:hydrate").length === 1);
  await evaluate(view, () => {
    const trigger = document.querySelector<HTMLElement>('[data-slot="preset-picker"] summary')!;
    trigger.focus();
    trigger.click();
  });
  await until("preset keyboard focus", () => document.activeElement?.getAttribute("role") === "menuitemradio");
  await view.press("Escape");
  await until("closed preset options", () => !document.querySelector('[data-slot="preset-picker"] [role="menu"]') && document.activeElement?.tagName === "SUMMARY");
  await evaluate(view, () => {
    const board = document.querySelector<HTMLElement>('[aria-label="Theme preview"] > div')!;
    board.scrollTop = 450;
    board.scrollLeft = board.scrollWidth;
  });
  await until("last dashboard column", () => document.querySelector('[aria-label="Theme preview"]')?.textContent?.includes("Set a new milestone") === true);
  await evaluate(view, () => {
    const trigger = [...document.querySelectorAll<HTMLButtonElement>('[data-slot="preset-settings"] button')].find((button) => button.textContent === "Get Code")!;
    trigger.focus();
    trigger.click();
  });
  await until("preset code", () => !!document.querySelector('dialog[open] [role="tab"]'));
  await view.press("Escape");
  await until("preset code focus return", () => !document.querySelector("dialog[open]") && document.activeElement?.textContent === "Get Code");
  assert.equal(await loads(), 1);
  await evaluate(view, () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "p", ctrlKey: true, bubbles: true, cancelable: true })));
  await until("preview picker", () => !!document.querySelector("dialog[open] [data-command-item]"));
  await evaluate(view, () => [...document.querySelectorAll<HTMLButtonElement>("dialog[open] [data-command-item]")].find((button) => button.textContent === "Checkbox")!.click());
  await until("individual preview", () => location.search === "?item=checkbox-example" && !!document.querySelector('[aria-label="Theme preview"] input[type="checkbox"]'));
  assert.equal(await loads(), 2);
  await viewport(view);
  console.log("Static landing preview, deferred gallery previews, keyboard menus, focus and board scrolling passed");
}

async function standalonePreview() {
  const preset = { ...initialPreset, style: "nova" };
  await open("/preview/base/toast-example?preset=" + encodeURIComponent(JSON.stringify(preset)));
  await until("standalone preset", () => !!document.querySelector('main [data-style="nova"]'));
  const shown = await evaluate(view, async () => {
    const trigger = document.querySelector<HTMLButtonElement>("main button")!;
    trigger.click();
    await new Promise(requestAnimationFrame);
    return { sameTrigger: document.querySelector("main button") === trigger, text: document.querySelector('[role="status"]')?.textContent };
  });
  assert.equal(shown.sameTrigger, true);
  assert.match(shown.text ?? "", /Your changes were saved/);
  await evaluate(view, () => document.querySelector<HTMLButtonElement>('[aria-label="Dismiss notification"]')!.click());
  await until("dismiss notification", () => !document.querySelector('[role="status"]'));
  console.log("Standalone preview preset, notification and dismiss control passed");
}

async function calendarPreviews() {
  await viewport(view, 390);
  await open("/components/date-picker");
  await until("date picker hydration", () => performance.getEntriesByName("docs:hydrate").length === 1);
  const previews = await evaluate(view, () => Array.from(document.querySelectorAll('article [data-slot="preview"]'), (item) => getComputedStyle(item).contentVisibility));
  assert.ok(previews.length > 1 && previews[0] === "visible" && previews.slice(1).every((value) => value === "auto"));
  const dayCount = () => evaluate(view, () => document.querySelectorAll('[data-slot="calendar-day-button"]').length);
  assert.equal(await dayCount(), 0);
  await evaluate(view, () => document.querySelector<HTMLElement>('[data-slot="date-picker-trigger"]')!.focus());
  await view.press("Enter");
  await until("calendar focus", () => !!document.activeElement?.matches('[data-slot="calendar-day-button"]'));
  const first = await dayCount();
  assert.ok(first >= 28 && first <= 42);
  const month = () => evaluate(view, () => document.querySelector('[data-slot="calendar-caption"]')?.textContent);
  const original = await month();
  await view.press("PageDown");
  await until("month navigation", () => !!document.activeElement?.matches('[data-slot="calendar-day-button"]'));
  await settle(view);
  const chosen = await month();
  assert.ok(chosen && chosen !== original);
  await view.press("Escape");
  await until("date trigger focus", () => !!document.activeElement?.matches('[data-slot="date-picker-trigger"]'));
  await view.press("Enter");
  await until("calendar reopens", () => !!document.activeElement?.matches('[data-slot="calendar-day-button"]'));
  assert.equal(await month(), chosen);
  await view.press("Enter");
  await until("selected date", () => !!document.activeElement?.matches('[data-slot="date-picker-trigger"]') && document.activeElement.textContent !== "Pick a date");
  assert.equal(await evaluate(view, () => document.querySelectorAll('[data-slot="date-picker"] [data-slot="calendar"]').length), 1);
  console.log("Date picker first open, keyboard selection, month and focus passed");
}

async function hoverFallback() {
  // Simulate missing rule support while keeping the real pointer and link elements.
  const { identifier } = await view.cdp<{ identifier: string }>("Page.addScriptToEvaluateOnNewDocument", { source: "HTMLScriptElement.supports = () => false" });
  try {
    await viewport(view);
    for (const [path, href] of [
      ["/framework/api", "/framework/routing"],
      ["/examples", "/examples/about"],
    ] as const) {
      await open(path);
      await settle(view);
      const point = await evaluate(
        view,
        (href) => {
          const link = document.querySelector<HTMLAnchorElement>(`a[href="${href}"]`)!;
          link.scrollIntoView({ block: "center" });
          const rect = link.getBoundingClientRect();
          return { x: rect.left + 5, y: rect.top + 5 };
        },
        href,
      );
      const move = (x: number, y: number) => view.cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
      await move(point.x, point.y);
      await move(1, 1);
      await Bun.sleep(250);
      assert.equal(await evaluate(view, () => document.querySelector("link[rel=prefetch]") === null), true);
      await move(point.x, point.y);
      await until("hover hint", () => !!document.querySelector("link[rel=prefetch]"));
      await move(1, 1);
      await move(point.x, point.y);
      await Bun.sleep(250);
      assert.deepEqual(await evaluate(view, () => Array.from(document.querySelectorAll<HTMLLinkElement>("link[rel=prefetch]"), (link) => link.href)), [url(href)]);
    }
  } finally {
    await view.cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier });
  }
}

async function docsShell() {
  await viewport(view);
  await open("/components/tabs");
  await settle(view);
  assert.equal(await evaluate(view, () => document.querySelectorAll('[data-slot="site-header"] dialog').length), 0);
  assert.equal(await evaluate(view, () => document.querySelectorAll('[data-slot="site-header"] :is([data-command-item],[data-slot="sheet"] a)').length), 0);
  const firstClick = await evaluate(view, async () => {
    const sidebar = document.querySelector('[data-slot="site-docs-sidebar"]');
    const button = document.querySelectorAll<HTMLButtonElement>('main [role="tab"]')[1]!;
    const list = button.closest('[role="tablist"]');
    button.focus();
    button.click();
    await new Promise(requestAnimationFrame);
    return {
      selected: button.getAttribute("aria-selected"),
      panel: !document.getElementById(button.getAttribute("aria-controls")!)!.hidden,
      focus: button === document.activeElement,
      list: list === document.querySelector('main [role="tablist"]'),
      sidebar: sidebar === document.querySelector('[data-slot="site-docs-sidebar"]'),
      hydrations: performance.getEntriesByName("docs:hydrate", "measure").length,
    };
  });
  assert.deepEqual(firstClick, { selected: "true", panel: true, focus: true, list: true, sidebar: true, hydrations: 1 });
  await evaluate(view, () => {
    const list = document.querySelector<HTMLElement>('[role="tablist"][aria-label="Package manager"]')!;
    list.querySelector<HTMLElement>('[aria-selected="true"]')!.focus();
    list.parentElement!.querySelector('[data-slot="code-block-copy-button"]')!.setAttribute("data-original", "");
  });
  await view.press("ArrowLeft");
  await view.press("Enter");
  await settle(view);
  const installer = await evaluate(view, () => {
    const list = document.querySelector<HTMLElement>('[role="tablist"][aria-label="Package manager"]')!;
    const tabs = list.querySelectorAll<HTMLElement>('[role="tab"]');
    const copy = list.parentElement!.querySelector('[data-slot="code-block-copy-button"][data-original]');
    const selected = list.querySelector('[aria-selected="true"]')!;
    return {
      onlyTabs: list.children.length === tabs.length && tabs.length === 4,
      copy: !!copy && !list.contains(copy),
      manager: selected.textContent,
      focused: document.activeElement === selected,
      panel: !document.getElementById(selected.getAttribute("aria-controls")!)!.hidden,
    };
  });
  assert.deepEqual(installer, { onlyTabs: true, copy: true, manager: "yarn", focused: true, panel: true });
  assert.equal(await evaluate(view, () => document.querySelector('.site-nav-link[href="/framework"]') === null), true);
  await open("/framework/api");
  await settle(view);
  assert.equal(await evaluate(view, () => document.querySelector('.site-nav-link[href="/components/tabs"]') === null), true);
  const links = await evaluate(view, () =>
    ["/framework", "/framework/routing"].map((href) => {
      const rect = document.querySelector('.site-nav-link[href="' + href + '"]')!.getBoundingClientRect();
      return { x: rect.x + 5, y: rect.y + 5 };
    }),
  );
  for (const point of links) await view.cdp("Input.dispatchMouseEvent", { type: "mouseMoved", ...point });
  await Bun.sleep(300);
  assert.equal(await evaluate(view, () => document.querySelector("link[rel=prefetch]") === null), true);
  // Browsers may decline speculation. Check eligibility even when preloading is disabled.
  assert.deepEqual(
    await evaluate(view, () => {
      const rules = JSON.parse(document.querySelector('script[type="speculationrules"]')!.textContent!);
      return [rules.prefetch, rules.prerender].map(([rule]) => {
        const link = document.createElement("a");
        const matches = (href: string) => {
          link.href = href;
          return link.matches(rule.where.selector_matches);
        };
        const paths = [
          "/framework/routing",
          "/components/button",
          "/examples/live",
          "/examples/about",
          "/docs?q=test",
          "/docs#setup",
          "/view/new-york-v4/login-01",
          "/create?item=button-example",
          "https://example.org/docs",
        ];
        const eligible = paths.filter(matches);
        link.dataset["private"] = "";
        return [rule.eagerness, eligible, matches("/docs")];
      });
    }),
    [
      ["moderate", ["/framework/routing", "/components/button", "/examples/about", "/docs#setup", "/view/new-york-v4/login-01", "/create?item=button-example"], false],
      ["conservative", ["/framework/routing", "/components/button", "/examples/about", "/docs#setup", "/view/new-york-v4/login-01", "/create?item=button-example"], false],
    ],
  );
  await evaluate(view, () => {
    const link = document.querySelector<HTMLAnchorElement>('.site-nav-link[href="/framework/routing"]')!;
    link.focus();
    const button = document.querySelector<HTMLButtonElement>('button[aria-keyshortcuts~="Control+k"]')!;
    button.focus();
    button.click();
  });
  await until("open search", () => !!document.querySelector('[data-slot="site-header"] dialog[open] [data-command-item]'));
  assert.deepEqual(
    await evaluate(view, () =>
      performance
        .getEntriesByType("resource")
        .filter((entry) => (entry as PerformanceResourceTiming).initiatorType === "fetch" && entry.name.includes("/framework/"))
        .map((entry) => new URL(entry.name).pathname),
    ),
    [],
  );
  await evaluate(view, () => {
    const input = document.querySelector<HTMLInputElement>('[data-slot="site-header"] [data-slot="command-input"]')!;
    input.focus();
    input.value = "caching";
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await view.press("ArrowDown");
  assert.equal(await evaluate(view, () => document.activeElement?.textContent), "Caching and ISR");
  await view.press("Escape");
  await until(
    "closed search",
    () => !document.querySelector('[data-slot="site-header"] [data-command-item]') && !!document.activeElement?.matches('button[aria-keyshortcuts~="Control+k"]'),
  );
  await viewport(view, 390);
  await evaluate(view, () => {
    const button = document.querySelector<HTMLButtonElement>('button[aria-label="Open navigation menu"]')!;
    button.focus();
    button.click();
  });
  await until("mobile menu", () => !!document.querySelector('[data-slot="sheet"][open] a[href="/framework/routing"]'));
  await view.press("Escape");
  await until("closed mobile menu", () => !document.querySelector('[data-slot="sheet"] a') && document.activeElement?.getAttribute("aria-label") === "Open navigation menu");
  assert.equal(await evaluate(view, () => document.querySelector('[data-slot="site-docs-sidebar"] [aria-current="page"]')?.textContent), "API reference");
  await viewport(view);
  await evaluate(view, () => document.querySelector<HTMLAnchorElement>('.site-nav-link[href="/framework/routing"]')!.focus());
  await view.press("Enter");
  await until("native keyboard navigation", () => location.pathname === "/framework/routing" && performance.getEntriesByName("docs:hydrate").length === 1);
  // Start search during document capture, before the scheduled hydration task gets a turn.
  const { identifier } = await view.cdp<{ identifier: string }>("Page.addScriptToEvaluateOnNewDocument", {
    source: `document.addEventListener("DOMContentLoaded", () => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true, cancelable: true }));
    }, { once: true })`,
  });
  try {
    await open("/components/tabs");
    await until("early Ctrl+K", () => document.activeElement?.getAttribute("data-slot") === "command-input");
    assert.equal(await evaluate(view, () => performance.getEntriesByName("docs:hydrate", "measure").length), 1);
  } finally {
    await view.cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier });
  }
  await view.press("Escape");
  await until("early search closed", () => !document.querySelector("dialog[open]"));
  console.log("One hydration, first tab click, native link rules, early keyboard search and mobile navigation passed");
}

async function toolsMotion() {
  for (const width of [390, 1024]) {
    for (const theme of ["light", "dark"]) {
      await viewport(view, width, theme, "no-preference");
      await open("/framework/routing");
      await until(
        "server time",
        () => !!document.querySelector("iframe")?.contentDocument?.querySelector("time") && !!document.querySelector('[aria-label="Preview requests"] summary'),
      );
      const header = await evaluate(view, async () => {
        await document.fonts.ready;
        const card = document.querySelector<HTMLElement>('[data-endpoint="/examples/live"]')!;
        scrollTo({ top: card.getBoundingClientRect().top + scrollY - 80, behavior: "instant" });
        const items = Array.from(card.querySelectorAll('[data-slot="card-title"] > *, [data-slot="card-action"] > *'));
        const centers = items
          .filter((el) => el.getClientRects().length)
          .map((el) => {
            const rect = el.getBoundingClientRect();
            return rect.y + rect.height / 2;
          });
        return {
          shift: Math.max(...centers) - Math.min(...centers),
          tabs: [...card.querySelectorAll("[role=tab]")].map((el) => el.textContent),
          scripts: card.querySelector("iframe")!.contentDocument!.scripts.length,
        };
      });
      assert.ok(header.shift < 1, "Align the endpoint label, route and actions");
      assert.deepEqual(header.tabs, ["Network", "Source", "Config"]);
      assert.equal(header.scripts, 0);
      await capture("live-" + width + "-" + theme);
      const motion = await evaluate(view, async () => {
        const card = document.querySelector<HTMLElement>('[data-endpoint="/examples/live"]')!;
        const button = card.querySelector<HTMLButtonElement>('[title="Toggle tools"]')!;
        const frame = card.querySelector("iframe")!;
        const doc = frame.contentDocument;
        const tools = card.querySelector<HTMLElement>(".endpoint-panes > :last-child")!;
        const size = () => (innerWidth === 390 ? tools.offsetHeight : tools.offsetWidth);
        if (tools.getAnimations().length) throw Error("The first paint must already have the final split");
        const initial = size();
        const phases = [];
        button.focus();
        for (const open of [false, true]) {
          button.click();
          await new Promise(requestAnimationFrame);
          const transitions = [...tools.getAnimations(), ...tools.parentElement!.getAnimations()];
          const basis = transitions.find((a) => a instanceof CSSTransition && a.transitionProperty === "flex-basis");
          if (!basis) throw Error("Missing panel transition");
          basis.currentTime = Number(basis.effect!.getTiming().duration) / 2;
          const middle = size();
          await Promise.all(transitions.map((animation) => animation.finished));
          phases.push(middle > 0 && middle < initial && size() === (open ? initial : 0) && tools.querySelector("aside")!.inert === !open);
        }
        return { phases, stable: doc === frame.contentDocument, focused: document.activeElement === button };
      });
      assert.deepEqual(motion, { phases: [true, true], stable: true, focused: true });
    }
  }
  console.log("Animated panels, centered header, script-free preview and focus passed");
}

async function card() {
  await viewport(view, 1024, "dark");
  await open("/framework");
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
  await until("request log", () => !!document.querySelector('[aria-label="Preview requests"] summary'));
  await evaluate(view, () => document.querySelector<HTMLElement>('[aria-label="Preview requests"] summary')!.focus());
  await view.press("Enter");
  await until("expanded timing", () => !!document.querySelector('[aria-label="Preview requests"] details[open] dl'));
  assert.deepEqual(
    await evaluate(view, () => {
      const log = document.querySelector('[aria-label="Preview requests"]')!;
      return {
        paths: Array.from(log.querySelectorAll("summary code"), (el) => el.textContent),
        timing: log.textContent!.includes("First byte"),
        leaked: log.textContent!.includes("Unsent draft"),
        requests: performance.getEntriesByType("resource").filter((r) => r.name.endsWith("/examples")).length,
      };
    }),
    { paths: ["/examples"], timing: true, leaked: false, requests: 1 },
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
  await until("build settings", () => document.querySelector("[data-endpoint] pre")?.textContent?.includes("./lib/preact/build") === true);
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
  await choose("Signals");
  await evaluate(view, () => document.querySelector("iframe")!.contentDocument!.querySelector<HTMLAnchorElement>('a[href="/examples/about"]')!.click());
  await until("new route", () => document.querySelector("[data-endpoint] code")?.textContent === "/examples/about");
  await until("no-script result", () => document.querySelector("[data-endpoint] [aria-selected=true]")?.textContent === "Config");
  assert.deepEqual(await evaluate(view, () => [...document.querySelectorAll("[data-endpoint] [role=tab]")].map((el) => el.textContent)), ["Network", "Source", "Config"]);
  await choose("Source");
  assert.equal(await evaluate(view, () => document.querySelector("[data-endpoint] pre")!.textContent!.includes("About this page")), true);
  console.log("Live signals, inline request timing, route source, config, keyboard, reset and preview state passed");
}

async function network() {
  await viewport(view, 1024);
  await open("/framework/rendering");
  await until("static preview", () => !!document.querySelector("iframe")?.contentDocument?.querySelector("main"));
  assert.deepEqual(await evaluate(view, () => [...document.querySelectorAll("iframe")].map((item) => item.getAttribute("src"))), ["/examples/about"]);
  const reserved = await evaluate(view, () => {
    const card = document.querySelector<HTMLElement>('[data-endpoint="/examples/deferred"]')!;
    const height = card.offsetHeight;
    const controls = card.querySelectorAll("iframe, [role=tab], [role=separator]").length;
    card.scrollIntoView({ block: "center", behavior: "instant" });
    return { height, controls };
  });
  assert.equal(reserved.controls, 0);
  await until("deferred preview", () => document.querySelectorAll('[data-endpoint="/examples/deferred"] summary').length === 2);
  await evaluate(view, () => document.querySelector<HTMLIFrameElement>('iframe[src="/examples/deferred"]')!.contentDocument!.querySelector<HTMLElement>("summary")!.click());
  await until("deferred private request", () => document.querySelectorAll('[data-endpoint="/examples/deferred"] summary').length === 3);
  assert.equal(await evaluate(view, () => document.querySelector<HTMLElement>('[data-endpoint="/examples/deferred"]')!.offsetHeight), reserved.height);
  assert.deepEqual(await evaluate(view, () => [...document.querySelectorAll('[data-endpoint="/examples/deferred"] summary code')].map((item) => item.textContent).sort()), [
    "/examples/deferred",
    "/examples/fragment/private",
    "/examples/fragment/time",
  ]);
  await open("/framework/routing");
  await evaluate(view, () => document.querySelector('[data-endpoint="/examples/search"]')!.scrollIntoView({ block: "center", behavior: "instant" }));
  await until("embedded search", () => !!document.querySelector<HTMLIFrameElement>('iframe[src="/examples/search"]')?.contentDocument?.querySelector("form"));
  await evaluate(view, () => {
    const input = document.querySelector<HTMLIFrameElement>('iframe[src="/examples/search"]')!.contentDocument!.querySelector<HTMLInputElement>("input")!;
    input.value = "private query";
    input.form!.requestSubmit();
  });
  await until("hydrated result", () => document.querySelector('[data-endpoint="/examples/search"] [role=status]')?.textContent?.includes("No matches") === true);
  await choose("Network", "/examples/search");
  await until("search log", () => document.querySelectorAll('[data-endpoint="/examples/search"] summary').length === 2);
  const log = await evaluate(view, () => document.querySelector('[data-endpoint="/examples/search"] [aria-label="Preview requests"]')!.textContent!);
  assert.ok(log.includes("/examples/api/search") && !log.includes("private") && !log.includes("?q="));
  await viewport(view, 1440, "dark");
  await open("/framework/islands");
  await evaluate(view, () => {
    const card = document.querySelector('[data-endpoint="/examples/articles/one"]')!;
    card.scrollIntoView({ block: "center" });
  });
  await until("article log", () => !!document.querySelector('section:has(> #links) [aria-label="Preview requests"] summary'));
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
    [...document.querySelectorAll("section:has(> #links) summary")].some((row) => row.textContent?.includes("/examples/articles/twofetch200")),
  );
  assert.equal(await evaluate(view, () => document.querySelector("section:has(> #links) [data-endpoint] code")?.textContent), "/examples/articles/one");
  await capture("prefetch");
  await view.cdp("Input.dispatchMouseEvent", { type: "mousePressed", button: "left", clickCount: 1, x: target.x, y: target.y });
  await view.cdp("Input.dispatchMouseEvent", { type: "mouseReleased", button: "left", clickCount: 1, x: target.x, y: target.y });
  await until("article path updates", () => document.querySelector("section:has(> #links) [data-endpoint] code")?.textContent === "/examples/articles/two");
  assert.equal(await evaluate(view, () => document.querySelector("section:has(> #activation) [role=tab][aria-selected=true]")?.textContent), "Signals");
  assert.equal(await evaluate(view, () => document.querySelector("section:has(> #links) [role=tab][aria-selected=true]")?.textContent), "Network");
  await open("/framework/cache");
  await until("public cache", () => !!document.querySelector('[aria-label="Preview requests"] summary'));
  // The guide tour can already have warmed page one. Start with a fresh key, independent of tour duration.
  await evaluate(view, () => document.querySelector("iframe")!.contentDocument!.querySelector<HTMLAnchorElement>('a[href="/examples/cached/two"]')!.click());
  await until("new cache key", () => document.querySelector('[aria-label="Preview requests"] summary code')?.textContent === "/examples/cached/two");
  assert.match(await evaluate(view, () => document.querySelector('[aria-label="Preview requests"] summary')!.textContent!), /Miss/);
  const generated = await evaluate(view, () => document.querySelector("iframe")!.contentDocument!.querySelector("time")!.dateTime);
  await evaluate(view, () => document.querySelector<HTMLElement>('[aria-label="Preview requests"] summary')!.click());
  await until("public policy", () => document.querySelector("[data-endpoint] details[open]")?.textContent?.includes("stale-while-revalidate=15") === true);
  await evaluate(view, () => document.querySelector("iframe")!.contentDocument!.querySelector<HTMLAnchorElement>("main a")!.click());
  await until("local cache hit", () => document.querySelector('[aria-label="Preview requests"] details:not([open])')?.textContent?.includes("Cache age") === true);
  assert.match(await evaluate(view, () => document.querySelector('[aria-label="Preview requests"] summary')!.textContent!), /Hit · \d+ s/);
  assert.equal(await evaluate(view, () => document.querySelector("iframe")!.contentDocument!.querySelector("time")!.dateTime), generated);
  await evaluate(view, () => document.querySelector<HTMLElement>('[aria-label="Preview requests"] summary')!.click());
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

async function privateCache() {
  const name = "cache-check-" + server.url.port;
  const path = "/examples/cached/one";
  try {
    await viewport(view, 390, "dark");
    await view.cdp("Network.enable");
    await view.cdp("Network.setCacheDisabled", { cacheDisabled: true });
    await open("/framework/cache");
    await until("cache disabled", () => document.querySelector('[aria-label="Preview requests"] summary')?.textContent?.includes("Bypass") === true);
    assert.match(await evaluate(view, () => document.querySelector("iframe")!.contentDocument!.querySelector("[data-cache-bypass]")!.textContent!), /Disable cache/);
    await evaluate(view, () => scrollTo(0, document.querySelector("[data-endpoint]")!.getBoundingClientRect().top + scrollY - 80));
    await capture("cache-bypass");
    await evaluate(view, () => document.querySelector("iframe")!.contentDocument!.querySelector<HTMLAnchorElement>('a[href="/examples/data"]')!.click());
    await until("data cache", () => document.querySelector("[data-endpoint] code")?.textContent === "/examples/data");
    const { before, after, scripts } = await evaluate(view, async () => {
      const frame = document.querySelector("iframe")!;
      const times = () => [...frame.contentDocument!.querySelectorAll("time")].map((item) => item.dateTime);
      const before = times();
      const loaded = new Promise<void>((done) => frame.addEventListener("load", () => done(), { once: true }));
      frame.contentDocument!.querySelector<HTMLAnchorElement>("a")!.click();
      await loaded;
      return { before, after: times(), scripts: frame.contentDocument!.scripts.length };
    });
    assert.equal(scripts, 0);
    assert.equal(before.length, 2);
    assert.equal(after.length, 2);
    assert.equal(after[0], before[0]);
    assert.notEqual(after[1], before[1]);
    await capture("cache-data");
    await view.cdp("Network.setCacheDisabled", { cacheDisabled: false });
    await view.cdp("Network.setCookie", { url: url(path), path, name, value: "not-for-display" });
    await open("/framework/cache");
    await until("cookie bypass", () => document.querySelector("iframe")?.contentDocument?.querySelector("[data-cache-bypass]")?.textContent?.includes("cookie") === true);
    assert.doesNotMatch(await evaluate(view, () => document.querySelector("iframe")!.contentDocument!.body.innerText), /not-for-display/);
  } finally {
    await view.cdp("Network.setCacheDisabled", { cacheDisabled: false });
    await view.cdp("Network.deleteCookies", { name, path, url: url(path) });
  }
  console.log("Cache bypass and independent public data with browser caching disabled passed");
}

async function manual() {
  await viewport(view, 1440);
  await open("/components/tabs");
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
      for (const path of ["/framework", "/components/tabs"]) {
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
  await open("/framework/rendering");
  await settle(view);
  const preview = await evaluate(view, () => {
    const example = document.querySelector('[data-endpoint="/examples/stream"]')!;
    const selected = example.querySelector<HTMLButtonElement>('[role="tab"][aria-selected=true]')!;
    selected.focus();
    return {
      tabs: [...example.querySelectorAll('[role="tab"]')].map((el) => el.textContent),
      selected: selected.textContent,
      source: example.querySelector("pre")?.textContent?.includes("async function*"),
      hasFrame: !!example.querySelector("iframe"),
    };
  });
  assert.deepEqual(preview, { tabs: ["Source", "Config"], selected: "Source", source: true, hasFrame: false });
  await view.press("ArrowLeft");
  assert.equal(await evaluate(view, () => document.activeElement?.textContent), "Config");
  await view.press("Enter");
  await until("static config", () => document.querySelector('[data-endpoint="/examples/stream"] pre')?.textContent?.includes("timeout: 4000") === true);
  await capture("static-host");
  await open("/framework");
  await until("static starter", () => document.querySelector("iframe")?.contentDocument?.querySelector("#total")?.textContent === "0");
  await evaluate(view, () => document.querySelector("iframe")!.contentDocument!.querySelector<HTMLButtonElement>("[aria-controls=total]")!.click());
  await until("static interaction", () => document.querySelector('[aria-label="Island signals"] td:nth-child(3)')?.textContent === "1");
  console.log("Static starter, script-free HTML, server-only fallback, source and config passed");
}

try {
  await viewport(view);
  const manifest = await Bun.file("packages/docs/dist/manifest.json").json();
  await earlyCounter();
  if (manifest.server) {
    await coldLoads();
    await docsShell();
    await hoverFallback();
    await calendarPreviews();
    await noScript();
    await counters();
    await navigation();
    await searchAndFragments();
    await guides();
    await card();
    await network();
    await privateCache();
    await toolsMotion();
    await manual();
    await layout();
  } else await staticHost();
  await deferredSections();
  await standalonePreview();
  await checkSections(view, server.url, !manifest.server);
} finally {
  view.close();
  await server.stop(true);
}
