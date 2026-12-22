import { expect, test } from "bun:test";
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
    config: { build: "a", browser: "Chrome", node: "v24", lighthouse: "13.6.0", runs: 1, devices: ["mobile", "desktop"], paths: ["/", "/components/button"] },
    started: "",
    updated: "",
    available: 2,
    excluded: {},
    budgets,
    rows,
    findings,
  });
  expect(html).toContain("1/2");
  expect(html).toContain("agent-accessibility-tree");
  expect(html).toContain("&lt;img");
  expect(html).not.toContain("<img");
});
