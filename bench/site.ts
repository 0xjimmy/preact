import { cp, mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { preview } from "@0xjimmy/preact/build";
import { compareFiles, staticRequests } from "./site/unchanged";
import { runQueue } from "./site/queue";
import { inventory } from "./site/routes";
import { budgets, groupFindings, measure, summarize, type Agent, type Device, type Page, type Result } from "./site/scores";
import { render, type Report } from "./site/report";
import tools from "./site/package.json";

const { values, positionals } = parseArgs({
  args: Bun.argv.slice(2),
  allowPositionals: true,
  options: {
    concurrency: { type: "string", default: "1" },
    mobile: { type: "boolean" },
    desktop: { type: "boolean" },
    resume: { type: "boolean" },
    changed: { type: "boolean" },
    runs: { type: "string", default: "1" },
    help: { type: "boolean" },
  },
});
if (values.help) {
  console.log("bun run audit:site [--mobile | --desktop] [--runs 3] [--concurrency 8] [--resume | --changed] [/ /components/gallery ...]");
  process.exit(0);
}
if (values.changed && values.resume) throw new Error("Use --changed for a rebuild or --resume for an interruption.");
const requested = Number(values.concurrency);
if (!Number.isInteger(requested) || requested < 1 || requested > 20) throw new Error("Use 1 to 20 concurrent browsers.");
const runs = Number(values.runs);
if (!Number.isSafeInteger(runs) || runs < 1 || runs % 2 === 0) throw new Error("Use an odd positive number of runs for a median.");
if (values.mobile && values.desktop) throw new Error("Omit device flags to run both profiles.");
const devices: Device[] = values.mobile ? ["mobile"] : values.desktop ? ["desktop"] : ["mobile", "desktop"];
const out = "bench/results/" + (positionals.length || devices.length === 1 ? "site-focus" : "site");
const dist = "packages/docs/dist";
const version = tools.dependencies.lighthouse;

function run(...args: string[]) {
  const command = Bun.spawnSync([process.execPath, ...args], { stdout: "inherit", stderr: "inherit" });
  if (!command.success) throw new Error("Failed to run bun " + args.join(" "));
}

async function fingerprint(root: string) {
  const hash = new Bun.CryptoHasher("sha256");
  for (const path of Array.from(new Bun.Glob("**/*").scanSync({ cwd: root, onlyFiles: true })).sort()) {
    hash.update(path);
    hash.update(await Bun.file(join(root, path)).bytes());
  }
  for (const file of ["run.mjs", "queue.ts", "routes.ts", "scores.ts", "bun.lock"]) hash.update(await Bun.file(join("bench/site", file)).bytes());
  return hash.digest("hex");
}

async function* lines(stream: ReadableStream<Uint8Array>) {
  const decoder = new TextDecoder();
  let rest = "";
  const reader = stream.getReader();
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    rest += decoder.decode(value, { stream: true });
    let end: number;
    while ((end = rest.indexOf("\n")) >= 0) {
      yield JSON.parse(rest.slice(0, end));
      rest = rest.slice(end + 1);
    }
  }
  throw new Error("Lighthouse stopped before the last result. Run again with --resume.");
}

async function save(name: string, body: string) {
  const path = join(out, name);
  await Bun.write(path + ".tmp", body);
  await rename(path + ".tmp", path);
}

function openBrowser() {
  const worker = Bun.spawn(["node", "bench/site/run.mjs"], { stdin: "pipe", stdout: "pipe", stderr: "inherit" });
  const messages = lines(worker.stdout);
  return { worker, messages };
}

async function audit(root: string, before?: string) {
  const { pages, excluded } = inventory(await Bun.file(join(root, "manifest.json")).json());
  const paths = positionals.length ? [...new Set(positionals)] : [...pages.keys()];
  const targets: (Page & { reusedFrom?: string })[] = paths.flatMap((path) => {
    const section = pages.get(path);
    if (!section) throw new Error("Unknown page " + path);
    return devices.map((device) => ({ path, device, section, samples: [] }));
  });
  const build = await fingerprint(root);
  const server = await preview({ outDir: root, port: 0 });
  const concurrency = Math.min(requested, targets.length);
  const browsers: ReturnType<typeof openBrowser>[] = [];
  try {
    for (let i = 0; i < concurrency; i++) browsers.push(openBrowser());
    const versions = await Promise.all(browsers.map(async ({ messages }) => (await messages.next()).value));
    const { browser, node } = versions[0];
    if (versions.some((v) => v.browser !== browser || v.node !== node)) throw new Error("Audit browsers must use the same versions.");
    const config = { build, browser, node, lighthouse: version, runs, concurrency, devices, paths };
    let started = new Date().toISOString();
    if (values.resume || before) {
      const previous: Report = await Bun.file(join(out, "report.json")).json();
      const expected = before ? { ...config, build: await fingerprint(before) } : config;
      if (JSON.stringify(expected) !== JSON.stringify(previous.config)) throw new Error("Previous output, tools or selection changed. Start a fresh audit.");
      if (!before) started = previous.started;
      const matches = before && compareFiles(before, root);
      const sameHeaders = !before || (await Bun.file(join(before, "manifest.json")).json()).staticMaxAge === (await Bun.file(join(root, "manifest.json")).json()).staticMaxAge;
      for (const [i, page] of targets.entries()) {
        const old = previous.rows[i];
        if (!old || old.path !== page.path || old.device !== page.device) throw new Error("Invalid report. Start a new run without --resume.");
        if (!sameHeaders || (before && (old.section !== page.section || old.status === "fail" || old.samples.length !== runs))) continue;
        for (const [j, sample] of old.samples.entries()) {
          if (sample.raw !== `raw/${i + 1}-${page.device}-${j + 1}.json.gz`) break;
          const file = Bun.file(join(out, sample.raw));
          if (!(await file.exists())) break;
          if (matches) {
            const paths = staticRequests(JSON.parse(new TextDecoder().decode(Bun.gunzipSync(await file.bytes()))));
            if (!paths || !(await Promise.all([...paths].map(matches))).every(Boolean)) break;
          }
          page.samples.push(sample);
        }
        if (before && page.samples.length !== runs) page.samples = [];
        else if (page.samples.length && (old.reusedFrom || before)) page.reusedFrom = old.reusedFrom ?? previous.config.build;
      }
    } else {
      await rm(join(out, "raw"), { recursive: true, force: true });
    }
    await mkdir(join(out, "raw"), { recursive: true });

    const total = targets.length * runs;
    let done = targets.reduce((n, page) => n + page.samples.length, 0);
    let failed = 0;
    async function report() {
      const rows = targets.map((page) => summarize(page, runs));
      const data: Report = { config, started, updated: new Date().toISOString(), budgets, available: pages.size, excluded, rows, findings: groupFindings(rows) };
      await save("report.json", JSON.stringify(data));
      await save("index.html", render(data));
      failed = rows.filter(({ status }) => status === "fail" || status === "error" || status === "pending").length;
    }
    await report();
    console.log(`Lighthouse ${version} · ${browser} · ${paths.length}/${pages.size} URLs · ${total} navigations · ${concurrency} browser(s) · ${out}/index.html`);
    const pending = [...targets.entries()].filter(([, page]) => page.samples.length < runs);
    let starts = 0;
    await runQueue(
      pending,
      browsers,
      async ({ worker, messages }, [i, page]) => {
        // Stagger the first navigations so every browser does not paint at once.
        if (starts < concurrency) await Bun.sleep(starts++ * Math.min(400, 6000 / concurrency));
        while (page.samples.length < runs) {
          const url = new URL(page.path, server.url).href;
          worker.stdin.write(JSON.stringify({ url, device: page.device }) + "\n");
          await worker.stdin.flush();
          const result: { error?: string; lhr: Result; agent: Agent } = (await messages.next()).value;
          const label = `[${++done}/${total}] ${page.device} ${page.path}`;
          try {
            if (result.error) throw new Error(result.error);
            if (result.lhr.lighthouseVersion !== version || result.lhr.requestedUrl !== url) throw new Error("Unexpected version or URL");
            const raw = `raw/${i + 1}-${page.device}-${page.samples.length + 1}.json.gz`;
            const sample = measure(result.lhr, result.agent, raw);
            await Bun.write(join(out, raw), Bun.gzipSync(JSON.stringify(result.lhr)));
            page.samples.push(sample);
            console.log(label, ...Object.values(sample.scores), sample.agent.passed + "/" + sample.agent.total, sample.issues.map(({ id }) => id).join(", "));
          } catch (error) {
            page.error = String(error);
            console.error(label, page.error);
            break;
          }
        }
      },
      report,
    );
    console.log(`${targets.length - failed}/${targets.length} checks met budget. Open ${out}/index.html`);
    if (failed) process.exitCode = 1;
  } finally {
    for (const { worker } of browsers) worker.stdin.end();
    await Promise.all(browsers.map(({ worker }) => worker.exited));
    await server.stop(true);
  }
}

if (!Bun.which("node")) throw new Error("Install Node.js 22.19+ to run Lighthouse.");
run("install", "--cwd", "bench/site", "--frozen-lockfile", "--ignore-scripts");
// A later dev build cannot change the files halfway through a long sweep.
const snapshot = await mkdtemp(join(tmpdir(), "preact-site-"));
try {
  const before = values.changed ? join(snapshot, "before") : undefined;
  if (before) await cp(dist, before, { recursive: true });
  if (!values.resume) run("run", "build");
  const root = join(snapshot, "current");
  await cp(dist, root, { recursive: true });
  await audit(root, before);
} finally {
  await rm(snapshot, { recursive: true, force: true });
}
