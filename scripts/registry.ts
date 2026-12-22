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
      const file = [base + ".ts", base + ".tsx"].find((f) => existsSync(join(root, f)));
      if (!file) throw new Error(`Unresolved import ${fileName} in ${path}`);
      visit(file);
    }
  }
  visit(entry);
  return Object.fromEntries(files);
}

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

if (import.meta.main) generateRegistry(process.argv.includes("--cli") ? "dist/cli/r" : "packages/docs/public/r");
