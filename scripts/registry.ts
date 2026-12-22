import { existsSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
import ts from "typescript";
import registry from "../ui/registry.json";

const root = join(import.meta.dir, "../ui/src");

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

const output = process.argv.includes("--cli") ? "dist/cli" : "showcase/public";
for (const { name, file } of registry) {
  await Bun.write(`${output}/r/${name}.json`, JSON.stringify(sources(file)));
}
console.log(`Prepared ${registry.length} source lists.`);
