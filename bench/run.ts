import { chromium, type Page } from "playwright-core";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cpus } from "node:os";
import type { Name } from "../showcase/bench/fixtures";
import type axe from "axe-core";

const selectors = {
  avatar: ["button", "button"], progress: ["button", "button"], "copy-button": ["button", "button"],
  slider: ["input", "input"],
  "radio-group": ['input[value="Billing"]', 'input[value="Account"]'],
  "toggle-group": ['button[data-case="Billing"]', 'button[data-case="Account"]'],
  checkbox: ["input", "input"], toggle: ["button", "button"], collapsible: ["summary","summary"],
  accordion: ["summary", "summary"], alert: ["button", "button"], switch: ["input", "input"],
  tabs: ['[role=tab]:nth-child(2)', '[role=tab]:first-child'], "alert-dialog": ["button", "dialog button"],
} satisfies Record<Name, string[]>;
const args = process.argv.slice(2);
const names = Object.keys(selectors) as Name[];
const selection = args.filter(a => !a.startsWith("--"));
for (const arg of args) assert([...names,"--all","--save","--compare"].includes(arg), "Unknown option " + arg);
assert(!(args.includes("--save") && args.includes("--compare")));
const browser = await chromium.launch({ executablePath: process.env["CHROME_PATH"] || "/usr/bin/chromium" });
const environment = { chromium: browser.version(), cpu: cpus()[0]?.model, platform: process.platform };
const require = createRequire(import.meta.url);
const results = "bench/results";
mkdirSync(results + "/baseline", {recursive:true});
const revision = execSync("git rev-parse --short HEAD").toString().trim();

async function load(name: Name, clean = false) {
  const page = await browser.newPage({viewport:{width:1024,height:720}, reducedMotion: "reduce"});
  page.setDefaultTimeout(4000);
  page.on("pageerror", error => { console.error(error); process.exitCode = 1; });
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== "http://localhost" || !/^\/(bench.html|assets\/[\w.-]+\.js)$/.test(url.pathname)) return route.abort();
    return route.fulfill({path: "showcase/dist-bench" + url.pathname});
  });
  await page.goto("http://localhost/bench.html?auto&name=" + name + (clean ? "&clean" : ""));
  await page.waitForFunction(() => Boolean(window.lab));
  if (name === "copy-button") await page.evaluate(() => {
    let attempts = 0;
    Object.defineProperty(navigator, "clipboard", {value: {
      async writeText(text: string) {
        if (text !== "Sample" || ++attempts % 2 === 0) throw Error("Clipboard denied");
      },
    }});
  });
  if (name === "avatar") await page.locator("#stage img").evaluate(el => (el as HTMLImageElement).decode());
  await settle(page);
  return page;
}
async function settle(page: Page) {
  await page.evaluate(() => new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
}
async function scan(page: Page) {
  return page.evaluate(async () => {
    const result = await (window as unknown as Window & {axe:typeof axe}).axe.run("#stage");
    return result.violations.map(v => ({rule:v.id, impact:v.impact, nodes:v.nodes.map(n => n.target), help:v.helpUrl}));
  });
}
async function inspect(name: Name) {
  const page = await load(name);
  const stage = page.locator("#stage");
  const images: Record<string,string> = {};
  async function capture(state: string) {
    const file = name + "-" + state + ".png";
    const png = await stage.screenshot({animations:"disabled"});
    images[state] = createHash("sha256").update(png).digest("hex");
    writeFileSync(results + "/" + file, png);
    if (args.includes("--save")) writeFileSync(results + "/baseline/" + file, png);
  }
  await capture("initial");
  const mount = await page.evaluate(() => window.lab.snapshot());
  assert(mount.renders.length, "Render hook missed mount");
  const nodes = await stage.locator("article *").count();
  await page.addScriptTag({path: require.resolve("axe-core/axe.min.js")});
  // Negative control. Prove that axe sees the scoped fixture before trusting a clean result.
  if (name === (selection[0] ?? names[0])) {
    await stage.evaluate(el => el.append(document.createElement("button")));
    assert((await scan(page)).some(v => v.rule === "button-name"), "axe missed the unnamed control");
    await stage.evaluate(el => el.lastElementChild!.remove());
  }
  const violations = {light: await scan(page), active: [] as Awaited<ReturnType<typeof scan>>, dark: [] as Awaited<ReturnType<typeof scan>>};
  const trace = async (action:string, run:()=>Promise<void>) => {
    await page.evaluate(label => window.lab.begin(label), action);
    await run();
    await settle(page);
    return page.evaluate(() => window.lab.snapshot());
  };
  const click = (index:number) => stage.locator(selectors[name][index]!).first().click();
  const first = await trace("activate", async () => {
    if (name !== "slider") return click(0);
    await stage.locator("input").focus();
    await page.keyboard.press("ArrowRight");
  });
  await capture("selected");
  violations.active = await scan(page);
  await page.evaluate(() => { document.documentElement.classList.add("dark"); document.querySelector("#stage")!.setAttribute("dir","rtl"); });
  await page.setViewportSize({width:390,height:844});
  await settle(page);
  await capture("mobile-dark-rtl");
  violations.dark = await scan(page);
  assert(await stage.evaluate(el => el.scrollWidth <= el.clientWidth), "Mobile overflow");
  const key = (value:string) => page.keyboard.press(value);
  const traces = [first];
  switch (name) {
    case "avatar": {
      const image = stage.locator("img");
      const fallback = stage.locator('[data-slot="avatar-fallback"]');
      assert(await fallback.isVisible());
      assert(await image.isHidden());
      traces.push(await trace("recover", () => click(1)));
      await image.evaluate(el => (el as HTMLImageElement).decode());
      await image.waitFor({state:"visible"});
      assert(await fallback.isHidden());
      break;
    }
    case "copy-button": {
      const live = stage.locator("[aria-live=polite]");
      const button = stage.locator("button");
      assert.equal(await live.textContent(), "Copied");
      assert.equal(await button.textContent(), "Copied");
      assert(await button.evaluate(el => el.hasAttribute("data-copied")));
      traces.push(await trace("denied", () => click(1)));
      assert.equal(await live.textContent(), "Copy failed");
      assert.equal(await button.textContent(), "Copy failed");
      assert(!await button.evaluate(el => el.hasAttribute("data-copied")));
      await page.waitForFunction(() => document.querySelector("#stage [aria-live]")?.textContent === "");
      assert.equal(await button.textContent(), "Copy example");
      await page.evaluate(() => window.lab.binding("cancel"));
      await button.click();
      await settle(page);
      assert.equal(await live.textContent(), "");
      await page.evaluate(() => window.lab.binding("icon"));
      await button.click();
      await settle(page);
      assert.equal(await live.textContent(), "Copied");
      assert.equal(await button.getAttribute("aria-label"), "Copy value");
      assert.equal(await button.textContent(), "");
      break;
    }
    case "progress": {
      const bar = stage.getByRole("progressbar");
      assert.equal(await bar.getAttribute("aria-valuenow"), "75");
      traces.push(await trace("reverse", () => click(1)));
      assert.equal(await bar.getAttribute("aria-valuenow"), "25");
      const transform = () => stage.locator(".meter-fill").evaluate(el => (el as HTMLElement).style.transform);
      for (const mode of ["plain", "empty", "signal"]) {
        await page.evaluate(mode => window.lab.binding(mode), mode);
        await settle(page);
        assert.equal(await transform(), mode === "plain" ? "translateX(-75%)" : mode === "empty" ? "translateX(-100%)" : "translateX(-50%)");
        if (mode === "plain") continue;
        await stage.locator("button").click();
        await settle(page);
        assert.equal(await bar.getAttribute("aria-valuenow"), "30");
        assert.equal(await transform(), "translateX(-25%)");
      }
      break;
    }
    case "slider":
      assert.equal(await stage.locator("input").inputValue(), "26");
      traces.push(await trace("home", () => key("Home")));
      assert.equal(await stage.locator("input").inputValue(), "0");
      break;
    case "radio-group":
      assert.equal(await stage.locator(":checked").inputValue(), "Billing");
      traces.push(await trace("label", () => stage.getByText("Account").click()));
      assert.equal(await stage.locator(":checked").inputValue(), "Account");
      assert(await stage.locator("input").last().isDisabled());
      break;
    case "toggle-group": {
      const active = stage.locator("[aria-pressed=true]");
      assert.equal(await active.textContent(), "Billing");
      traces.push(await trace("home", async () => { await key("Home"); await key("Space"); }));
      assert.equal(await active.textContent(), "Account");
      assert(await stage.locator("button").last().isDisabled());
      break;
    }
    case "accordion": {
      assert.equal(first.renders.length,0);
      assert.equal(first.changes.length,1);
      assert(await stage.locator("details").first().evaluate(el => el.hasAttribute("open")));
      const second = await trace("switch item", async () => { await key("Tab"); await key("Enter"); });
      traces.push(second);
      assert.deepEqual(await stage.locator("details").evaluateAll(all => all.map(el=>el.hasAttribute("open"))),[false,true,false]);
      assert.equal(second.changes.length,2);
      const disabled = await trace("disabled", async () => { await key("Tab"); await key("Space"); });
      assert.equal(disabled.changes.length,0);
      traces.push(disabled);
      break;
    }
    case "alert":
      assert.equal(await stage.locator('[data-slot="alert-description"]').textContent(),"Saved");
      assert(first.changes.some(s => s.includes("text → Saved")));
      assert(!first.renders.some(s => s.startsWith("Alert")));
      break;
    case "collapsible":
      assert(await stage.getByText("Additional settings").isVisible());
      traces.push(await trace("enter", () => key("Enter")));
      assert.equal(await stage.locator("details[open]").count(),0);
      break;
    case "toggle":
      assert.equal(await stage.locator("button").getAttribute("aria-pressed"),"true");
      traces.push(await trace("space", () => key("Space")));
      assert.equal(await stage.locator("button").getAttribute("aria-pressed"),"false");
      assert.equal(await stage.locator("button").getAttribute("data-state"),"off");
      break;
    case "checkbox":
      assert(await stage.locator("input").isChecked());
      traces.push(await trace("label", () => stage.locator("label").click()));
      assert(!await stage.locator("input").isChecked());
      break;
    case "switch":
      assert(await stage.locator("input").isChecked());
      assert(first.changes.some(s => s.includes(".checked → true")));
      traces.push(await trace("space", () => key("Space")));
      assert.equal(await stage.locator("input").getAttribute("aria-checked"),"false");
      assert(!await stage.locator("input").isChecked());
      break;
    case "tabs":
      const selected = stage.locator('[aria-selected="true"]');
      const panel = stage.locator('[role=tabpanel]:visible');
      assert.equal(await selected.textContent(),"Billing");
      assert.equal(await panel.textContent(),"Billing settings");
      assert.equal(await selected.getAttribute("aria-controls"), await panel.getAttribute("id"));
      assert.equal(await panel.getAttribute("aria-labelledby"), await selected.getAttribute("id"));
      assert.equal(first.renders.length,0,"Tab selection should update DOM bindings only");
      assert(!first.changes.some(s => s.includes("Security")));
      traces.push(await trace("RTL next", () => key("ArrowLeft")));
      assert.equal(await page.evaluate(()=>document.activeElement?.textContent),"Security");
      assert.equal(await selected.textContent(),"Billing");
      await key("Enter");
      await settle(page);
      assert.equal(await panel.textContent(),"Security settings");
      await key("Home");
      await key("Space");
      await settle(page);
      assert.equal(await panel.textContent(),"Account settings");
      for (const mode of ["plain","readonly","writable"]) {
        await page.evaluate(mode => window.lab.control(mode),mode);
        await settle(page);
        assert.equal(await selected.textContent(), "Account");
        await stage.locator('[role=tab]').first().focus();
        await key("ArrowDown");
        await settle(page);
        assert.equal(await page.evaluate(()=>document.activeElement?.textContent),"Security");
        assert.equal(await stage.locator("output").textContent(),"Security");
        assert.equal(await selected.textContent(), mode === "writable" ? "Security" : "Account");
        await stage.getByText("Change externally").click();
        await settle(page);
        const current = mode === "readonly" ? "Security" : "Account";
        assert.equal(await selected.textContent(), current);
        // Reuse the mounted parts with a new plain value or a different signal instance.
        const next = current === "Account" ? "Security" : "Account";
        await page.evaluate(({mode,next}) => window.lab.control(mode,next),{mode,next});
        await settle(page);
        assert.equal(await selected.textContent(), next);
        assert.equal(await panel.textContent(), next + " settings");
        assert.equal(await selected.getAttribute("tabindex"), "0");
        assert.equal(await selected.getAttribute("data-state"), "active");
      }
      break;
    case "alert-dialog":
      assert(await stage.locator("dialog[open]").isVisible());
      assert.equal(await page.evaluate(()=>document.activeElement?.textContent),"Cancel");
      traces.push(await trace("escape", () => key("Escape")));
      assert.equal(await page.evaluate(()=>document.activeElement?.textContent),"Delete draft");
      assert.equal(await stage.locator("dialog[open]").count(),0);
      break;
  }
  if (name === "collapsible") {
    await page.evaluate(() => window.lab.binding("locked"));
    await settle(page);
    const outer = stage.locator("summary").first();
    const inner = stage.locator("summary").last();
    assert.equal(await outer.getAttribute("aria-disabled"), "true");
    assert.equal(await outer.evaluate(el => getComputedStyle(el).opacity), "0.5");
    assert.equal(await inner.evaluate(el => getComputedStyle(el).opacity), "1");
    const blocked = await trace("disabled trigger", async () => {
      await stage.getByText("Outer").click({force:true});
      await outer.press("Enter");
      await outer.press("Space");
    });
    assert.deepEqual(blocked.changes, [], "Disabled activation must not toggle even briefly");
    assert.equal(await stage.locator("output").textContent(), "");
    assert.equal(await stage.locator("details[open]").count(), 1);
    await inner.click();
    await settle(page);
    assert.equal(await stage.locator("details[open]").count(), 2);
    await page.evaluate(() => window.lab.binding("unlocked"));
    await settle(page);
    assert.equal(await outer.getAttribute("aria-disabled"), null);
    await outer.press("Enter");
    await settle(page);
    assert.equal(await stage.locator("output").textContent(), "false");
  }
  if (["slider","radio-group","toggle-group"].includes(name)) {
    const slider = name === "slider";
    const current = () => slider ? stage.locator("input").inputValue() : name === "radio-group"
      ? stage.locator(":checked").inputValue() : stage.locator("[aria-pressed=true]").textContent();
    const initial = slider ? "25" : "Account";
    const requested = slider ? "100" : "Billing";
    for (const mode of ["native","plain","readonly","writable","readonly"]) {
      await page.evaluate(mode => window.lab.binding(mode), mode);
      await settle(page);
      assert.equal(await current(), initial, name + " replacement " + mode);
      if (slider) await stage.locator("input").press("End");
      else await stage.getByText("Billing", {exact:true}).click();
      await settle(page);
      assert.equal(await stage.locator("output").textContent(), requested);
      assert.equal(await current(), mode === "native" || mode === "writable" ? requested : initial, name + " " + mode);
      if (mode === "native") {
        if (name === "toggle-group") {
          await stage.getByRole("button", {name:"Billing"}).click();
          await settle(page);
          assert.equal(await stage.locator("[aria-pressed=true]").count(), 0);
        } else {
          await stage.locator("form").evaluate(form => (form as HTMLFormElement).reset());
          assert.equal(await current(), initial, name + " reset");
        }
      } else if (mode !== "plain") {
        await stage.locator("#external").click();
        await settle(page);
        assert.equal(await current(), slider ? "45" : "Security");
        assert.equal(await stage.locator("output").textContent(), requested);
      }
    }
    if (slider) {
      await page.evaluate(() => window.lab.binding("range"));
      const lower = stage.locator("input").first(), upper = stage.locator("input").last();
      await lower.press("End");
      await settle(page);
      assert.equal(await lower.inputValue(), "80");
      assert.equal(await upper.getAttribute("aria-valuemin"), "80");
      await lower.press("Home");
      await settle(page);
      assert.equal(await upper.getAttribute("aria-valuemin"), "0");
      await upper.press("Home");
      await settle(page);
      assert.equal(await lower.getAttribute("aria-valuemax"), "0");
      assert.equal(await stage.locator("span").evaluate(el => el.style.insetInlineEnd), "100%");
    } else if (name === "toggle-group") {
      await page.evaluate(() => window.lab.binding("multiple"));
      await stage.getByText("Billing").click();
      await settle(page);
      assert.equal(await stage.locator("[aria-pressed=true]").count(), 2);
      await stage.getByText("Account").click();
      await settle(page);
      assert.equal(await current(), "Billing");
    }
  }
  if (["checkbox","switch","toggle","collapsible","alert-dialog"].includes(name)) {
    const active = stage.locator("input:checked, [aria-pressed=true], details[open], dialog:modal");
    for (const mode of ["plain","readonly","writable"]) {
      if (name === "alert-dialog" && mode === "readonly") continue;
      await page.evaluate(mode => window.lab.binding(mode), mode);
      await settle(page);
      assert.equal(await active.count(),0, name + " should start inactive");
      await click(0);
      await settle(page);
      assert.equal(await stage.locator("output").textContent(),"true",name + " should request one change");
      assert.equal(await active.count(), Number(mode === "writable"), name + " " + mode + " after click");
      // Dispatch directly so we can close an externally controlled modal.
      await stage.locator("#external").evaluate(el => (el as HTMLButtonElement).click());
      await settle(page);
      assert.equal(await active.count(), Number(mode === "readonly"), name + " " + mode + " after external update");
      assert.equal(await stage.locator("output").textContent(),"true",name + " should not echo an external change");
    }
  }
  if (name === "checkbox" || name === "switch") {
    await page.evaluate(() => window.lab.binding("native"));
    const input = stage.locator("input");
    assert(await input.isChecked());
    await input.click();
    assert(!await input.isChecked());
    await stage.locator("form").evaluate(form => (form as HTMLFormElement).reset());
    assert(await input.isChecked(), "Form reset must restore the initial checked state");
  }
  await page.close();
  return {nodes, mount, traces, violations, images};
}

async function measure(name: Name) {
  const page = await load(name,true);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  async function metrics() {
    const {metrics} = await cdp.send("Performance.getMetrics");
    return Object.fromEntries(metrics.map(m => [m.name,m.value]));
  }
  const actions = selectors[name];
  const modal = name === "alert-dialog";
  const cycle = (count:number) => page.evaluate(async ({actions,count,modal}) => {
    const samples = [];
    const frame = () => new Promise<number>(done => requestAnimationFrame(done));
    await frame();
    for (let i=0; i<count; i++) {
      const target = document.querySelector<HTMLElement>("#stage " + actions[i%2])!;
      const start = performance.now();
      if (target instanceof HTMLInputElement && target.type === "range") {
        if (i % 2) target.stepDown(); else target.stepUp();
        target.dispatchEvent(new Event("input", {bubbles:true}));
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
      samples.push({sync, nextFrame});
    }
    return samples;
  },{actions,count,modal});
  await cycle(10);
  const before = await metrics();
  const samples = await cycle(40);
  const after = await metrics();
  const delta = (key:string) => (after[key]! - before[key]!) * 1000 / samples.length;
  function quantile(field:"sync"|"nextFrame", q:number) {
    return samples.map(s=>s[field]).sort((a,b)=>a-b)[Math.ceil(q*samples.length)-1]!;
  }
  const mount = await page.evaluate(() => [1,10,100].map(count => {
    window.lab.unmount();
    const start = performance.now();
    window.lab.mount(count);
    return {count,ms:performance.now()-start,nodes:document.querySelectorAll("#stage article *").length};
  }));
  async function heap() {
    await page.evaluate(()=>window.lab.unmount());
    await settle(page);
    await cdp.send("HeapProfiler.collectGarbage");
    return (await metrics())["JSHeapUsedSize"]!;
  }
  const initial = await heap();
  await page.evaluate(() => {for(let i=0;i<50;i++) window.lab.mount();});
  const heapDeltaBytes = (await heap()) - initial;
  await page.emulateMedia({reducedMotion:"no-preference"});
  const motion = await page.evaluate(async actions => {
    window.lab.mount();
    const frame = () => new Promise<number>(done => requestAnimationFrame(done));
    await frame();
    const phases = [];
    for (const [index, selector] of actions.entries()) {
      let last = await frame();
      const start = last;
      const target = document.querySelector<HTMLElement>("#stage " + selector)!;
      if (target instanceof HTMLInputElement && target.type === "range") {
        if (index) target.stepDown(); else target.stepUp();
        target.dispatchEvent(new Event("input", {bubbles:true}));
      } else target.click();
      let peakAnimations = 0;
      const gaps = [];
      do {
        const now = await frame();
        gaps.push(now - last);
        last = now;
        peakAnimations = Math.max(peakAnimations, document.getAnimations().length);
      } while (last - start < 500);
      phases.push({peakAnimations, frames:gaps.length, worstGapMs:Math.max(...gaps), gapsOver25ms:gaps.filter(g=>g>25).length});
    }
    return phases;
  },actions);
  await page.close();
  return {framesPerAction: modal ? 2 : 1, mount,heapDeltaBytes,motion, syncMedianMs:quantile("sync",.5), syncP95Ms:quantile("sync",.95),
    frameP95Ms:quantile("nextFrame",.95), taskMs:delta("TaskDuration"), scriptMs:delta("ScriptDuration"),
    layoutMs:delta("LayoutDuration"),styleMs:delta("RecalcStyleDuration")};
}
try {
  for (const name of names.filter(n => !selection.length || selection.includes(n))) {
    const inspection = await inspect(name);
    const perf = await measure(name);
    const violations = Object.values(inspection.violations).flat();
    const first = inspection.traces[0]!;
    const counts = {nodes:inspection.nodes, renders:first.renders.length, updates:first.changes.length, violations:violations.length};
    const sources = JSON.parse(readFileSync("showcase/public/r/" + name + ".json","utf8")) as Record<string,string>;
    const files = Object.keys(sources);
    const sourceBytes = Object.values(sources).reduce((sum,s) => sum + Buffer.byteLength(s),0);
    const report = {environment, revision, name, counts, files, sourceBytes, ...inspection, perf};
    const json = JSON.stringify(report,null,2) + "\n";
    const baseline = results + "/baseline/" + name + ".json";
    writeFileSync(results + "/" + name + ".json", json);
    console.log(name, counts, "task ms/action",perf.taskMs.toFixed(3), violations.map(v=>v.rule));
    if (violations.length) process.exitCode = 1;
    if (args.includes("--save")) writeFileSync(baseline,json);
    if (args.includes("--compare")) {
      const old = JSON.parse(readFileSync(baseline,"utf8"));
      if (Object.keys(inspection.images).length) {
        assert.deepEqual(inspection.images,old.images,"Rendered pixels changed. Inspect the PNGs in bench/results and baseline.");
      }
      assert.deepEqual(environment, old.environment,"Different benchmark environment");
      for (const [key,value] of Object.entries(counts)) {
        console.log(key,old.counts[key],"→",value);
        if (value > old.counts[key]) process.exitCode = 1;
      }
      assert.deepEqual(inspection.traces.map(t=>t.action), old.traces.map((t:{action:string})=>t.action), "Scenario list changed");
      for (const trace of inspection.traces) {
        const prior = old.traces.find((t:{action:string}) => t.action === trace.action);
        assert(prior,"New scenario, review baseline");
        for (const key of ["renders","changes"] as const) {
          const remaining = [...prior[key]];
          for (const row of trace[key]) {
            const i = remaining.indexOf(row);
            if (i < 0) { console.error("Review new",trace.action,key,row); process.exitCode = 1; }
            else remaining.splice(i,1);
          }
        }
      }
      if ((old.perf.framesPerAction ?? 1) === perf.framesPerAction)
        console.log("task ms/action (advisory)",old.perf.taskMs,"→",perf.taskMs);
      else console.log("Timing protocol changed. Capture a matching baseline before comparing task time.");
    }
  }
} finally { await browser.close(); }
