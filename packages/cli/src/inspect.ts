import { readConfig } from "./config.js";
import { findUiRoot, loadRegistry, resolveItems } from "./registry.js";

export function inspect(cwd: string, command: "view" | "search" | "info", names: string[]): void {
  const registry = loadRegistry(findUiRoot(cwd));
  if (command === "info") {
    const config = readConfig(cwd);
    console.log(JSON.stringify({ project: cwd, config, installableItems: registry.filter(({ type }) => type !== "lib").length }, null, 2));
    return;
  }
  if (names.length === 0) throw new Error(`Usage: preact-shad ${command} <${command === "view" ? "item" : "query"}>`);
  if (command === "view") {
    const requested = new Set(names);
    const items = resolveItems(registry, names).filter(({ name }) => requested.has(name));
    console.log(JSON.stringify(items, null, 2));
    return;
  }
  const query = names.join(" ").toLowerCase();
  const results = registry.filter(({ name, description, type }) => type !== "lib" &&
    `${name} ${name.replaceAll("-", " ")} ${description}`.toLowerCase().includes(query));
  for (const { name, description } of results) console.log(`${name.padEnd(20)} ${description}`);
  if (results.length === 0) console.log("No items found.");
}
