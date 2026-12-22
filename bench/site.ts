import { cp, mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { preview } from "@0xjimmy/preact/build";
import { inventory } from "./site/routes";
import { budgets, groupFindings, measure, summarize, type Agent, type Device, type Page, type Result } from "./site/scores";
import { render, type Report } from "./site/report";
import tools from "./site/package.json";

const { values, positionals } = parseArgs({
  args: Bun.argv.slice(2),
  allowPositionals: true,
  options: { mobile: { type: "boolean" }, desktop: { type: "boolean" }, resume: { type: "boolean" }, runs: { type: "string", default: "1" }, help: { type: "boolean" } },
});
if (values.help) {
  console.log("bun run audit:site [--mobile | --desktop] [--runs 3] [--resume] [/ /components/gallery ...]");
  process.exit(0);
}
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
  for (const file of ["run.mjs", "routes.ts", "scores.ts", "bun.lock"]) hash.update(await Bun.file(join("bench/site", file)).bytes());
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

async function audit(root: string) {
  const { pages, excluded } = inventory(await Bun.file(join(root, "manifest.json")).json());
  const paths = positionals.length ? [...new Set(positionals)] : [...pages.keys()];
  const targets: Page[] = paths.flatMap((path) => {
    const section = pages.get(path);
    if (!section) throw new Error("Unknown page " + path);
    return devices.map((device) => ({ path, device, section, samples: [] }));
  });
  const build = await fingerprint(root);
  const server = await preview({ outDir: root, port: 0 });
  const worker = Bun.spawn(["node", "bench/site/run.mjs"], { stdin: "pipe", stdout: "pipe", stderr: "inherit" });
  const messages = lines(worker.stdout);
  try {
    const { browser, node } = (await messages.next()).value;
    const config = { build, browser, node, lighthouse: version, runs, devices, paths };
    let started = new Date().toISOString();
    if (values.resume) {
      const previous: Report = await Bun.file(join(out, "report.json")).json();
      if (JSON.stringify(config) !== JSON.stringify(previous.config)) throw new Error("The build, browser or selection changed. Start a new run without --resume.");
      started = previous.started;
      for (const [i, page] of targets.entries()) {
        const old = previous.rows[i];
        if (!old || old.path !== page.path || old.device !== page.device) throw new Error("Invalid report. Start a new run without --resume.");
        for (const sample of old.samples) {
          if (!(await Bun.file(join(out, sample.raw)).exists())) break;
          page.samples.push(sample);
        }
      }
    } else {
      await rm(join(out, "raw"), { recursive: true, force: true });
    }
    await mkdir(join(out, "raw"), { recursive: true });

    const total = targets.length * runs;
    let done = targets.reduce((n, page) => n + page.samples.length, 0);
    async function report() {
      const rows = targets.map((page) => summarize(page, runs));
      const data: Report = { config, started, updated: new Date().toISOString(), budgets, available: pages.size, excluded, rows, findings: groupFindings(rows) };
      await save("report.json", JSON.stringify(data));
      await save("index.html", render(data));
      return rows.filter(({ status }) => status === "fail" || status === "error" || status === "pending").length;
    }
    await report();
    console.log(`Lighthouse ${version} · ${browser} · ${paths.length}/${pages.size} URLs · ${total} navigations · ${out}/index.html`);
    for (const [i, page] of targets.entries()) {
      if (page.samples.length === runs) continue;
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
      if (i + 1 < targets.length) await report();
    }
    const failed = await report();
    console.log(`${targets.length - failed}/${targets.length} checks met budget. Open ${out}/index.html`);
    if (failed) process.exitCode = 1;
  } finally {
    worker.stdin.end();
    await worker.exited;
    await server.stop(true);
  }
}

if (!Bun.which("node")) throw new Error("Install Node.js 22.19+ to run Lighthouse.");
run("install", "--cwd", "bench/site", "--frozen-lockfile", "--ignore-scripts");
if (!values.resume) run("run", "build");
// A later dev build cannot change the files halfway through a long sweep.
const snapshot = await mkdtemp(join(tmpdir(), "preact-site-"));
try {
  await cp(dist, snapshot, { recursive: true });
  await audit(snapshot);
} finally {
  await rm(snapshot, { recursive: true, force: true });
}
