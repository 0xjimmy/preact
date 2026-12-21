import { constants, copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import ts from "typescript";
import registry from "./ui/registry.json";

const root = join(import.meta.dir, "ui/src");
const entries = new Map(registry.map(item => [item.name, item.file]));

/** Follow local imports, including type-only imports and re-exports. */
export function sources(names: string[]) {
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
  for (const name of names) {
    const path = entries.get(name);
    if (!path) throw new Error(`Unknown item: ${name}`);
    visit(path);
  }
  return Object.fromEntries(files);
}

if (import.meta.main) {
  const names = process.argv.slice(2);
  if (!names.length) throw new Error("Run bun /path/to/add.ts styles button dialog from your app.");
  for (const path of Object.keys(sources(names))) {
    const target = join("src", path);
    mkdirSync(dirname(target), { recursive: true });
    try {
      copyFileSync(join(root, path), target, constants.COPYFILE_EXCL);
      console.log("Added", target);
    } catch (error) {
      if (!(error instanceof Error && "code" in error && error.code === "EEXIST")) throw error;
      console.log("Kept", target);
    }
  }
}
