import path from "node:path";
import { readConfig } from "./config.js";
import { findUiRoot, loadRegistry, resolveItems } from "./registry.js";
import { writeItems } from "./write.js";
import { install } from "./install.js";

export type AddOptions = {
  cwd: string;
  names: string[];
  install: boolean;
  overwrite: boolean;
};

export function add(options: AddOptions): void {
  const { cwd } = options;
  if (options.names.length === 0) throw new Error("Name at least one component. Try: preact-shad add button");
  const config = readConfig(cwd);
  if (config === null) throw new Error("No components.json found. Run `preact-shad init` first.");
  const uiRoot = findUiRoot(cwd);
  const registry = loadRegistry(uiRoot);
  const items = resolveItems(registry, options.names);
  const result = writeItems(cwd, config, uiRoot, items, options.overwrite);

  for (const file of result.written) console.log(`  added  ${path.relative(cwd, file)}`);
  for (const file of result.skipped) console.log(`  skip   ${path.relative(cwd, file)} (exists, use --overwrite)`);

  const dependencies = [...new Set(items.flatMap((item) => item.dependencies ?? []))];
  if (options.install && dependencies.length > 0) install(cwd, dependencies);

  console.log(`\nInstalled ${options.names.join(", ")}.`);
}
