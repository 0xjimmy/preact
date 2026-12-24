import assert from "node:assert/strict";
import { browser, evaluate, results, screenshot, serve, settle, viewport } from "./browser";

const page = await browser();
const server = serve("packages/docs/dist/public");
const dashboard = '[data-slot=card]:has([aria-label="Visitor period"])';

async function open(path: string) {
  await page.navigate(new URL(path, server.url).href);
  await evaluate(page, async () => {
    await document.fonts.ready;
  });
  await settle(page);
}

async function choose(index: number) {
  return evaluate(
    page,
    async (index) => {
      const table = document.querySelector("table")!;
      const records: MutationRecord[] = [];
      const observer = new MutationObserver((changes) => records.push(...changes));
      observer.observe(table, { childList: true, attributes: true, subtree: true, characterData: true });
      const buttons = document.querySelectorAll<HTMLButtonElement>('[aria-label="Visitor period"] button');
      buttons[index]!.click();
      await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
      observer.disconnect();
      const plot = document.querySelector('[data-slot="layer-plot"] [role="slider"]')!;
      const days = (Number(plot.getAttribute("aria-valuemax")) - Number(plot.getAttribute("aria-valuemin"))) / 86400000 + 1;
      return { days, active: buttons[index]!.getAttribute("aria-pressed"), sameTable: table === document.querySelector("table"), changes: records.length };
    },
    index,
  );
}

try {
  for (const width of [390, 1024]) {
    for (const theme of ["light", "dark"]) {
      await viewport(page, width, theme);
      await open("/view/new-york-v4/dashboard-01");
      for (const [index, days] of [
        [2, 7],
        [1, 30],
        [0, 90],
      ] as const) {
        assert.deepEqual(await choose(index), { days, active: "true", sameTable: true, changes: 0 });
      }
      for (const [name, path, selector] of [
        ["dashboard", "", dashboard],
        ["power", "/", "[data-slot=card]:has([data-slot=comparison-chart])"],
        ["chart", "/components/chart", "[data-slot=chart]"],
        ["regions", "/charts/geography", "[data-chart-example]:has([data-slot=native-select-control])"],
      ] as const) {
        if (path) await open(path);
        const overflow = await evaluate(
          page,
          (selector) => {
            const el = document.querySelector(selector)!;
            el.scrollIntoView({ block: "center", behavior: "instant" });
            return el.scrollWidth - el.clientWidth;
          },
          selector,
        );
        assert(overflow < 2, name + " overflows by " + overflow + "px");
        await Bun.write(results + "/charts/embed-" + name + "-" + width + "-" + theme + ".png", await screenshot(page, selector));
      }
      const select = "[data-chart-example] select[aria-label^=Inspect]";
      await evaluate(page, (selector) => document.querySelector<HTMLSelectElement>(selector)!.focus(), select);
      await page.press("End");
      await settle(page);
      assert(
        await evaluate(
          page,
          (selector) => {
            const list = document.querySelector<HTMLSelectElement>(selector)!;
            return list.selectedIndex === list.options.length - 1 && !!list.value;
          },
          select,
        ),
      );
      console.log(width, theme, "periods 7/30/90, no table changes, fits cards, native keyboard selection");
    }
  }
} finally {
  server.stop(true);
  page.close();
}
