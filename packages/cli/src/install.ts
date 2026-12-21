import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

export type PackageManager = "pnpm" | "npm" | "yarn" | "bun";

export function detectPackageManager(cwd: string): PackageManager {
  if (existsSync(path.join(cwd, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(path.join(cwd, "yarn.lock"))) return "yarn";
  if (existsSync(path.join(cwd, "bun.lockb")) || existsSync(path.join(cwd, "bun.lock"))) return "bun";
  return "npm";
}

type PackageJson = {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

function declared(cwd: string): PackageJson {
  const file = path.join(cwd, "package.json");
  if (!existsSync(file)) return {};
  return JSON.parse(readFileSync(file, "utf8")) as PackageJson;
}

/** Install missing packages with the project package manager. */
export function install(cwd: string, packages: string[], options: { dev?: boolean } = {}): void {
  const name = detectPackageManager(cwd);
  const manifest = declared(cwd);
  const known = { ...manifest.dependencies, ...manifest.devDependencies };
  const missing = packages.filter((entry) => {
    const packageName = entry.startsWith("@") ? entry.split("@").slice(0, 2).join("@") : entry.split("@")[0];
    return packageName !== undefined && !(packageName in known);
  });
  if (missing.length === 0) return;
  const dev = options.dev === true;
  const commands: Record<PackageManager, [string, string[]]> = {
    pnpm: ["pnpm", ["add", ...(dev ? ["-D"] : []), ...missing]],
    npm: ["npm", ["install", ...(dev ? ["-D"] : []), ...missing]],
    yarn: ["yarn", ["add", ...(dev ? ["-D"] : []), ...missing]],
    bun: ["bun", ["add", ...(dev ? ["-d"] : []), ...missing]],
  };
  const [command, args] = commands[name];
  console.log(`\nInstalling ${missing.join(", ")} with ${name}...`);
  const result = spawnSync(command, args, { cwd, stdio: "inherit" });
  if (result.status !== 0) throw new Error(`Failed to install dependencies with ${name}.`);
}
