import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, unlinkSync, writeFileSync } from "node:fs";
import { join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import registry from "../ui/registry.json";

const root = fileURLToPath(new URL("../ui/src", import.meta.url));

/** Follow local imports, including type-only imports and re-exports. */
function sources(entry: string) {
  const files = new Map<string, string>();
  function visit(path: string) {
    if (files.has(path)) return;
    if (posix.isAbsolute(path) || path.startsWith("../")) throw new Error(`Invalid source path: ${path}`);
    const text = readFileSync(join(root, path), "utf8");
    files.set(path, text);
    if (path.endsWith(".css")) {
      for (const [, file] of text.matchAll(/@import "([.][^"]+)"/g)) {
        if (file) visit(posix.join(posix.dirname(path), file));
      }
      return;
    }
    for (const { fileName } of ts.preProcessFile(text).importedFiles) {
      if (!fileName.startsWith(".")) continue;
      const base = posix.join(posix.dirname(path), fileName);
      const file = [base + ".ts", base + ".tsx"].find(f => existsSync(join(root, f)));
      if (!file) throw new Error(`Unresolved import ${fileName} in ${path}`);
      visit(file);
    }
  }
  visit(entry);
  return Object.fromEntries(files);
}

const outputs = ["showcase/public/r", "dist/cli/r", "showcase/dist/r"];
const entries = new Map(registry.map(({ name, file }) => [name + ".json", file]));

export function generateRegistry(directory: string) {
  mkdirSync(directory, { recursive: true });
  for (const name of readdirSync(directory)) {
    if (name.endsWith(".json") && !entries.has(name)) unlinkSync(join(directory, name));
  }
  for (const [name, file] of entries) {
    const path = join(directory, name);
    const expected = JSON.stringify(sources(file));
    if (!existsSync(path) || readFileSync(path, "utf8") !== expected) writeFileSync(path, expected);
  }
}

function verify(directories: string[]) {
  const installed = Bun.resolveSync("@preact-shad/ui", join(import.meta.dir, "../showcase/src"));
  if (realpathSync(installed) !== realpathSync(join(root, "index.ts"))) throw Error("Showcase must resolve to ui/src/index.ts");
  const differences: string[] = [];
  const lists = new Map([...entries].map(([name, file]) => [name, sources(file)]));
  for (const directory of directories) {
    const files = new Set(readdirSync(directory));
    for (const [name, file] of entries) {
      const path = join(directory, name);
      if (!files.delete(name)) { differences.push("Missing " + path); continue; }
      const expected = lists.get(name)!;
      const actual = JSON.parse(readFileSync(path, "utf8"));
      if (Object.keys(actual)[0] !== file) differences.push(path + " must start with " + file);
      for (const key of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
        if (actual[key] !== expected[key]) differences.push(path + " differs from ui/src/" + key);
      }
    }
    for (const name of files) differences.push("Unexpected " + join(directory, name));
  }
  if (differences.length) throw Error(differences.join("\n") + "\nRefresh with bun run build and bun run build:cli.");
  console.log("Verified workspace UI resolution and", entries.size, "source lists in", directories);
}

if (import.meta.main) {
  if (process.argv.includes("--verify")) verify(outputs);
  else if (process.argv.includes("--existing")) verify(outputs.filter(existsSync));
  else {
    generateRegistry(process.argv.includes("--cli") ? "dist/cli/r" : "showcase/public/r");
    console.log(`Prepared ${entries.size} source lists.`);
  }
}
