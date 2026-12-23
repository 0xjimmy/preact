import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const root = resolve(import.meta.dir, "..");
const source = join(root, "packages/framework/src");
const starter = join(root, "packages/starter");
const lib = join(starter, "lib/preact");
const check = process.argv.includes("--check");

function sync(from: string, to: string) {
  if (check) {
    if (!existsSync(to) || !readFileSync(from).equals(readFileSync(to))) throw new Error("Run bun scripts/sync-starter.ts to update " + to);
  } else {
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(from, to);
  }
}

const files = new Set(readdirSync(source, { recursive: true, encoding: "utf8" }).filter((path) => path !== "ui.ts" && /\.(tsx?|mjs|mts)$/.test(path)));
if (!check) rmSync(lib, { recursive: true, force: true });
else
  for (const entry of readdirSync(lib, { recursive: true, withFileTypes: true })) {
    if (entry.isDirectory()) continue;
    const path = join(entry.parentPath, entry.name);
    if (!entry.isFile() || !files.has(path.slice(lib.length + 1))) throw new Error("Unexpected starter file " + path);
  }
for (const path of files) sync(join(source, path), join(lib, path));
const installer = join(root, "scripts/ui.ts");
if (existsSync(installer)) sync(installer, join(starter, "scripts/ui.ts"));
