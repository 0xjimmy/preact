import assert from "node:assert/strict";
import { browser, evaluate, results, screenshot, selection, serve, settle, unnamedControls, viewport } from "./browser";
import { families, type FamilySlug } from "../packages/docs/src/pages/charts/contract";

const keyboard: Record<FamilySlug, [string, string]> = {
  trends: ["#line input[type=range]", "ArrowLeft"],
  comparison: ["#stacked [data-slot=toggle-group-item]:last-child", "Enter"],
  targets: ["#bullet [role=slider]", "ArrowRight"],
  composition: ["#donut li button", "Enter"],
  distributions: ["#histogram select", "ArrowDown"],
  relationships: ["#scatter select", "ArrowDown"],
  "time-grids": ["#heatmap svg", "ArrowRight"],
  flows: ["#funnel select", "ArrowDown"],
  geography: ["#choropleth select", "ArrowDown"],
  markets: ["#panes [role=slider]", "ArrowLeft"],
  interaction: ["#brush [data-edge]", "ArrowRight"],
  spatial: ["#surface svg", "ArrowRight"],
  sparklines: ["#bar input[type=range]", "ArrowRight"],
};
const directory = results + "/charts";
const routes = [["", "Charts"], ...families].filter(([slug]) => !selection.length || selection.includes(slug || "overview"));
assert(routes.length);
const page = await browser();
const server = serve("packages/docs/dist/public");
const report = [];
const issues: string[] = [];
try {
  for (const [slug, name] of routes) {
    const path = "/charts" + (slug ? "/" + slug : "");
    const captures = [];
    for (const width of [390, 1024]) {
      for (const theme of ["light", "dark"]) {
        await viewport(page, width, theme);
        await page.navigate(new URL(path, server.url).href);
        await evaluate(page, async () => {
          await document.fonts.ready;
        });
        await settle(page);
        const sample = await evaluate(page, () => {
          const cards = [...document.querySelectorAll<HTMLElement>("[data-chart-example],[data-chart-family]")];
          return {
            width: document.documentElement.scrollWidth,
            theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
            hydrateMs: performance.getEntriesByName("docs:hydrate")[0]?.duration,
            nodes: document.querySelectorAll("main *").length,
            htmlBytes: (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming).decodedBodySize,
            scripts: (performance.getEntriesByType("resource") as PerformanceResourceTiming[]).filter((r) => r.initiatorType === "script").map((r) => r.decodedBodySize),
            cards: cards.map((card) => ({
              id: card.id || card.dataset["chartFamily"],
              nodes: card.querySelectorAll("*").length,
              svg: card.querySelectorAll("[data-slot=chart-surface] svg").length,
              overflow: card.scrollWidth > card.clientWidth + 1,
              invalid: /NaN|Infinity/.test(card.innerHTML),
            })),
          };
        });
        const key = [slug || "overview", width, theme].join("-");
        const unnamed = await unnamedControls(page);
        const invalid = sample.cards.filter((c) => c.invalid || c.overflow || !c.svg);
        if (sample.width > width || sample.theme !== theme || sample.hydrateMs == null || invalid.length || unnamed.length || sample.cards.length !== (slug ? 6 : families.length))
          issues.push(key + " " + JSON.stringify({ invalid, unnamed, sample }));
        const file = key + ".png";
        await Bun.write(directory + "/" + file, await screenshot(page, "main"));
        captures.push({ file, ...sample });
        await evaluate(page, () => {
          document.documentElement.dir = "rtl";
        });
        await settle(page);
        if (await evaluate(page, () => document.documentElement.scrollWidth > innerWidth)) issues.push(key + " RTL overflow");
      }
    }
    await evaluate(page, () => {
      document.documentElement.dir = "ltr";
    });
    const controls = await evaluate(page, async () => {
      const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      const editor = [...document.querySelectorAll("fieldset")].find((el) => el.querySelector("legend")?.textContent === "Chart settings")!;
      const [, palette, style] = editor.querySelectorAll("select");
      const root = editor.parentElement!;
      const vars = () => ["--chart-1", "--plot-stroke", "--plot-grid", "--plot-duration"].map((key) => getComputedStyle(root).getPropertyValue(key));
      const before = vars();
      const cards = [...document.querySelectorAll<HTMLElement>("[data-chart-example]")];
      let mutations = 0;
      const observer = new MutationObserver((records) => {
        mutations += records.length;
      });
      const config = { subtree: true, attributes: true, childList: true, characterData: true };
      for (const card of document.querySelectorAll("[data-chart-example],[data-chart-family]")) observer.observe(card, config);
      palette!.value = "Mono";
      style!.value = "Bold";
      for (const el of [palette, style]) el!.dispatchEvent(new Event("change", { bubbles: true }));
      const grid = [...editor.querySelectorAll("label")].some((label) => label.textContent?.trim() === "Grid");
      for (const input of editor.querySelectorAll<HTMLInputElement>(":scope > div input[type=checkbox]")) input.click();
      await frame();
      const after = vars();
      palette!.value = "Custom";
      palette!.dispatchEvent(new Event("change", { bubbles: true }));
      await frame();
      const picker = editor.querySelector<HTMLInputElement>("input[type=color]")!;
      picker.value = "#ba1292";
      picker.dispatchEvent(new Event("input", { bubbles: true }));
      await frame();
      const custom = vars()[0];
      observer.disconnect();
      editor.querySelector("button")!.click();
      await frame();
      const reset = vars();
      const editorMutations = mutations;
      mutations = 0;
      if (cards[1]) observer.observe(cards[1], config);
      const button = (card: HTMLElement, i: number) => card.querySelectorAll("footer button")[i] as HTMLButtonElement;
      if (cards.length) {
        button(cards[0]!, 0).click();
        await frame();
        observer.disconnect();
        button(cards[0]!, 0).click();
        await frame();
      }
      for (const card of cards) button(card, 0).click();
      await frame();
      const tables = cards.map((card) => card.querySelectorAll("tbody tr").length);
      for (const card of cards) button(card, 1).click();
      await frame();
      const code = cards.map((card) => card.querySelector("footer code")?.textContent?.includes("@/components/ui/charts/") ?? false);
      return { grid, before, after, reset, custom, editorMutations, siblingMutations: mutations, tables, code };
    });
    if (
      controls.before.slice(0, controls.grid ? 3 : 2).some((v, i) => v === controls.after[i]) ||
      Number.parseFloat(controls.after[3]!) !== 0 ||
      controls.before.join() !== controls.reset.join() ||
      controls.custom !== "#ba1292" ||
      controls.editorMutations ||
      controls.siblingMutations ||
      controls.tables.includes(0) ||
      controls.code.includes(false)
    )
      issues.push(path + " " + JSON.stringify(controls));
    if (slug) {
      const [selector, key] = keyboard[slug as FamilySlug];
      const value = () =>
        evaluate(
          page,
          (selector) => {
            const el = document.querySelector<HTMLInputElement>(selector);
            if (!el) return null;
            el.focus();
            return el.getAttribute("aria-valuenow") ?? el.getAttribute("aria-pressed") ?? el.value;
          },
          selector,
        );
      const a = await value();
      await page.press(key);
      await settle(page);
      if (a == null || a === (await value())) issues.push(path + " keyboard " + selector);
    }
    if (!slug) {
      for (const [id] of families) {
        const selector = '[data-chart-family="' + id + '"] [data-slot=chart-surface]';
        const points = await evaluate(
          page,
          (selector) => {
            const surface = document.querySelector(selector)!;
            surface.scrollIntoView({ block: "center", behavior: "instant" });
            const box = surface.querySelector("svg")!.getBoundingClientRect();
            // Sample painted marks, including the curved sectors of the donut and wind rose.
            const hits = new Map<string, { x: number; y: number }>();
            if (surface.querySelector("desc")) {
              for (let y = box.top + 4; y < box.bottom; y += 6)
                for (let x = box.left + 4; x < box.right; x += 6) {
                  let el = document.elementFromPoint(x, y);
                  while (el && surface.contains(el)) {
                    const label = el.querySelector(":scope > desc")?.textContent;
                    if (label) {
                      hits.set(label, { x, y });
                      break;
                    }
                    el = el.parentElement;
                  }
                }
              return [...hits.values()];
            }
            return [0.26, 0.74].map((t) => ({ x: box.left + t * box.width, y: box.top + box.height * 0.45 }));
          },
          selector,
        );
        assert(points.length >= 2, id + " needs two reachable marks");
        const read = async (point: { x: number; y: number }) => {
          await page.cdp("Input.dispatchMouseEvent", { type: "mouseMoved", ...point });
          await settle(page);
          return evaluate(page, (selector) => document.querySelector(selector + " [data-slot=chart-tooltip]")?.textContent, selector);
        };
        const guideVisible = () =>
          evaluate(
            page,
            (selector) => {
              const guide = document.querySelector(selector + " [data-chart-guide]");
              return guide && getComputedStyle(guide).visibility === "visible";
            },
            selector,
          );
        const first = await read(points[0]!);
        const second = await read(points[Math.floor(points.length / 2)]!);
        assert(first && second && first !== second, id + " hover " + JSON.stringify([first, second]));
        assert.notEqual(await guideVisible(), false, id + " guide on hover");
        assert.equal(await read({ x: 1, y: 1 }), "", id + " clears on exit");
        assert.notEqual(await guideVisible(), true, id + " idle guide");
      }
    }
    report.push({ name, path, captures, controls });
    console.log(path, captures[2]?.nodes + " nodes", controls.editorMutations + " card mutations on style change");
  }
} finally {
  page.close();
  server.stop(true);
  await Bun.write(directory + "/report.json", JSON.stringify({ issues, report }, null, 2));
  await Bun.write(
    directory + "/index.html",
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Chart workshop</title>
<style>body{font:16px system-ui;margin:2rem;color:#202022}nav{display:flex;gap:1rem;flex-wrap:wrap}a{color:inherit}section{display:grid;grid-template-columns:390fr 390fr 1024fr 1024fr;gap:12px}img{width:100%;border:1px solid #ddd}figure{margin:0}figcaption{margin-bottom:8px}@media(max-width:800px){section{grid-template-columns:1fr 1fr}}</style>
<h1>Chart workshop</h1><p>Open a capture to inspect the original size. The report records one local run per layout.</p><nav>${report.map((r) => '<a href="#' + r.path + '">' + r.name + "</a>").join("")}<a href="report.json">Report</a></nav>
${report.map((r) => '<h2 id="' + r.path + '">' + r.name + "</h2><section>" + r.captures.map((c) => "<figure><figcaption>" + c.width + "px · " + c.theme + '</figcaption><a href="' + c.file + '"><img loading="lazy" alt="' + r.name + " " + c.theme + '" src="' + c.file + '"></a></figure>').join("") + "</section>").join("")}`,
  );
}
assert.deepEqual(issues, []);
