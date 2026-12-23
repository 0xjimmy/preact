import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { compareFiles, staticRequests } from "../bench/site/unchanged";
import { runQueue } from "../bench/site/queue";
import { inventory } from "../bench/site/routes";
import { budgets, groupFindings, measure, summarize, type Page, type Result } from "../bench/site/scores";
import { render } from "../bench/site/report";

const manifest = {
  pages: [{ path: "/", dependencies: ["/", "/app.js", "/font"] }],
  assets: { home: "/app.js" },
  runtime: ["GET /docs/*", "GET /examples/cached/:item", "GET /examples/results", "GET /new", "POST /examples/hello"],
  server: {},
};

test("the audit includes built pages, new live pages and both cache keys, and explains excluded endpoints", () => {
  const { pages, excluded } = inventory(manifest);
  expect([...pages.keys()]).toEqual(["/", "/examples/cached/one", "/examples/cached/two", "/examples/results?q=ssr", "/new"]);
  expect(pages.get("/")).toBe("home");
  expect(Object.keys(excluded)).toEqual(["GET /docs/*", "POST /examples/hello"]);
  for (const route of ["GET /posts/:id", "GET /more/*", "POST /new", "GET /", "GET //example.org"]) {
    expect(() => inventory({ ...manifest, runtime: [route] })).toThrow();
  }
  expect(() => inventory({ ...manifest, server: null })).toThrow();
});

function result(): Result {
  const url = "http://localhost/";
  const audit = { title: "Example", score: 1, scoreDisplayMode: "numeric", numericValue: 10 };
  const category = { score: 1, auditRefs: [] };
  return {
    lighthouseVersion: "13.6.0",
    requestedUrl: url,
    fetchTime: "2026-01-01",
    runWarnings: [],
    categories: {
      performance: { score: 1, auditRefs: [{ id: "total-blocking-time", weight: 30 }] },
      accessibility: category,
      "best-practices": category,
      seo: category,
      "agentic-browsing": { score: 1, auditRefs: [{ id: "agent-accessibility-tree", weight: 1 }] },
    },
    audits: {
      "network-requests": { ...audit, details: { items: [{ url, statusCode: 200, resourceType: "Document" }] } },
      "resource-summary": { ...audit, details: { items: [{ resourceType: "total", transferSize: 800, requestCount: 1 }] } },
      "agent-accessibility-tree": { ...audit, scoreDisplayMode: "binary" },
      "first-contentful-paint": audit,
      "largest-contentful-paint": audit,
      "speed-index": audit,
      "cumulative-layout-shift": { ...audit, numericValue: 0 },
      "total-blocking-time": { ...audit, title: "Total blocking time" },
    },
  };
}

function sample(performance: number, missed = false) {
  const report = result();
  report.categories["performance"]!.score = performance / 100;
  report.audits["total-blocking-time"]!.score = performance / 100;
  if (missed) report.audits["agent-accessibility-tree"]!.score = 0;
  return measure(report, { passed: missed ? 1 : 2, total: 2 }, "raw/1.json.gz");
}

const page: Page = { path: "/", device: "mobile", section: "home", samples: [] };

test("incomplete categories, invalid metrics, failed audits and HTTP errors never pass", () => {
  const read = (lhr: Result) => measure(lhr, { passed: 2, total: 2 }, "test");
  const report = result();
  expect(() => measure(report, { passed: 0, total: 0 }, "test")).toThrow();
  const document = report.audits["network-requests"]!.details!.items![0]!;
  document.statusCode = 404;
  expect(() => read(report)).toThrow("HTTP");
  document.statusCode = 200;
  report.audits["total-blocking-time"]!.scoreDisplayMode = "error";
  expect(() => read(report)).toThrow("Incomplete audit");
  report.audits["total-blocking-time"]!.scoreDisplayMode = "numeric";
  report.categories["performance"]!.score = null;
  expect(() => read(report)).toThrow("performance");
  report.categories["performance"]!.score = 1;
  delete report.audits["speed-index"];
  expect(() => read(report)).toThrow("speed-index");
  delete report.categories["agentic-browsing"];
  expect(() => read(report)).toThrow("agentic-browsing");
  expect(summarize(page, 1).status).toBe("pending");
  expect(summarize({ ...page, error: "navigation failed" }, 1).status).toBe("error");
});

test("repeat runs use the median performance score, retain slow runs and gate every other category", () => {
  const rows = (scores: number[]) => summarize({ ...page, samples: scores.map((score) => sample(score)) }, 3);
  const noisy = rows([100, 86, 100]);
  expect(noisy.scores?.performance).toBe(100);
  expect(noisy.status).toBe("review");
  expect(noisy.issues?.map(({ id }) => id)).toEqual(["total-blocking-time"]);
  expect(rows([100, 95, 90]).status).toBe("review");
  expect(rows([89, 100, 94]).status).toBe("fail");
  expect(rows([100, 100, 100]).status).toBe("pass");
  const agent = summarize({ ...page, samples: [sample(100), sample(100, true), sample(100)] }, 3);
  expect(agent.agent).toEqual({ passed: 1, total: 2 });
  expect(agent.status).toBe("fail");
  for (const key of ["accessibility", "best-practices", "seo"] as const) {
    const low = sample(100);
    low.scores[key] = 99;
    expect(summarize({ ...page, samples: [sample(100), low, sample(100)] }, 3).status).toBe("fail");
  }
});

test("the offline report groups rules by distinct URL and escapes evidence from the site", () => {
  const run = sample(99, true);
  run.issues[0]!.example = "<img src=x onerror=alert(1)>";
  const row = summarize({ ...page, samples: [run] }, 1);
  const rows = [row, { ...row, device: "desktop" as const }, { ...row, path: "/components/button", section: "display" }];
  const findings = groupFindings(rows);
  expect(findings[0]?.paths).toEqual(["/", "/components/button"]);
  expect(findings[0]?.sections).toEqual(["home", "display"]);
  expect(findings[0]?.checks).toBe(3);
  const html = render({
    config: { build: "a", browser: "Chrome", node: "v24", lighthouse: "13.6.0", runs: 1, concurrency: 8, devices: ["mobile", "desktop"], paths: ["/", "/components/button"] },
    started: "",
    updated: "",
    available: 2,
    excluded: {},
    budgets,
    rows,
    findings,
  });
  expect(html).toContain("8 parallel browsers");
  expect(html).toContain("1/2");
  expect(html).toContain("agent-accessibility-tree");
  expect(html).toContain("&lt;img");
  expect(html).not.toContain("<img");
});

test("parallel audits claim each page once and serialize report writes", async () => {
  const jobs = Array.from({ length: 43 }, (_, i) => i);
  const workers = jobs.slice(0, 20);
  const busy = new Set<number>();
  const done: number[] = [];
  let writing = false;
  let saves = 0;
  let peak = 0;
  await runQueue(
    jobs,
    workers,
    async (worker, job) => {
      expect(busy.has(worker)).toBe(false);
      busy.add(worker);
      peak = Math.max(peak, busy.size);
      await Promise.resolve();
      done.push(job);
      busy.delete(worker);
    },
    async () => {
      expect(writing).toBe(false);
      writing = true;
      await Promise.resolve();
      saves++;
      writing = false;
    },
  );
  expect(done.sort((a, b) => a - b)).toEqual(jobs);
  expect(peak).toBe(20);
  expect(saves).toBe(jobs.length);
});

test("a failed browser stops new work while other active checks finish", async () => {
  const checked: number[] = [];
  let saves = 0;
  const run = runQueue(
    [1, 2, 3, 4],
    ["a", "b"],
    async (browser, job) => {
      checked.push(job);
      if (browser === "a") throw new Error("Browser closed");
      await Promise.resolve();
    },
    async () => {
      saves++;
    },
  );
  await expect(run).rejects.toThrow("Browser closed");
  expect(checked).toEqual([1, 2]);
  expect(saves).toBe(1);
});

test("incremental audits require a complete local document and every requested resource", () => {
  const page = result();
  const items = page.audits["network-requests"]!.details!.items!;
  items.push({ url: "http://localhost/app.js?v=2", statusCode: 200 }, { url: "data:image/svg+xml,example", statusCode: 200 });
  expect(staticRequests(page)).toEqual(new Set(["/", "/app.js"]));
  for (const request of [{ url: "http://localhost/app.js", statusCode: 404 }, { url: "https://other.test/file", statusCode: 200 }, { statusCode: 200 }]) {
    items.push(request);
    expect(staticRequests(page)).toBeUndefined();
    items.pop();
  }
  items.shift();
  expect(staticRequests(page)).toBeUndefined();
});

test("incremental audits compare bytes for HTML, assets and compressed versions and rerun live pages", async () => {
  const root = await mkdtemp(join(tmpdir(), "site-changes-"));
  const before = join(root, "before");
  const after = join(root, "after");
  try {
    for (const dir of [before, after]) {
      await Bun.write(join(dir, "public/index.html"), "Home");
      await Bun.write(join(dir, "public/docs/index.html"), "Docs");
      await Bun.write(join(dir, "public/app.js"), dir === before ? "aaa" : "bbb");
      await Bun.write(join(dir, "public/main.css"), "body {}");
      await Bun.write(join(dir, "gzip/main.css.gz"), dir === before ? "gzip" : "diff");
    }
    await Bun.write(join(before, "public/old.js"), "removed");
    const matches = compareFiles(before, after);
    expect(await matches("/")).toBe(true);
    expect(await matches("/docs")).toBe(true);
    expect(await matches("/app.js")).toBe(false);
    expect(await matches("/old.js")).toBe(false);
    expect(await matches("/main.css")).toBe(false);
    expect(await matches("/live")).toBe(false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
