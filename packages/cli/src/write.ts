import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { resolveAlias, type ComponentsConfig } from "./config.js";
import { registrySource, type RegistryItem } from "./registry.js";

export type WriteResult = {
  written: string[];
  skipped: string[];
};

/** Map a registry target to a project path through components.json aliases. */
export function targetPath(cwd: string, config: ComponentsConfig, target: string): string {
  if (target.startsWith("components/")) {
    return path.join(resolveAlias(config.aliases.components, cwd), target.slice("components/".length));
  }
  if (target.startsWith("lib/")) {
    return path.join(resolveAlias(config.aliases.lib, cwd), target.slice("lib/".length));
  }
  return path.join(cwd, target);
}

/** Copy registry files into the project. */
export function writeItems(cwd: string, config: ComponentsConfig, uiRoot: string, items: RegistryItem[], overwrite: boolean): WriteResult {
  const result: WriteResult = { written: [], skipped: [] };
  for (const item of items) {
    for (const file of item.files) {
      const source = registrySource(uiRoot, file);
      const destination = targetPath(cwd, config, file.target);
      if (existsSync(destination) && !overwrite) {
        result.skipped.push(destination);
        continue;
      }
      const content = readFileSync(source, "utf8");
      mkdirSync(path.dirname(destination), { recursive: true });
      writeFileSync(destination, content);
      result.written.push(destination);
    }
  }
  return result;
}
