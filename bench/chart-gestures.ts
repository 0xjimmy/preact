import assert from "node:assert/strict";
import { browser, evaluate, results, serve, settle, viewport } from "./browser";

const page = await browser();
const server = serve("packages/docs/dist/public");
const report: Record<string, unknown> = {};
async function open(slug: string, motion = "no-preference") {
  await viewport(page, 1024, "light", motion);
  await page.navigate(new URL("/charts/" + slug, server.url).href);
  await evaluate(page, async () => {
    await document.fonts.ready;
  });
  await settle(page);
}
async function locate(selector: string) {
  await evaluate(page, (selector) => document.querySelector(selector)!.scrollIntoView({ block: "center", behavior: "instant" }), selector);
  await settle(page);
  return evaluate(
    page,
    (selector) => {
      const r = document.querySelector(selector)!.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    },
    selector,
  );
}
async function mouse(type: string, x: number, y: number, buttons = 0) {
  await page.cdp("Input.dispatchMouseEvent", {
    type,
    x,
    y,
    buttons,
    button: type === "mouseWheel" || (type === "mouseMoved" && !buttons) ? "none" : "left",
    clickCount: type === "mousePressed" || type === "mouseReleased" ? 1 : 0,
    ...(type === "mouseWheel" ? { deltaX: 0, deltaY: -160 } : {}),
  });
  await settle(page);
}
async function touch(type: string, points: { x: number; y: number }[]) {
  await page.cdp("Input.dispatchTouchEvent", { type, touchPoints: points.map(({ x, y }, id) => ({ x, y, id, force: 1 })) });
  await settle(page);
}
async function advance() {
  return evaluate(page, async () => {
    const card = document.querySelector("#candles")!;
    const marks = () => card.querySelector<SVGGElement>("[data-plot-marks]")!;
    const candle = () => [...marks().querySelectorAll("rect")];
    const previous = candle()[1]!;
    const from = previous.getBoundingClientRect();
    const end = card.querySelector("[data-chart-reading]")!.textContent;
    [...card.querySelectorAll("button")].find((b) => b.textContent === "Next candle")!.click();
    const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    await frame();
    const current = candle().find((node) => node === previous)!;
    const animation = marks().getAnimations()[0];
    const start = current.getBoundingClientRect();
    const animated = !!animation;
    await animation?.finished;
    await frame();
    const to = current.getBoundingClientRect();
    return {
      sameNode: previous === current,
      animated,
      advance: end !== card.querySelector("[data-chart-reading]")!.textContent,
      firstFrameDelta: start.x - from.x,
      delta: to.x - from.x,
      verticalDelta: to.y - from.y,
    };
  });
}
async function checkFocus(slug: string, selector: string, target = selector) {
  await open(slug);
  const { x, y } = await locate(selector);
  const indicator = () =>
    evaluate(
      page,
      (target) => {
        const el = document.querySelector(target)!;
        const style = getComputedStyle(el);
        return style.outlineStyle !== "none" || style.boxShadow !== "none";
      },
      target,
    );
  for (let pass = 0; pass < 2; pass++) {
    await mouse("mousePressed", x, y, 1);
    await mouse("mouseReleased", x, y);
    assert.equal(await indicator(), false, slug + " pointer outline on pass " + pass);
    await page.press("ArrowRight");
    await settle(page);
    assert.equal(await indicator(), true, slug + " keyboard focus on pass " + pass);
  }
  if (slug === "targets") {
    await mouse("mousePressed", x, y, 1);
    await mouse("mouseMoved", x + 385, y + 20, 1);
    await mouse("mouseReleased", x + 385, y + 20);
    assert.equal(await evaluate(page, () => getSelection()?.toString()), "", "Dragging a target selected nearby text");
  }
  if (slug === "time-grids") {
    const labels = await evaluate(page, () => Array.from(document.querySelectorAll("#retention rect + text"), (el) => getComputedStyle(el).stroke));
    assert(labels.length && labels.every((s) => s === "none"), "Retention labels have strokes");
  }
}
async function guides() {
  const { x, y } = await locate("#live [data-pane]");
  const visible = () => evaluate(page, () => getComputedStyle(document.querySelector("#live [data-chart-guide]")!).visibility === "visible");
  for (const mode of ["always", "off", "auto"]) {
    await evaluate(
      page,
      (mode) => {
        const input = document.querySelector<HTMLSelectElement>('fieldset select:has(option[value="always"])')!;
        input.value = mode;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      },
      mode,
    );
    await mouse("mouseMoved", x, y);
    assert.equal(await visible(), mode !== "off", mode + " while inspecting");
    await mouse("mouseMoved", 1, 1);
    assert.equal(await visible(), mode === "always", mode + " on exit");
  }
}
async function axisChecks() {
  await open("markets");
  const { x, y } = await locate("#panes [data-chart-axis=y]");
  const scales = () => evaluate(page, () => Array.from(document.querySelectorAll("#panes [data-chart-axis]"), (el) => Number(el.getAttribute("aria-valuenow"))));
  assert.deepEqual(await scales(), [100, 100, 100]);
  await mouse("mousePressed", x, y, 1);
  await mouse("mouseMoved", x, y - 48, 1);
  await mouse("mouseReleased", x, y - 48);
  const vertical = await scales();
  assert(vertical[0]! > 100 && vertical[1] === 100 && vertical[2] === 100, "Independent price scale");
  await page.press("0");
  await settle(page);
  assert.deepEqual(await scales(), [100, 100, 100]);
  const liveScale = await evaluate(page, async () => {
    const axis = document.querySelector<HTMLElement>("#candles [data-chart-axis=x]")!;
    const plot = document.querySelector("#candles [role=slider]")!;
    const read = () => [Number(axis.getAttribute("aria-valuenow")), Number(plot.getAttribute("aria-valuemin")), Number(plot.getAttribute("aria-valuemax"))] as const;
    axis.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    await new Promise(requestAnimationFrame);
    const before = read();
    Array.from(document.querySelectorAll("#candles button"))
      .find((el) => el.textContent === "Next candle")!
      .dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await new Promise(requestAnimationFrame);
    return { before, after: read() };
  });
  report["liveScale"] = liveScale;
  assert(
    liveScale.before[0] > 100 && liveScale.after[0] === liveScale.before[0] && liveScale.after[1] === liveScale.before[1] + 5 && liveScale.after[2] === liveScale.before[2] + 5,
    JSON.stringify(liveScale),
  );
  const series = await evaluate(page, async () => {
    const key = document.querySelector<HTMLButtonElement>("#indexed [data-chart-reading] button")!;
    const mark = document.querySelector<SVGGElement>("#indexed [data-plot-marks] > g")!;
    const path = mark.querySelector("path")!;
    const states = [];
    for (let i = 0; i < 2; i++) {
      key.click();
      await new Promise(requestAnimationFrame);
      states.push([key.getAttribute("aria-pressed"), getComputedStyle(mark).display, path === mark.querySelector("path")]);
    }
    return states;
  });
  assert.deepEqual(series, [
    ["false", "none", true],
    ["true", "inline", true],
  ]);
  report["series"] = series;
  await open("interaction");
  await locate("#brush [data-chart-axis=x]");
  const range = () =>
    evaluate(page, () => {
      const plot = document.querySelector("#brush [data-slot=layer-plot] [role=slider]")!;
      return {
        plot: [Number(plot.getAttribute("aria-valuemin")), Number(plot.getAttribute("aria-valuemax"))],
        brush: Array.from(document.querySelectorAll("#brush [data-edge]"), (el) => Number(el.getAttribute("aria-valuenow"))),
      };
    });
  const before = await range();
  await evaluate(page, () => document.querySelector<HTMLElement>("#brush [data-chart-axis=x]")!.focus());
  await page.press("ArrowRight");
  await settle(page);
  const after = await range();
  assert.notDeepEqual(before.brush, after.brush);
  assert.deepEqual(after.brush, after.plot);
  report["scales"] = { vertical, before, after };
  await locate("#replay [data-chart-reveal]");
  const replay = await evaluate(page, async () => {
    const el = document.querySelector("#replay [data-chart-reveal]")!;
    const path = el.querySelector("path")!;
    let mutations = 0;
    const observer = new MutationObserver((records) => {
      mutations += records.length;
    });
    observer.observe(path, { attributes: true });
    const frames = [];
    for (const dir of ["next", "previous"]) {
      document.querySelector<HTMLButtonElement>('#replay button[aria-label$="' + dir + ' frame"]')!.click();
      await new Promise(requestAnimationFrame);
      frames.push({ max: document.querySelector("#replay [role=slider]")!.getAttribute("aria-valuemax"), style: el.getAttribute("style") });
    }
    const duration = getComputedStyle(el).transitionDuration;
    observer.disconnect();
    return { frames, duration, mutations, stable: el.querySelector("path") === path };
  });
  report["replay"] = replay;
  assert(
    replay.stable &&
      !replay.mutations &&
      replay.duration !== "0s" &&
      replay.frames[0]!.style !== replay.frames[1]!.style &&
      replay.frames[0]!.max === "26" &&
      replay.frames[1]!.max === "25",
    JSON.stringify(replay),
  );
}
async function pinChecks() {
  await open("time-grids");
  await locate("#retention svg");
  const cells = await evaluate(page, () =>
    Array.from(document.querySelectorAll("#retention rect:has(desc)"))
      .slice(1, 3)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2, label: el.textContent };
      }),
  );
  const [a, b] = cells;
  assert(a && b);
  const reading = () => evaluate(page, () => document.querySelector("#retention [role=slider]")!.getAttribute("aria-valuetext"));
  await mouse("mouseMoved", a.x, a.y);
  await mouse("mousePressed", a.x, a.y, 1);
  await mouse("mouseReleased", a.x, a.y);
  await mouse("mouseMoved", b.x, b.y);
  assert.equal(await reading(), b.label);
  await mouse("mouseMoved", 1, 1);
  assert.equal(await reading(), a.label);
  await page.press("Escape");
  await settle(page);
  assert.notEqual(await reading(), a.label);
  report["pins"] = "Hover, click, preview, leave, Escape";
}
try {
  await open("interaction#customize");
  const settings = () => evaluate(page, () => document.querySelector("#customize + * code")?.textContent);
  assert((await settings())?.includes("axisScale"), "Shared settings must open on a direct link");
  await evaluate(page, () => {
    const guide = document.querySelector<HTMLSelectElement>('fieldset select:has(option[value="auto"])')!;
    guide.value = "off";
    guide.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await settle(page);
  assert((await settings())?.includes('guide="off"'), "Copy settings must follow the editor");
  await evaluate(page, () => document.querySelector<HTMLButtonElement>("fieldset button")!.click());
  await settle(page);
  report["settings"] = "Direct link and editor changes";
  await axisChecks();
  await pinChecks();
  await checkFocus("geography", "#globe svg[role=slider]");
  await checkFocus("time-grids", "#retention svg[role=slider]");
  await checkFocus("targets", "#bullet svg[role=slider]");
  await checkFocus("spatial", "#surface svg[role=slider]");
  await checkFocus("sparklines", "#bar input[type=range]", "#bar [data-slot=inspectable-sparkline] > div");
  await checkFocus("trends", "#line svg[role=img]");
  await checkFocus("interaction", "#brush [data-edge]");
  await checkFocus("markets", "#candles [role=slider]");
  report["focus"] = "Pointer, keyboard, pointer again and drag";
  await open("markets");
  await locate("#candles [role=slider]");
  const candle = (report["candle"] = await advance());
  assert(
    candle.animated && candle.advance && candle.sameNode && candle.verticalDelta === 0 && candle.delta < 0 && Math.abs(candle.firstFrameDelta) < Math.abs(candle.delta),
    JSON.stringify(candle),
  );
  const interruption = (report["interruption"] = await evaluate(page, async () => {
    const card = document.querySelector("#candles")!;
    const marks = card.querySelector<SVGGElement>("[data-plot-marks]")!;
    const retained = marks.querySelectorAll("rect")[6]!;
    const advance = [...card.querySelectorAll("button")].find((b) => b.textContent === "Next candle")!;
    const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    advance.click();
    await frame();
    const first = marks.getAnimations()[0]!;
    first.pause();
    first.currentTime = 60;
    const before = retained.getBoundingClientRect();
    advance.click();
    await frame();
    const next = marks.getAnimations()[0]!;
    next.pause();
    next.currentTime = 0;
    const after = retained.getBoundingClientRect();
    next.finish();
    return { sameNode: marks.contains(retained), delta: after.x - before.x, verticalDelta: after.y - before.y };
  }));
  assert(interruption.sameNode && Math.abs(interruption.delta) < 0.1 && interruption.verticalDelta === 0, JSON.stringify(interruption));
  await open("markets", "reduce");
  const reduced = (report["reduced"] = await advance());
  assert(!reduced.animated && reduced.advance);
  await open("interaction");
  await guides();
  await locate("#live [role=slider]");
  const stream = (report["stream"] = await evaluate(page, async () => {
    const card = document.querySelector("#live")!;
    const toggle = card.querySelector<HTMLButtonElement>("[data-slot=chart-playback] button")!;
    const path = () => card.querySelector<SVGPathElement>("[data-plot-marks] path[stroke]")!;
    const before = path().getAttribute("d")!;
    toggle.click();
    const wait = performance.now();
    while (!card.querySelector("[data-plot-marks]")!.getAnimations().length && performance.now() - wait < 2200) await new Promise((resolve) => requestAnimationFrame(resolve));
    const start = performance.now();
    let gap = 0,
      drift = 0,
      frames = 0;
    const advances = new Set<string>();
    const svg = card.querySelector("[data-pane] svg")!;
    const bounds = svg.getBoundingClientRect();
    const marks = card.querySelector("[data-plot-marks]")!;
    const animation = marks.getAnimations()[0]!;
    const timing = animation.effect!.getTiming();
    while (performance.now() - start < 1850) {
      await new Promise(requestAnimationFrame);
      const box = path().getBoundingClientRect();
      const dot = marks.querySelector("circle[data-chart-guide]")!.getBoundingClientRect();
      gap = Math.max(gap, box.left - bounds.left, bounds.right - box.right);
      drift = Math.max(drift, Math.abs(box.right - dot.left - dot.width / 2));
      advances.add(card.querySelector("[role=slider]")!.getAttribute("aria-valuenow")!);
      frames++;
    }
    toggle.click();
    return {
      duration: timing.duration,
      easing: timing.easing,
      frames,
      advances: advances.size,
      gap,
      drift,
      stroke: getComputedStyle(path()).strokeWidth,
      pathAnimated: path().getAnimations().length,
      changed: before !== path().getAttribute("d"),
    };
  }));
  assert(
    stream.duration === 800 &&
      stream.easing === "linear" &&
      stream.advances >= 2 &&
      stream.stroke === "2px" &&
      stream.gap < 0.1 &&
      stream.drift < 0.1 &&
      !stream.pathAnimated &&
      stream.changed,
    JSON.stringify(stream),
  );
  await open("trends");
  const selector = "#line svg[role=img]";
  const { x, y } = await locate(selector);
  const zoomed = () => evaluate(page, () => document.querySelector("#line")!.textContent!.includes("Reset zoom"));
  const reading = () => evaluate(page, () => document.querySelector("#line [data-chart-reading]")!.textContent);
  const original = await reading();
  await mouse("mouseMoved", x, y);
  assert.notEqual(await reading(), original);
  const tip = (report["tooltip"] = await evaluate(page, () => document.querySelector("#line [data-slot=chart-tooltip]")!.textContent));
  assert(tip?.includes("Visits"), JSON.stringify(tip));
  await mouse("mousePressed", x, y, 1);
  await mouse("mouseReleased", x, y);
  await mouse("mouseWheel", x, y);
  assert(await zoomed(), "Wheel zoom");
  const path = () => evaluate(page, () => document.querySelector("#line svg[role=img] path[stroke]")!.getAttribute("d"));
  const prev = await path();
  await mouse("mousePressed", x, y, 1);
  await mouse("mouseMoved", x - 48, y, 1);
  await mouse("mouseReleased", x - 48, y);
  assert.notEqual(await path(), prev, "Pointer pan");
  await page.press("0");
  await settle(page);
  assert(!(await zoomed()), "Keyboard reset");
  await page.cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 2 });
  const contacts = (d: number) => [
    { x: x - d, y },
    { x: x + d, y },
  ];
  await touch("touchStart", contacts(40));
  await touch("touchMove", contacts(70));
  await touch("touchMove", contacts(100));
  await touch("touchEnd", []);
  assert(await zoomed(), "Pinch zoom");
  report["gestures"] = ["wheel", "pan", "keyboard reset", "pinch"];
  await evaluate(page, () => {
    for (const el of [...document.querySelectorAll<HTMLInputElement>("fieldset input[type=checkbox]")].slice(2)) el.click();
  });
  await settle(page);
  assert(!(await zoomed()), "Disable zoom");
  const locked = await reading();
  await mouse("mouseMoved", x - 100, y);
  assert.equal(await reading(), locked);
  assert(!(await evaluate(page, () => document.querySelector("#line [data-slot=chart-tooltip]"))));
  await touch("touchStart", [{ x: x + 120, y }]);
  await touch("touchEnd", []);
  assert.notEqual(await reading(), locked, "Tap with hover off");
  report["hoverOff"] = "Tap still updates the reading";
  console.log(report);
} finally {
  await Bun.write(results + "/charts/gestures.json", JSON.stringify(report, null, 2));
  server.stop(true);
  page.close();
}
