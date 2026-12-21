import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

export type RegistryFile = { path: string; target: string };
export type RegistryItem = {
  name: string;
  type: "ui" | "lib" | "style";
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: RegistryFile[];
};

type RegistryJson = { items: RegistryItem[] };

const require = createRequire(import.meta.url);

/** Locate the @preact-shad/ui package that ships the registry source files. */
export function findUiRoot(cwd: string): string {
  try {
    return path.dirname(require.resolve("@preact-shad/ui/package.json"));
  } catch {
    // Fall through to a workspace search for local development.
  }
  let dir = path.resolve(cwd);
  for (;;) {
    const candidate = path.join(dir, "packages", "ui");
    if (existsSync(path.join(candidate, "registry.json"))) return candidate;
    const nodeModules = path.join(dir, "node_modules", "@preact-shad", "ui");
    if (existsSync(path.join(nodeModules, "registry.json"))) return nodeModules;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  const here = path.dirname(fileURLToPath(import.meta.url));
  const bundled = path.resolve(here, "..", "..", "ui");
  if (existsSync(path.join(bundled, "registry.json"))) return bundled;
  throw new Error("Cannot find @preact-shad/ui. Install it in the project or run inside the preact-shad workspace.");
}

export function loadRegistry(uiRoot: string): RegistryItem[] {
  const data = JSON.parse(readFileSync(path.join(uiRoot, "registry.json"), "utf8")) as RegistryJson;
  return data.items;
}

export function resolveItems(registry: RegistryItem[], names: string[]): RegistryItem[] {
  const byName = new Map(registry.map((item) => [item.name, item]));
  const resolved: RegistryItem[] = [];
  const seen = new Set<string>();
  const visit = (name: string): void => {
    if (seen.has(name)) return;
    seen.add(name);
    const item = byName.get(name);
    if (item === undefined) throw new Error(`Unknown registry item: ${name}`);
    for (const dependency of item.registryDependencies ?? []) visit(dependency);
    resolved.push(item);
  };
  for (const name of names) visit(name);
  return resolved;
}

export function registrySource(uiRoot: string, file: RegistryFile): string {
  return path.join(uiRoot, file.path);
}
