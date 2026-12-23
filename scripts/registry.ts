import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import registry from "../packages/ui/registry.json";

const root = fileURLToPath(new URL("../packages/ui/src", import.meta.url));

/** Follow local imports, including type-only imports and re-exports. */
export function sources(entry: string) {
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
      const file = [/\.(tsx?|css)$/.test(base) ? base : base + ".ts", base + ".tsx"].find((f) => existsSync(join(root, f)));
      if (!file) throw new Error(`Unresolved import ${fileName} in ${path}`);
      visit(file);
    }
  }
  visit(entry);
  return Object.fromEntries(files);
}

export function dependencies(files: Record<string, string>) {
  const packages = new Set<string>();
  for (const [path, text] of Object.entries(files)) {
    if (path.endsWith(".css")) continue;
    for (const { fileName } of ts.preProcessFile(text).importedFiles) {
      if (/^(?:[./#]|node:|bun(?:$|:|\/))/.test(fileName)) continue;
      packages.add(
        fileName
          .split("/")
          .slice(0, fileName.startsWith("@") ? 2 : 1)
          .join("/"),
      );
    }
  }
  return [...packages].sort();
}

export function generateRegistry(directory: string) {
  mkdirSync(directory, { recursive: true });
  function save(name: string, value: unknown) {
    const path = join(directory, name + ".json");
    const expected = JSON.stringify(value);
    if (!existsSync(path) || readFileSync(path, "utf8") !== expected) writeFileSync(path, expected);
  }
  const index: Record<string, { file: string; dependencies: string[] }> = {};
  for (const { name, file } of [...registry].sort((a, b) => a.name.localeCompare(b.name, "en"))) {
    const files = sources(file);
    save(name, files);
    index[name] = { file, dependencies: dependencies(files) };
  }
  save("index", index);
  for (const name of readdirSync(directory)) {
    if (name.endsWith(".json") && name !== "index.json" && !Object.hasOwn(index, name.slice(0, -5))) unlinkSync(join(directory, name));
  }
}

if (import.meta.main) generateRegistry(process.argv.includes("--cli") ? "dist/cli/r" : "packages/docs/public/r");
