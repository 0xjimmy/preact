#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const bundled = new URL("./r/", import.meta.url);
const local = !existsSync(bundled);
const registry = local ? new URL("../dist/cli/r/", import.meta.url) : bundled;
const names = process.argv.slice(2);
if (names[0] === "add") names.shift();
else if (!local) names.length = 0;
if (!names.length) {
  console.error("Usage: preact-ui add <component> [component...]");
  process.exit(1);
}

if (!existsSync(registry)) {
  console.error("Run bun run build:cli in the library checkout first.");
  process.exit(1);
}
const files = new Map<string, string>();
for (const name of names) {
  if (name === "index" || !/^[a-z0-9-]+$/.test(name) || !existsSync(new URL(name + ".json", registry))) {
    console.error("Unknown component:", name);
    process.exit(1);
  }
  const sources: Record<string, string> = JSON.parse(readFileSync(new URL(name + ".json", registry), "utf8"));
  for (const [path, content] of Object.entries(sources)) files.set(path, content);
}

for (const [path, content] of files) {
  const target = join("src", path);
  mkdirSync(dirname(target), { recursive: true });
  try {
    writeFileSync(target, content, { flag: "wx" });
    console.log("Added", target);
  } catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "EEXIST")) throw error;
    console.log("Kept", target);
  }
}
