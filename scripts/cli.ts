import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

function files(name: string): Record<string, string> {
  const url = new URL(name, import.meta.url);
  if (!existsSync(url)) throw new Error("Missing package file " + name);
  const output: Record<string, string> = JSON.parse(readFileSync(url, "utf8"));
  for (const path of Object.keys(output)) {
    if (path.includes("\\") || path.includes(":") || path.split("/").some((segment) => !segment || segment === "." || segment === ".."))
      throw new Error("Invalid package path " + path);
  }
  return output;
}

// Check the whole selection before writing any files.
function check(path: string, allowExisting = false) {
  const target = resolve(path);
  const entry = lstatSync(target, { throwIfNoEntry: false });
  if (entry && (!allowExisting || !entry.isFile())) throw new Error("Cannot replace " + target);
  let dir = dirname(target);
  while (dir !== dirname(dir)) {
    const parent = lstatSync(dir, { throwIfNoEntry: false });
    if (parent && !parent.isDirectory()) throw new Error("Expected a directory at " + dir);
    dir = dirname(dir);
  }
}

const [command, ...args] = process.argv.slice(2);
try {
  const local = command === "create" && args[0] === "--archive";
  const archive = local ? args.splice(0, 2)[1] : undefined;
  if (command === "create" && (!local || archive) && args.length <= 1 && !args[0]?.startsWith("-")) {
    const root = resolve(args[0] ?? ".");
    const template = files("./starter.json");
    const entries: [string, string | Uint8Array][] = [];
    if (archive) {
      const manifest = JSON.parse(template["package.json"]!);
      manifest.dependencies["@0xjimmy/preact"] = "file:./preact.tgz";
      template["package.json"] = JSON.stringify(manifest, null, 2) + "\n";
      entries.push(["preact.tgz", readFileSync(archive)]);
    }
    entries.push(...Object.entries(template));
    for (const [path] of entries) check(resolve(root, path));
    for (const [path, body] of entries) {
      const target = resolve(root, path);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, body, { flag: "wx" });
    }
    console.log("Created", root);
  } else if (command === "add" && args.length) {
    for (const name of args) {
      if (!/^[a-z0-9-]+$/.test(name) || !existsSync(new URL("./r/" + name + ".json", import.meta.url))) throw new Error("Unknown component " + name);
      for (const path of Object.keys(files("./r/" + name + ".json"))) check(resolve("src", path), true);
    }
    await import(new URL("./add.js", import.meta.url).href);
  } else {
    console.error("Usage: preact create [--archive file.tgz] [dir] | preact add <component> [component...]");
    process.exitCode = 1;
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
