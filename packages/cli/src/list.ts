import { findUiRoot, loadRegistry } from "./registry.js";

export function list(cwd: string): void {
  const registry = loadRegistry(findUiRoot(cwd));
  console.log("\nAvailable components:\n");
  for (const item of registry) {
    if (item.name === "lib" || item.name === "styles") continue;
    console.log(`  ${item.name.padEnd(18)} ${item.description}`);
  }
  console.log("");
}
