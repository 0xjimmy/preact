import assert from "node:assert/strict";
import { families } from "../packages/docs/src/pages/charts/contract";
import { browser, evaluate, results, selection, serve, settle, viewport } from "./browser";

const page = await browser();
const server = serve("packages/docs/dist/public");
const report: { selector: string; touch: boolean; hit: string; mark: string | null; keyboard: string[] }[] = [];
const issues: string[] = [];

// Hit a real mark when possible. Centering the SVG alone misses map regions and thin paths.
async function locate(selector: string) {
  return evaluate(
    page,
    (selector) => {
      const root = document.querySelector(selector)!;
      root.scrollIntoView({ block: "center", behavior: "instant" });
      const area = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.width * r.height;
      };
      const plot = [...root.querySelectorAll("svg")].sort((a, b) => area(b) - area(a))[0] ?? root;
      const targets = [...plot.querySelectorAll("[data-chart-mark],g:has(>desc),rect:has(>desc)"), ...plot.querySelectorAll("rect,circle"), plot];
      for (const el of targets) {
        const r = el.getBoundingClientRect();
        if (r.width < 3 || r.height < 3) continue;
        const x = Math.floor(r.left + r.width / 2),
          y = Math.floor(r.top + r.height / 2);
        const hit = document.elementFromPoint(x, y);
        if (hit && root.contains(hit) && (el === plot || el.contains(hit))) {
          const mark = hit.closest("[data-chart-mark]")?.getAttribute("data-chart-mark") ?? null;
          return { x, y, hit: hit.tagName, mark };
        }
      }
      throw new Error("No visible target in " + selector);
    },
    selector,
  );
}
async function input(selector: string, touch: boolean) {
  const { x, y, hit, mark } = await locate(selector);
  if (touch) {
    await page.cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 0, force: 1 }] });
    await page.cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } else {
    await page.cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
    await page.cdp("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", buttons: 1, clickCount: 1 });
    await page.cdp("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", buttons: 0, clickCount: 1 });
  }
  await settle(page);
  return { hit, mark };
}
function rings(selector: string) {
  return evaluate(
    page,
    (selector) => {
      const root = document.querySelector(selector)!;
      const elements = new Set([root, ...root.querySelectorAll("*"), document.activeElement!]);
      return [...elements]
        .filter((el) => {
          const style = getComputedStyle(el);
          const ring = style.getPropertyValue("--tw-ring-shadow");
          return (style.outlineStyle !== "none" && style.outlineWidth !== "0px") || (style.boxShadow !== "none" && /[1-9][0-9]*px/.test(ring));
        })
        .map((el) => el.tagName + " " + (el.getAttribute("aria-label") ?? el.getAttribute("data-slot") ?? ""));
    },
    selector,
  );
}
async function check(selector: string, touch: boolean) {
  const { hit, mark } = await input(selector, touch);
  const first = await rings(selector);
  if (first.length) issues.push(selector + " " + (touch ? "touch" : "mouse") + " " + first);
  if (selector === "#choropleth [data-slot=chart-surface]") {
    if (!touch) await page.cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1, y: 1 });
    await settle(page);
    const selected = await evaluate(page, () => document.querySelector<HTMLSelectElement>("#choropleth select")!.value);
    if (!mark || selected !== mark) issues.push("Map did not select region " + mark + ", selected " + selected);
  }
  let keyboard: string[] = [];
  if (!touch) {
    await page.press("Escape");
    await settle(page);
    keyboard = await rings(selector);
    const focused = await evaluate(page, () => document.activeElement !== document.body);
    if (focused && !keyboard.length) issues.push(selector + " lost keyboard focus ring");
    if (selector === "#choropleth [data-slot=chart-surface]") {
      assert(focused && keyboard.length, "The selected map must retain keyboard focus");
      assert.equal(await evaluate(page, () => document.querySelector<HTMLSelectElement>("#choropleth select")!.value), "", "Escape must clear the map pin");
    }
    await input(selector, false);
    const repeat = await rings(selector);
    if (repeat.length) issues.push(selector + " click after keyboard " + repeat);
  }
  report.push({ selector, touch, hit, mark, keyboard });
}
try {
  for (const touch of [false, true]) {
    await viewport(page, touch ? 390 : 1024, touch ? "light" : "dark");
    await page.cdp("Emulation.setTouchEmulationEnabled", { enabled: touch, maxTouchPoints: 2 });
    for (const [slug] of families) {
      if (selection.length && !selection.includes(slug)) continue;
      await page.navigate(new URL("/charts/" + slug, server.url).href);
      await evaluate(page, async () => {
        await document.fonts.ready;
      });
      await settle(page);
      const ids = await evaluate(page, () => Array.from(document.querySelectorAll("[data-chart-example]"), (card) => card.id));
      assert.equal(ids.length, 6, slug);
      for (const id of ids) await check("#" + id + " [data-slot=chart-surface]", touch);
      if (slug === "geography") await check("#choropleth footer button", touch);
    }
    await page.navigate(new URL("/components/accordion", server.url).href);
    await settle(page);
    await check("main [data-slot=accordion-trigger]", touch);
  }
  assert.deepEqual(issues, []);
  console.log("Verified", report.length, "pointer targets across mouse and touch.");
} finally {
  await Bun.write(results + "/charts/focus.json", JSON.stringify({ issues, report }, null, 2));
  server.stop(true);
  page.close();
}
