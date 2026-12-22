import { preview } from "@0xjimmy/preact/build";
import assert from "node:assert/strict";
import { browser, endpoint, evaluate, flags, metrics, results, selection, unnamedControls, viewport } from "./browser";

const route = selection[0] ?? "/components/accordion";
assert(selection.length <= 1 && /^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/.test(route), "Expected one local showcase path");
assert(await Bun.file("packages/docs/dist/public" + route.replace(/\/$/, "") + "/index.html").exists(), "Unknown showcase route " + route);

const view = await browser();
const server = await preview({ outDir: "packages/docs/dist", port: 0 });
try {
  await viewport(view, 1024, "light", "no-preference");
  await view.cdp("Network.enable");
  await view.cdp("Network.setCacheDisabled", { cacheDisabled: true });
  await view.cdp("Performance.enable");
  const before = await metrics(view);
  await view.navigate(new URL(route, server.url).href);
  const timing = await evaluate(view, async () => {
    await document.fonts.ready;
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
    const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
    const scripts = resources.filter((entry) => /\.m?js$/.test(new URL(entry.name).pathname));
    function buffered(type: string) {
      const observer = new PerformanceObserver(() => {});
      observer.observe({ type, buffered: true });
      const entries = observer.takeRecords();
      observer.disconnect();
      return entries;
    }
    const tasks = buffered("longtask");
    const shifts = buffered("layout-shift") as (PerformanceEntry & { value: number; hadRecentInput: boolean })[];
    // CLS uses the largest five-second window with less than a second between shifts.
    let first = 0,
      last = 0,
      sum = 0,
      cls = 0;
    for (const { value, startTime, hadRecentInput } of shifts) {
      if (hadRecentInput) continue;
      if (!sum || startTime - last >= 1000 || startTime - first >= 5000) {
        first = startTime;
        sum = 0;
      }
      last = startTime;
      sum += value;
      cls = Math.max(cls, sum);
    }
    return {
      observedMs: performance.now(),
      ttfbMs: nav.responseStart,
      loadMs: nav.loadEventEnd,
      hydrationMs: performance.getEntriesByName("docs:hydrate", "measure")[0]?.duration ?? null,
      fcpMs: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? null,
      lcpMs: buffered("largest-contentful-paint").at(-1)?.startTime ?? null,
      cls,
      longTasks: tasks.length,
      longTaskMs: tasks.reduce((n, t) => n + t.duration, 0),
      requests: resources.length + 1,
      transferBytes: resources.reduce((n, r) => n + r.transferSize, nav.transferSize),
      scriptRequests: scripts.length,
      scriptTransferBytes: scripts.reduce((n, r) => n + r.transferSize, 0),
    };
  });
  const after = await metrics(view);
  const ms = (key: string) => (after[key]! - before[key]!) * 1000;
  const { usedSize } = await view.cdp<{ usedSize: number }>("Runtime.getHeapUsage");
  const { nodes, jsEventListeners } = await view.cdp<{ nodes: number; jsEventListeners: number }>("Memory.getDOMCounters");
  const values = {
    ...timing,
    taskMs: ms("TaskDuration"),
    scriptMs: ms("ScriptDuration"),
    layoutMs: ms("LayoutDuration"),
    styleMs: ms("RecalcStyleDuration"),
    heapBytes: usedSize,
    nodes,
    jsEventListeners,
  };
  const { product } = await view.cdp<{ product: string }>("Browser.getVersion");
  const report = { route, product, attached: !!endpoint, revision: (await Bun.$`git rev-parse --short HEAD`.text()).trim(), values, unnamedControls: await unnamedControls(view) };
  const baseline = Bun.file(results + "/baseline/page" + route.replace(/\/$/, "") + "/metrics.json");
  const previous = flags.compare ? await baseline.json() : null;
  if (previous) assert(previous.product === product && previous.attached === report.attached, "Different browser or connection mode");
  const delta = previous && Object.fromEntries(Object.entries(values).map(([key, n]) => [key, n == null || previous.values[key] == null ? null : n - previous.values[key]]));
  await Bun.write(results + "/page.json", JSON.stringify({ ...report, delta }, null, 2) + "\n");
  console.log(route, values, report.unnamedControls, delta ?? "");
  if (report.unnamedControls.length) process.exitCode = 1;
  if (flags.save && !process.exitCode) await Bun.write(baseline, JSON.stringify(report, null, 2) + "\n");
} finally {
  view.close();
  await server.stop(true);
}
