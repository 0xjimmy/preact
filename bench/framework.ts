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
  const module = before.result.find(
    (file) => file.url.startsWith(url("/assets/")) && file.functions.some((fn) => fn.functionName && fn.ranges[0]!.count >= 4 && file.functions.length < 6),
  );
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
  assert.ok(counter, "Counter function was absent from the production coverage report: " + module?.url);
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
  await evaluate(view, () => document.querySelector<HTMLButtonElement>("article section button")!.click());
  await until("inspect HTML", () => document.querySelector("article")?.textContent?.includes("Original HTML") === true);
  await capture("response");
  console.log("Docs guides, response inspector and narrow layouts passed");
}

try {
  await viewport(view);
  await noScript();
  await counters();
  await navigation();
  await searchAndFragments();
  await guides();
} finally {
  view.close();
  await server.stop(true);
}
