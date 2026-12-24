import { exercise } from "./scenarios";
import { scenarios, checkKind } from "../packages/docs/bench/actions";
import { mkdtempDisposableSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import { cpus } from "node:os";
import { sources as collect } from "../scripts/registry";
import registry from "../packages/ui/registry.json";
import type { Name } from "../packages/docs/bench/fixtures";
import { metrics, unnamedControls, browser, endpoint, evaluate, flags, results, screenshot, selection, serve, settle, viewport } from "./browser";

const compositions: Partial<Record<Name, string[]>> = {
  field: ["field", "input", "textarea", "native-select", "label", "button"],
  "button-group": ["button", "button-group", "badge", "spinner", "kbd"],
  card: ["card", "empty", "separator", "aspect-ratio", "skeleton"],
};

const selectors = {
  "time-picker": ["button", "button"],
  carousel: ["[data-slot=carousel-next]", "[data-slot=carousel-previous]"],
  field: ["button", "button"],
  "button-group": ["button", "button"],
  card: ["button", "button"],
  avatar: ["button", "button"],
  progress: ["button", "button"],
  "copy-button": ["button", "button"],
  slider: ["input", "input"],
  "radio-group": ['input[value="Billing"]', 'input[value="Account"]'],
  "toggle-group": ['button[data-case="Billing"]', 'button[data-case="Account"]'],
  checkbox: ["input", "input"],
  toggle: ["button", "button"],
  collapsible: ["summary", "summary"],
  accordion: ["summary", "summary"],
  alert: ["button", "button"],
  switch: ["input", "input"],
  tabs: ["[role=tab]:nth-child(2)", "[role=tab]:first-child"],
  "alert-dialog": ["button", "dialog button"],
} satisfies Record<Name, string[]>;
const names = registry.map((item) => item.name);
function repeated(name: string): name is Name {
  return Object.hasOwn(selectors, name);
}
assert.deepEqual([...Object.keys(selectors), ...scenarios.keys()].sort(), [...names].sort(), "Assign exactly one scenario per registry entry");
for (const arg of selection) assert(names.includes(arg), "Unknown fixture " + arg);
const revision = (await Bun.$`git rev-parse --short HEAD`.text()).trim();
const axe = flags.axe ? await Bun.file(Bun.resolveSync("axe-core/axe.min.js", import.meta.dir)).text() : null;
using build = mkdtempDisposableSync(resolve("node_modules/bench-"));
await Bun.$`bun run --cwd packages/docs bench/build.ts ${build.path}`;
const page = await browser();
const environment = { chromium: (await page.cdp<{ product: string }>("Browser.getVersion")).product.split("/")[1], cpu: cpus()[0]?.model, platform: process.platform };

const server = serve(build.path, true);
async function load(name: string, clean = false) {
  await viewport(page);
  await page.navigate(server.url + "?auto&name=" + name + (clean ? "&clean" : ""));
  await evaluate(page, async () => {
    for (let i = 0; i < 100 && !window.lab; i++) await new Promise((resolve) => setTimeout(resolve, 20));
  });
  assert.equal(await evaluate(page, () => window.lab?.name()), name, "Inspector did not mount " + name);
  if (name === "copy-button")
    await evaluate(page, () => {
      let attempts = 0;
      Object.defineProperty(navigator, "clipboard", {
        value: {
          async writeText(text: string) {
            if (text !== "Sample" || ++attempts % 2 === 0) throw Error("Clipboard denied");
          },
        },
      });
    });
  if (name === "avatar") await page.evaluate('document.querySelector("#stage img").decode()');
  await settle(page);
  if (name === "block-preview") {
    await evaluate(page, async () => {
      const frame = document.querySelector("iframe")!;
      frame.loading = "eager";
      for (let i = 0; i < 100; i++) {
        if (frame.contentDocument?.querySelector("main form")) return;
        await new Promise((resolve) => setTimeout(resolve, 25));
      }
      throw Error("Block preview did not load");
    });
  }
}

type Finding = { rule: string; impact: string; nodes: string[][]; help: string };
async function scan() {
  if (!axe) {
    return (await unnamedControls(page)).map((role) => ({ rule: "unnamed-" + role, impact: "serious", nodes: [], help: "Supply an accessible name" }));
  }
  return page.evaluate<Finding[]>(`axe.run("#stage").then(result => result.violations.map(v => ({
    rule:v.id,impact:v.impact,nodes:v.nodes.map(n => n.target),help:v.helpUrl
  })))`);
}

async function inspect(name: string) {
  await load(name);
  const read = <T>(selector: string, fn: (el: HTMLElement) => T) =>
    page.evaluate<Awaited<T>>(`(${fn})(document.querySelector("#stage").querySelector(${JSON.stringify(selector)}))`);
  const all = <T>(selector: string, fn: (els: HTMLElement[]) => T) =>
    page.evaluate<Awaited<T>>(`(${fn})(Array.from(document.querySelector("#stage").querySelectorAll(${JSON.stringify(selector)})))`);
  const count = (selector: string) => all(selector, (els) => els.length);
  const text = (selector: string) => read(selector, (el) => el.textContent);
  const value = (selector: string) => read(selector, (el) => (el as HTMLInputElement).value);
  const attr = (selector: string, key: string) =>
    page.evaluate<string | null>(`document.querySelector(${JSON.stringify("#stage " + selector)}).getAttribute(${JSON.stringify(key)})`);
  const visible = (selector: string) => read(selector, (el) => !!el?.checkVisibility({ visibilityProperty: true }));
  const hit = async (selector: string) => {
    await read(selector, (el) => el.scrollIntoView({ block: "nearest" }));
    await page.click("#stage " + selector, { timeout: 4000 });
    await settle(page);
  };
  const key = async (key: string, selector?: string) => {
    if (selector) await read(selector, (el) => el.focus());
    await page.press(key);
    await settle(page);
  };
  const bind = async (mode: string) => {
    await evaluate(page, (mode) => window.lab.binding(mode), mode);
    await settle(page);
  };
  const until = async (test: () => boolean) => {
    const deadline = performance.now() + 4000;
    while (!(await evaluate(page, test))) {
      assert(performance.now() < deadline, "Timeout waiting for " + test);
      await Bun.sleep(25);
    }
  };
  const images: Record<string, string> = {};
  async function capture(state: string) {
    // Wait for the responsive layout before checking the captured state.
    const png = await screenshot(page, "#stage");
    assert(
      await evaluate(page, () => {
        const el = document.querySelector("#stage")!;
        return el.scrollWidth <= el.clientWidth;
      }),
      state + " overflow",
    );
    if (name === "field") {
      const boxes = await all("input, textarea, select", (controls) =>
        controls.map((control) => {
          const rect = control.getBoundingClientRect();
          const label = control.closest("label")!;
          const text = document.createRange();
          text.selectNodeContents(label.firstChild!);
          return { left: rect.left, width: rect.width, gap: rect.top - text.getBoundingClientRect().bottom };
        }),
      );
      assert.equal(boxes.length, 3);
      assert(
        boxes.every((box) => box.width > 0 && box.left === boxes[0]!.left && box.width === boxes[0]!.width && box.gap >= 4),
        state + " field alignment or label gap " + JSON.stringify(boxes),
      );
    }
    const file = name + "-" + state + ".png";
    images[state] = new Bun.CryptoHasher("sha256").update(png).digest("hex");
    await Bun.write(results + "/" + file, png);
    if (flags.save) await Bun.write(results + "/baseline/" + file, png);
  }
  await capture("initial");
  const mount = await evaluate(page, () => window.lab.snapshot());
  assert(mount.renders.length, "Render hook missed mount");
  const nodes = await count("article *");
  if (axe)
    await page.evaluate(`(() => {
${axe}
})()`);
  // Check that the chosen audit detects an unnamed button before trusting the results.
  if (name === names.find((n) => !selection.length || selection.includes(n))) {
    await evaluate(page, () => document.querySelector<HTMLElement>("#stage")!.append(document.createElement("button")));
    await settle(page);
    assert(
      (await scan()).some((v) => v.rule === (axe ? "button-name" : "unnamed-button")),
      "Audit missed the unnamed control",
    );
    await evaluate(page, () => document.querySelector<HTMLElement>("#stage")!.lastElementChild!.remove());
  }
  const violations = { light: await scan(), active: [] as Awaited<ReturnType<typeof scan>>, dark: [] as Awaited<ReturnType<typeof scan>> };
  const trace = async (action: string, run: () => Promise<void>) => {
    await evaluate(page, (label) => window.lab.begin(label), action);
    await run();
    return evaluate(page, () => window.lab.snapshot());
  };
  const click = (index: number) => hit(selectors[name as Name][index]!);
  const first = repeated(name)
    ? await trace("activate", () => (name === "slider" ? key("ArrowRight", "input") : click(0)))
    : await trace(scenarios.get(name)!, () => exercise(page, name));
  if (["input", "textarea", "native-select", "input-group"].includes(name)) {
    assert(
      first.changes.some((change) => change.includes(".value changed")),
      "Missing native value trace for " + name,
    );
  }
  await capture("selected");
  violations.active = await scan();
  for (const [state, width, dark, rtl] of [
    ["desktop-dark", 1024, true, false],
    ["mobile-light", 390, false, false],
    ["mobile-dark", 390, true, false],
    ["mobile-dark-rtl", 390, true, true],
  ] as const) {
    if (state === "mobile-light") await viewport(page, width);
    await evaluate(
      page,
      (dark, rtl) => {
        document.documentElement.classList.toggle("dark", dark);
        if (rtl) document.querySelector("#stage")!.setAttribute("dir", "rtl");
      },
      dark,
      rtl,
    );
    await capture(state);
  }
  violations.dark = await scan();
  const traces = [first];
  if (name === "chart-geography") {
    const before = await value("select");
    const move = await trace("next region", () => key("ArrowDown", "select"));
    assert.notEqual(await value("select"), before);
    assert((await text("[data-chart-reading]"))?.trim());
    assert.equal(move.renders.length, 0, "Selecting a region must only update the mark, select and reading");
    assert(!move.changes.some((change) => change.includes(" · d ") || change.includes(" / option")), "Map paths and options must stay in place");
    traces.push(move);
  }
  if (name === "chart-interaction") {
    const handle = "[data-edge='0']";
    const before = await attr(handle, "aria-valuenow");
    const move = await trace("move brush", () => key("ArrowRight", handle));
    assert.notEqual(await attr(handle, "aria-valuenow"), before);
    assert(!move.changes.some((change) => change.includes(" / polyline")), "Moving a brush must preserve the overview");
    traces.push(move);
  }
  if (name === "chart-trends") {
    const slider = "[data-slot=trend-chart] input[type=range]";
    const before = await text("[data-chart-reading]");
    const move = await trace("previous sample", () => key("ArrowLeft", slider));
    assert.notEqual(await text("[data-chart-reading]"), before);
    assert.equal(move.renders.length, 0, "Inspecting a sample must update only DOM bindings");
    assert(!move.changes.some((change) => change.includes(" / path")), "Inspecting a sample must leave path geometry alone");
    traces.push(move);
  }
  if (!repeated(name)) return { nodes, mount, traces, violations, images };
  switch (name) {
    case "time-picker": {
      const minutes = "[role=listbox][aria-label=Minutes]";
      await read(minutes, (el) => {
        el.scrollTop = 35 * el.firstElementChild!.clientHeight;
      });
      await until(() => document.querySelector<HTMLInputElement>("#stage input")?.value === "10:35");
      await hit("[aria-label=Period] button:last-child");
      assert.equal(await value("input"), "22:35");
      await key("ArrowDown", "[aria-label=Hours] [aria-selected=true]");
      assert.equal(await value("input"), "23:35");
      await key("Escape");
      assert(!(await visible(minutes)));
      await read("input", (el) => {
        (el as HTMLInputElement).value = "00:05";
        el.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await click(0);
      assert.deepEqual(await all("[role=option][aria-selected=true]", (els) => els.map((el) => el.textContent)), ["12", "05", "AM"]);
      break;
    }
    case "carousel": {
      await evaluate(page, () => document.querySelector<HTMLElement>("#stage")!.setAttribute("dir", "ltr"));
      await viewport(page, 1024, "light", "no-preference");
      await evaluate(page, () => window.lab.mount());
      await settle(page);
      const result = await evaluate(page, async () => {
        const el = document.querySelector("#stage")!;
        const viewport = el.querySelector<HTMLElement>("[data-slot=carousel-content]")!;
        const next = el.querySelector<HTMLButtonElement>("[data-slot=carousel-next]")!;
        for (let n = 0; n < 4; n++) {
          next.click();
          await new Promise((resolve) => setTimeout(resolve, 65));
        }
        await new Promise((resolve) => setTimeout(resolve, 350));
        return [viewport.hasAttribute("data-animating"), Math.round(viewport.lastElementChild!.getBoundingClientRect().left - viewport.getBoundingClientRect().left)];
      });
      assert.deepEqual(result, [false, 0], "Rapid clicks should reach slide five in one animation");
      break;
    }
    case "field": {
      assert.equal(await count("input:disabled, textarea:disabled, select:disabled"), 3);
      traces.push(await trace("enable", () => click(1)));
      assert.equal(await count("input:disabled, textarea:disabled, select:disabled"), 0);
      await hit("label");
      assert(await read("input", (el) => document.activeElement === el));
      await read("input", (el) => (el as HTMLInputElement).select());
      await page.type("Grace");
      await read("textarea", (el) => el.focus());
      await page.type("Review");
      await key("End", "select");
      assert.deepEqual(await all("input, textarea, select", (els) => els.map((el) => el.closest("label")?.firstChild?.textContent?.trim())), ["Name", "Notes", "Plan"]);
      assert.deepEqual(await read("form", (form) => Object.fromEntries(new FormData(form as HTMLFormElement))), { name: "Grace", notes: "Review", plan: "pro" });
      break;
    }
    case "button-group":
      assert.equal(await text('[data-slot="badge"]'), "Saving");
      assert(await visible("[role=status]"));
      assert(await read("button:disabled", (el) => el.textContent === "Cancel"));
      traces.push(await trace("space", () => key("Space")));
      assert.equal(await text('[data-slot="badge"]'), "Ready");
      assert(!(await visible('[data-slot="spinner"]')));
      break;
    case "card":
      assert.equal(await text("h2"), "Still empty");
      assert.equal(await count("[role=separator]"), 1);
      assert.equal(await read('[data-slot="skeleton"]', (el) => getComputedStyle(el).animationName), "none");
      assert(await read('[data-slot="aspect-ratio"]', (el) => Math.abs(el.clientWidth - el.clientHeight * 4) <= 2));
      await bind("heading");
      assert.equal(await attr("h2", "data-slot"), "card-title");
      break;
    case "avatar": {
      const image = "img";
      const fallback = '[data-slot="avatar-fallback"]';
      assert(await visible(fallback));
      assert(!(await visible(image)));
      traces.push(await trace("recover", () => click(1)));
      await read(image, (el) => (el as HTMLImageElement).decode());
      await until(() => !!document.querySelector("#stage img")?.checkVisibility());
      assert(!(await visible(fallback)));
      break;
    }
    case "copy-button": {
      const live = "[aria-live=polite]";
      const button = "button";
      assert.equal(await text(live), "Copied");
      assert.equal(await text(button), "Copied");
      assert(await read(button, (el) => el.hasAttribute("data-copied")));
      traces.push(await trace("denied", () => click(1)));
      assert.equal(await text(live), "Copy failed");
      assert.equal(await text(button), "Copy failed");
      assert(!(await read(button, (el) => el.hasAttribute("data-copied"))));
      await until(() => document.querySelector("#stage [aria-live]")?.textContent === "");
      assert.equal(await text(button), "Copy example");
      await bind("cancel");
      await hit(button);
      assert.equal(await text(live), "");
      await bind("icon");
      await hit(button);
      assert.equal(await text(live), "Copied");
      assert.equal(await attr(button, "aria-label"), "Copy value");
      assert.equal(await text(button), "");
      break;
    }
    case "progress": {
      const bar = "[role=progressbar]";
      assert.equal(await attr(bar, "aria-valuenow"), "75");
      traces.push(await trace("reverse", () => click(1)));
      assert.equal(await attr(bar, "aria-valuenow"), "25");
      const transform = () => read(".meter-fill", (el) => (el as HTMLElement).style.transform);
      for (const mode of ["plain", "empty", "signal"]) {
        await bind(mode);
        assert.equal(await transform(), mode === "plain" ? "translateX(-75%)" : mode === "empty" ? "translateX(-100%)" : "translateX(-50%)");
        if (mode === "plain") continue;
        await hit("button");
        assert.equal(await attr(bar, "aria-valuenow"), "30");
        assert.equal(await transform(), "translateX(-25%)");
      }
      break;
    }
    case "slider":
      assert.equal(await value("input"), "26");
      traces.push(await trace("home", () => key("Home")));
      assert.equal(await value("input"), "0");
      break;
    case "radio-group":
      assert.equal(await value(":checked"), "Billing");
      traces.push(await trace("label", () => hit("label")));
      assert.equal(await value(":checked"), "Account");
      assert(await all("input", (els) => els.at(-1)!.matches(":disabled")));
      break;
    case "toggle-group": {
      const active = "[aria-pressed=true]";
      assert.equal(await text(active), "Billing");
      traces.push(
        await trace("home", async () => {
          await key("Home");
          await key("Space");
        }),
      );
      assert.equal(await text(active), "Account");
      assert(await all("button", (els) => els.at(-1)!.matches(":disabled")));
      break;
    }
    case "accordion": {
      assert.equal(first.renders.length, 0);
      assert.equal(first.changes.length, 1);
      assert(await read("details", (el) => el.hasAttribute("open")));
      const second = await trace("switch item", async () => {
        await key("Tab");
        await key("Enter");
      });
      traces.push(second);
      assert.deepEqual(await all("details", (all) => all.map((el) => el.hasAttribute("open"))), [false, true, false]);
      assert.equal(second.changes.length, 2);
      const disabled = await trace("disabled", async () => {
        await key("Tab");
        await key("Space");
      });
      assert.equal(disabled.changes.length, 0);
      traces.push(disabled);
      break;
    }
    case "alert":
      assert.equal(await text('[data-slot="alert-description"]'), "Saved");
      assert(first.changes.some((s) => s.includes("text → Saved")));
      assert(!first.renders.some((s) => s.startsWith("Alert")));
      break;
    case "collapsible":
      assert(await visible("[data-slot=collapsible-content]"));
      traces.push(await trace("enter", () => key("Enter")));
      assert.equal(await count("details[open]"), 0);
      break;
    case "toggle":
      assert.equal(await attr("button", "aria-pressed"), "true");
      traces.push(await trace("space", () => key("Space")));
      assert.equal(await attr("button", "aria-pressed"), "false");
      assert.equal(await attr("button", "data-state"), "off");
      break;
    case "checkbox":
    case "switch":
      assert.equal(await count("input:checked"), 1);
      if (name === "switch") {
        assert(first.changes.some((s) => s.includes(".checked → true")));
        traces.push(await trace("space", () => key("Space")));
        assert.equal(await attr("input", "aria-checked"), "false");
      } else traces.push(await trace("label", () => hit("label")));
      assert.equal(await count("input:checked"), 0);
      break;
    case "tabs": {
      const selected = '[aria-selected="true"]';
      const panel = "[role=tabpanel]:not([hidden])";
      assert.equal(await text(selected), "Billing");
      assert.equal(await text(panel), "Billing settings");
      assert.equal(await attr(selected, "aria-controls"), await attr(panel, "id"));
      assert.equal(await attr(panel, "aria-labelledby"), await attr(selected, "id"));
      assert.equal(first.renders.length, 0, "Tab selection should update DOM bindings only");
      assert(!first.changes.some((s) => s.includes("Security")));
      traces.push(await trace("RTL next", () => key("ArrowLeft")));
      assert.equal(await evaluate(page, () => document.activeElement?.textContent), "Security");
      assert.equal(await text(selected), "Billing");
      await key("Enter");
      assert.equal(await text(panel), "Security settings");
      await key("Home");
      await key("Space");
      assert.equal(await text(panel), "Account settings");
      for (const mode of ["plain", "readonly", "writable"]) {
        await evaluate(page, (mode) => window.lab.control(mode), mode);
        await settle(page);
        assert.equal(await text(selected), "Account");
        await read("[role=tab]", (el) => el.focus());
        await key("ArrowDown");
        assert.equal(await evaluate(page, () => document.activeElement?.textContent), "Security");
        assert.equal(await text("output"), "Security");
        assert.equal(await text(selected), mode === "writable" ? "Security" : "Account");
        await hit("output + button");
        const current = mode === "readonly" ? "Security" : "Account";
        assert.equal(await text(selected), current);
        // Reuse the mounted parts with a new plain value or a different signal instance.
        const next = current === "Account" ? "Security" : "Account";
        await evaluate(page, ({ mode, next }) => window.lab.control(mode, next), { mode, next });
        await settle(page);
        assert.equal(await text(selected), next);
        assert.equal(await text(panel), next + " settings");
        assert.equal(await attr(selected, "tabindex"), "0");
        assert.equal(await attr(selected, "data-state"), "active");
      }
      break;
    }
    case "alert-dialog":
      assert(await visible("dialog[open]"));
      assert.equal(await evaluate(page, () => document.activeElement?.textContent), "Cancel");
      traces.push(await trace("escape", () => key("Escape")));
      assert.equal(await evaluate(page, () => document.activeElement?.textContent), "Delete draft");
      assert.equal(await count("dialog[open]"), 0);
      break;
  }
  if (name === "collapsible") {
    await bind("locked");
    const outer = "summary";
    const inner = "details details summary";
    assert.equal(await attr(outer, "aria-disabled"), "true");
    assert.equal(await read(outer, (el) => getComputedStyle(el).opacity), "0.5");
    assert.equal(await read(inner, (el) => getComputedStyle(el).opacity), "1");
    const blocked = await trace("disabled trigger", async () => {
      await hit("summary > span");
      await key("Enter", outer);
      await key("Space", outer);
    });
    assert.deepEqual(blocked.changes, [], "Disabled activation must not toggle even briefly");
    assert.equal(await text("output"), "");
    assert.equal(await count("details[open]"), 1);
    await hit(inner);
    assert.equal(await count("details[open]"), 2);
    await bind("unlocked");
    assert.equal(await attr(outer, "aria-disabled"), null);
    await key("Enter", outer);
    assert.equal(await text("output"), "false");
  }
  if (["slider", "radio-group", "toggle-group"].includes(name)) {
    const slider = name === "slider";
    const current = () => (slider ? value("input") : name === "radio-group" ? value(":checked") : text("[aria-pressed=true]"));
    const initial = slider ? "25" : "Account";
    const requested = slider ? "100" : "Billing";
    for (const mode of ["native", "plain", "readonly", "writable", "readonly"]) {
      await bind(mode);
      assert.equal(await current(), initial, name + " replacement " + mode);
      if (slider) await key("End", "input");
      else await hit(name === "radio-group" ? "label:nth-of-type(2)" : "[data-case=Billing]");
      assert.equal(await text("output"), requested);
      assert.equal(await current(), mode === "native" || mode === "writable" ? requested : initial, name + " " + mode);
      if (mode === "native") {
        if (name === "toggle-group") {
          await hit("[data-case=Billing]");
          assert.equal(await count("[aria-pressed=true]"), 0);
        } else {
          await read("form", (form) => (form as HTMLFormElement).reset());
          assert.equal(await current(), initial, name + " reset");
        }
      } else if (mode !== "plain") {
        await hit("#external");
        assert.equal(await current(), slider ? "45" : "Security");
        assert.equal(await text("output"), requested);
      }
    }
    if (slider) {
      await bind("range");
      const lower = "input:first-of-type",
        upper = "input:last-of-type";
      await key("End", lower);
      assert.equal(await value(lower), "80");
      assert.equal(await attr(upper, "aria-valuemin"), "80");
      await key("Home", lower);
      assert.equal(await attr(upper, "aria-valuemin"), "0");
      await key("Home", upper);
      assert.equal(await attr(lower, "aria-valuemax"), "0");
      assert.equal(await read("span", (el) => el.style.insetInlineEnd), "100%");
    } else if (name === "toggle-group") {
      await bind("multiple");
      await hit("[data-case=Billing]");
      assert.equal(await count("[aria-pressed=true]"), 2);
      await hit("[data-case=Account]");
      assert.equal(await current(), "Billing");
    }
  }
  if (["checkbox", "switch", "toggle", "collapsible", "alert-dialog"].includes(name)) {
    const active = "input:checked, [aria-pressed=true], details[open], dialog:modal";
    for (const mode of ["plain", "readonly", "writable"]) {
      if (name === "alert-dialog" && mode === "readonly") continue;
      await bind(mode);
      assert.equal(await count(active), 0, name + " should start inactive");
      await click(0);
      assert.equal(await text("output"), "true", name + " should request one change");
      assert.equal(await count(active), Number(mode === "writable"), name + " " + mode + " after click");
      // Dispatch directly so we can close an externally controlled modal.
      await read("#external", (el) => (el as HTMLButtonElement).click());
      await settle(page);
      assert.equal(await count(active), Number(mode === "readonly"), name + " " + mode + " after external update");
      assert.equal(await text("output"), "true", name + " should not echo an external change");
    }
  }
  if (name === "checkbox" || name === "switch") {
    await bind("native");
    const input = "input";
    assert(await read(input, (el) => el.matches(":checked")));
    await hit(input);
    assert(!(await read(input, (el) => el.matches(":checked"))));
    await read("form", (form) => (form as HTMLFormElement).reset());
    assert(await read(input, (el) => el.matches(":checked")), "Form reset must restore the initial checked state");
  }
  return { nodes, mount, traces, violations, images };
}

async function measure(name: string) {
  await load(name, true);
  await page.cdp("Performance.enable");
  if (!repeated(name)) {
    const before = await metrics(page);
    await exercise(page, name);
    const after = await metrics(page);
    return { framesPerAction: 0, taskMs: (after["TaskDuration"]! - before["TaskDuration"]!) * 1000 };
  }
  const actions = selectors[name];
  const modal = name === "alert-dialog";
  const cycle = (count: number) =>
    evaluate(
      page,
      async ({ actions, count, modal }) => {
        const samples = [];
        const frame = () => new Promise<number>((done) => requestAnimationFrame(done));
        await frame();
        for (let i = 0; i < count; i++) {
          const target = document.querySelector<HTMLElement>("#stage " + actions[i % 2])!;
          const start = performance.now();
          if (target instanceof HTMLInputElement && target.type === "range") {
            if (i % 2) target.stepDown();
            else target.stepUp();
            target.dispatchEvent(new Event("input", { bubbles: true }));
          } else target.click();
          await Promise.resolve();
          const sync = performance.now() - start;
          await frame();
          const nextFrame = performance.now() - start;
          if (modal) {
            // The native modal can open on the next frame. Verify it before the next click.
            await frame();
            if (document.querySelector("dialog")?.open !== (i % 2 === 0)) throw Error("Missed dialog transition");
          }
          samples.push({ sync, nextFrame });
        }
        return samples;
      },
      { actions, count, modal },
    );
  await cycle(10);
  const before = await metrics(page);
  const samples = await cycle(40);
  const after = await metrics(page);
  const delta = (key: string) => ((after[key]! - before[key]!) * 1000) / samples.length;
  function quantile(field: "sync" | "nextFrame", q: number) {
    return samples.map((s) => s[field]).sort((a, b) => a - b)[Math.ceil(q * samples.length) - 1]!;
  }
  const mount = await evaluate(page, () =>
    [1, 10, 100].map((count) => {
      window.lab.unmount();
      const start = performance.now();
      window.lab.mount(count);
      return { count, ms: performance.now() - start, nodes: document.querySelectorAll("#stage article *").length };
    }),
  );
  async function heap() {
    await evaluate(page, () => window.lab.unmount());
    await settle(page);
    await page.cdp("HeapProfiler.collectGarbage");
    return (await metrics(page))["JSHeapUsedSize"]!;
  }
  const initial = await heap();
  await evaluate(page, () => {
    for (let i = 0; i < 50; i++) window.lab.mount();
  });
  const heapDeltaBytes = (await heap()) - initial;
  await viewport(page, 1024, "light", "no-preference");
  const motion = await evaluate(
    page,
    async (actions) => {
      window.lab.mount();
      const frame = () => new Promise<number>((done) => requestAnimationFrame(done));
      await frame();
      const phases = [];
      for (const [index, selector] of actions.entries()) {
        let last = await frame();
        const start = last;
        const target = document.querySelector<HTMLElement>("#stage " + selector)!;
        if (target instanceof HTMLInputElement && target.type === "range") {
          if (index) target.stepDown();
          else target.stepUp();
          target.dispatchEvent(new Event("input", { bubbles: true }));
        } else target.click();
        let peakAnimations = 0;
        const gaps = [];
        do {
          const now = await frame();
          gaps.push(now - last);
          last = now;
          peakAnimations = Math.max(peakAnimations, document.getAnimations().length);
        } while (last - start < 500);
        phases.push({ peakAnimations, frames: gaps.length, worstGapMs: Math.max(...gaps), gapsOver25ms: gaps.filter((g) => g > 25).length });
      }
      return phases;
    },
    actions,
  );
  return {
    framesPerAction: modal ? 2 : 1,
    mount,
    heapDeltaBytes,
    motion,
    syncMedianMs: quantile("sync", 0.5),
    syncP95Ms: quantile("sync", 0.95),
    frameP95Ms: quantile("nextFrame", 0.95),
    taskMs: delta("TaskDuration"),
    scriptMs: delta("ScriptDuration"),
    layoutMs: delta("LayoutDuration"),
    styleMs: delta("RecalcStyleDuration"),
  };
}
const reports = [];
const failures: string[] = [];
let complete = false;
try {
  for (const name of names.filter((n) => !selection.length || selection.includes(n))) {
    console.log("Checking", name);
    try {
      const inspection = await inspect(name);
      const perf = await measure(name);
      const violations = Object.values(inspection.violations).flat();
      const first = inspection.traces[0]!;
      const counts = { nodes: inspection.nodes, renders: first.renders.length, updates: first.changes.length, violations: violations.length };
      const sources: Record<string, string> = {};
      for (const entry of (repeated(name) && compositions[name]) || [name]) {
        Object.assign(sources, collect(registry.find((item) => item.name === entry)!.file));
      }
      const files = Object.keys(sources);
      const sourceBytes = Object.values(sources).reduce((sum, s) => sum + Buffer.byteLength(s), 0);
      const kind = checkKind(name);
      const report = { kind, axe: !!axe, environment, revision, name, counts, files, sourceBytes, ...inspection, perf };
      reports.push(report);
      const json = JSON.stringify(report, null, 2) + "\n";
      const baseline = results + "/baseline/" + name + ".json";
      await Bun.write(results + "/" + name + ".json", json);
      console.log(
        name,
        JSON.stringify(counts),
        "task ms/" + kind,
        perf.taskMs.toFixed(3),
        violations.map((v) => v.rule),
      );
      if (violations.length) process.exitCode = 1;
      if (flags.save) await Bun.write(baseline, json);
      if (flags.compare) {
        const old = await Bun.file(baseline).json();
        assert.equal(old.kind ?? "interaction", kind, "Baseline uses a different check type");
        assert.equal(old.axe ?? true, !!axe, "Use the same accessibility mode as the baseline. Legacy baselines require --axe.");
        for (const [state, hash] of Object.entries(old.images)) {
          assert.equal(inspection.images[state], hash, "Review " + name + "-" + state + ".png in bench/results and baseline");
        }
        assert.deepEqual(environment, old.environment, "Different benchmark environment");
        for (const [key, value] of Object.entries(counts)) {
          console.log(key, old.counts[key], "→", value);
          if (value > old.counts[key]) process.exitCode = 1;
        }
        assert.deepEqual(
          inspection.traces.map((t) => t.action),
          old.traces.map((t: { action: string }) => t.action),
          "Scenario list changed",
        );
        for (const trace of inspection.traces) {
          const prior = old.traces.find((t: { action: string }) => t.action === trace.action);
          assert(prior, "New scenario, review baseline");
          for (const key of ["renders", "changes"] as const) {
            const remaining = [...prior[key]];
            for (const row of trace[key]) {
              const i = remaining.indexOf(row);
              if (i < 0) {
                console.error("Review new", trace.action, key, row);
                process.exitCode = 1;
              } else remaining.splice(i, 1);
            }
          }
        }
        if ((old.perf.framesPerAction ?? 1) === perf.framesPerAction) console.log("task ms/action (advisory)", old.perf.taskMs, "→", perf.taskMs);
        else console.log("Timing protocol changed. Capture a matching baseline before comparing task time.");
      }
    } catch (error) {
      console.error("Failed", name, error);
      failures.push(name);
      process.exitCode = 1;
    }
  }
  complete = failures.length === 0;
} finally {
  page.close();
  server.stop(true);
  await Bun.write(
    results + "/report.json",
    JSON.stringify({ revision, attached: !!endpoint, axe: !!axe, complete, passed: complete && !process.exitCode, failures, reports }, null, 2),
  );
}
