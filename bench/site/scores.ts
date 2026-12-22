export const budgets = { performance: 95, accessibility: 100, "best-practices": 100, seo: 100 };
export type Category = keyof typeof budgets;
export const categories = Object.keys(budgets) as Category[];
export type Device = "mobile" | "desktop";
export type Target = { path: string; section: string; device: Device };
export type Finding = { id: string; title: string; example: string };
export type Agent = { passed: number; total: number };

type Item = {
  node?: { selector?: string; snippet?: string; explanation?: string };
  value?: { items?: Item[] };
  description?: string;
  resourceType?: string;
  requestCount?: number;
  transferSize?: number;
  statusCode?: number;
  url?: string;
  group?: string;
  duration?: number;
};
type Audit = {
  title: string;
  score: number | null;
  scoreDisplayMode: string;
  numericValue?: number;
  displayValue?: string;
  details?: { items?: Item[]; overallSavingsBytes?: number };
};
export type Result = {
  lighthouseVersion: string;
  fetchTime: string;
  requestedUrl: string;
  runWarnings: string[];
  categories: Record<string, { score: number | null; auditRefs: { id: string; weight: number; group?: string }[] }>;
  audits: Record<string, Audit>;
};

function score(value: number | null | undefined, name: string) {
  if (value == null || !Number.isFinite(value) || value < 0 || value > 1) throw new Error("Missing or invalid score for " + name);
  return Math.round(value * 100);
}

export function measure(lhr: Result, agent: Agent, raw: string) {
  if (!(Number.isInteger(agent.passed) && Number.isInteger(agent.total) && agent.total > 0 && agent.passed >= 0 && agent.passed <= agent.total))
    throw new Error("Invalid Agentic Browsing checks");
  const { audits } = lhr;
  const items = (name: string) => audits[name]?.details?.items ?? [];
  const page = items("network-requests").find((item) => item.resourceType === "Document");
  if (page?.url !== lhr.requestedUrl || page.statusCode !== 200) throw new Error("Missing document or unexpected HTTP status " + page?.statusCode);

  const scores = {} as Record<Category, number>;
  const issues = new Map<string, Finding>();
  for (const key of [...categories, "agentic-browsing"] as const) {
    const category = lhr.categories[key];
    if (!category) throw new Error("Missing Lighthouse category " + key);
    if (key !== "agentic-browsing") scores[key] = score(category.score, key);
    for (const { id, weight, group } of category.auditRefs) {
      if (group === "hidden" || (!weight && key !== "agentic-browsing")) continue;
      const audit = audits[id];
      if (!audit || audit.scoreDisplayMode === "error") throw new Error("Incomplete audit " + id);
      if (["manual", "informative", "notApplicable"].includes(audit.scoreDisplayMode)) continue;
      if (key === "agentic-browsing" ? Number(audit.score) >= 0.9 : score(audit.score, id) === 100 || scores[key] === 100) continue;
      const first = items(id)[0];
      const example = first?.value?.items?.[0] ?? first;
      const detail = [example?.description, example?.node?.snippet ?? example?.node?.selector, example?.node?.explanation ?? audit.displayValue].filter(Boolean);
      issues.set(id, { id, title: audit.title, example: detail.join(" ").slice(0, 450) });
    }
  }
  const metric = (id: string) => {
    const value = audits[id]?.numericValue;
    if (value == null || !Number.isFinite(value)) throw new Error("Missing metric " + id);
    return value;
  };
  const resource = (kind: string) => items("resource-summary").find((item) => item.resourceType === kind);
  const total = resource("total");
  if (!total?.requestCount || !total.transferSize) throw new Error("Missing network totals");
  return {
    time: lhr.fetchTime,
    raw,
    scores,
    agent,
    metrics: {
      fcp: metric("first-contentful-paint"),
      lcp: metric("largest-contentful-paint"),
      tbt: metric("total-blocking-time"),
      cls: metric("cumulative-layout-shift"),
      speedIndex: metric("speed-index"),
      evaluation: items("mainthread-work-breakdown").find((item) => item.group === "scriptEvaluation")?.duration ?? 0,
      requests: total.requestCount,
      bytes: total.transferSize,
      js: resource("script")?.transferSize ?? 0,
      css: resource("stylesheet")?.transferSize ?? 0,
      unusedJs: audits["unused-javascript"]?.details?.overallSavingsBytes ?? 0,
      unusedCss: audits["unused-css-rules"]?.details?.overallSavingsBytes ?? 0,
      longTasks: items("long-tasks").length,
    },
    issues: [...issues.values()],
    warnings: lhr.runWarnings,
  };
}

export type Sample = ReturnType<typeof measure>;
export type Page = Target & { samples: Sample[]; error?: string };

export type Row = Page &
  (
    | { status: "error" | "pending"; scores?: never; metrics?: never; agent?: never; issues?: never }
    | ({ status: "fail" | "review" | "pass" } & Pick<Sample, "scores" | "metrics" | "agent" | "issues">)
  );

export function summarize(page: Page, runs: number): Row {
  const { samples } = page;
  if (page.error || samples.length !== runs) return { ...page, status: page.error ? "error" : "pending" } as const;
  const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)]!;
  const scores = { ...samples[0]!.scores };
  for (const key of categories) {
    const values = samples.map((run) => run.scores[key]);
    scores[key] = key === "performance" ? median(values) : Math.min(...values);
  }
  const metrics = { ...samples[0]!.metrics };
  for (const key of Object.keys(metrics) as (keyof typeof metrics)[]) metrics[key] = median(samples.map((run) => run.metrics[key]));
  const agent = samples.map((run) => run.agent).sort((a, b) => a.passed / a.total - b.passed / b.total)[0]!;
  const issues = new Map<string, Finding>();
  for (const { issues: findings } of samples) for (const item of findings) issues.set(item.id, item);
  const failed = categories.some((key) => scores[key] < budgets[key]) || agent.passed < agent.total;
  const status = failed ? "fail" : samples.some((s) => s.scores.performance < 100) || issues.size ? "review" : "pass";
  return { ...page, scores, metrics, agent, status, issues: [...issues.values()] } as const;
}

export function groupFindings(rows: Row[]) {
  const groups = new Map<string, Finding & { paths: Set<string>; sections: Set<string>; checks: number }>();
  for (const row of rows) {
    if (!row.issues) continue;
    for (const issue of row.issues) {
      const group = groups.get(issue.id) ?? { ...issue, paths: new Set<string>(), sections: new Set<string>(), checks: 0 };
      group.paths.add(row.path);
      group.sections.add(row.section);
      group.checks++;
      groups.set(issue.id, group);
    }
  }
  return [...groups.values()]
    .map((group) => ({ ...group, paths: [...group.paths], sections: [...group.sections] }))
    .sort((a, b) => b.paths.length - a.paths.length || b.checks - a.checks);
}
