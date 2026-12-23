import { lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";

const excluded = (name: string) => ["node_modules", "dist", ".cloudflare", ".git"].includes(name) || name.startsWith(".env");
const files = new Map<string, Uint8Array>();

function add(path: string, data: Uint8Array) {
  const parts = path.split("/");
  if (parts.some(excluded)) return;
  if (/[\\:\0]/.test(path) || parts.some((part) => !part || part === "." || part === "..") || files.has(path)) throw new Error("Invalid starter path " + path);
  files.set(path, data);
}

function local(dir: string, prefix = "") {
  if (!lstatSync(dir).isDirectory()) throw new Error("Expected a directory at " + dir);
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (excluded(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) local(path, prefix + entry.name + "/");
    else if (entry.isFile()) add(prefix + entry.name, readFileSync(path));
    else throw new Error("Unexpected starter entry " + path);
  }
}

async function download(repo: string, ref: string) {
  if (!/^[\w-]+\/[\w.-]+$/.test(repo) || !ref || [repo, ref].some((value) => value.split("/").some((part) => part === "." || part === "..")))
    throw new Error("Invalid repository or ref");
  const response = await fetch("https://codeload.github.com/" + repo + "/tar.gz/" + ref.split("/").map(encodeURIComponent).join("/"));
  if (!response.ok) throw new Error("Cannot download starter (HTTP " + response.status + ")");
  const archive = new Bun.Archive(await response.arrayBuffer());
  for (const [name, file] of await archive.files("*/packages/starter/**")) {
    const match = /^[^/]+\/packages\/starter\/(.+)$/.exec(name);
    if (match) add(match[1]!, await file.bytes());
  }
}

function create(root: string) {
  const manifest = files.get("package.json");
  if (!manifest) throw new Error("Missing starter package.json");
  const pkg = JSON.parse(new TextDecoder().decode(manifest));
  pkg.name = basename(root);
  files.set("package.json", new TextEncoder().encode(JSON.stringify(pkg, null, 2) + "\n"));

  // Validate the entire tree before creating even the first directory.
  for (const path of files.keys()) {
    const target = join(root, path);
    if (lstatSync(target, { throwIfNoEntry: false })) throw new Error("Cannot replace " + target);
    for (let dir = dirname(target); dir !== dirname(dir); dir = dirname(dir)) {
      const entry = lstatSync(dir, { throwIfNoEntry: false });
      if (entry && !entry.isDirectory()) throw new Error("Expected a directory at " + dir);
    }
    for (let parent = dirname(path); parent !== "."; parent = dirname(parent)) {
      if (files.has(parent)) throw new Error("Conflicting starter path " + path);
    }
  }
  for (const [path, data] of files) {
    const target = join(root, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, data, { flag: "wx" });
  }
  console.log("Created", root);
}

try {
  const { positionals, values } = parseArgs({
    args: process.argv.slice(2),
    allowPositionals: true,
    options: { repo: { type: "string", default: "0xjimmy/preact" }, ref: { type: "string", default: "main" }, from: { type: "string" } },
  });
  if (positionals.length !== 1 || !positionals[0]) throw new Error("Usage: bun scripts/create.ts [--repo owner/name] [--ref ref] [--from dir] <target>");
  if (values.from !== undefined) local(resolve(values.from));
  else await download(values.repo, values.ref);
  create(resolve(positionals[0]));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
