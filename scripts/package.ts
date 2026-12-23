import { copyFileSync, cpSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import framework from "../packages/framework/package.json";
import ui from "../packages/ui/package.json";
import starter from "../packages/starter/package.json";
import { generateRegistry } from "./registry";

const out = "dist/package";
const { devDependencies: _workspace, ...manifest } = framework;
const distribution = {
  ...manifest,
  bin: { preact: "./cli.js" },
  exports: { ...manifest.exports, "./ui": "./ui/index.ts", "./styles/*": "./ui/styles/*" },
  dependencies: ui.dependencies,
  files: ["src", "ui", "r", "add.js", "cli.js", "starter.json"],
};

function template() {
  const root = "packages/starter";
  const files: Record<string, string> = {
    "package.json": JSON.stringify({ ...starter, name: "preact-app", dependencies: { ...starter.dependencies, [framework.name]: framework.version } }, null, 2) + "\n",
  };
  const allowed = new Set(["README.md", "tsconfig.json", "build.ts", "dev.ts", "cloudflare.config.ts", "Dockerfile", ".dockerignore", ".gitignore"]);
  function visit(prefix = "") {
    for (const entry of readdirSync(join(root, prefix), { withFileTypes: true })) {
      const path = prefix + entry.name;
      if (entry.isDirectory() && (["src", "public", "lib", "scripts"].includes(path) || path.startsWith("lib/"))) visit(path + "/");
      if (!entry.isFile()) continue;
      if (
        allowed.has(path) ||
        /^src\/[\w-]+\.(ts|tsx|css)$/.test(path) ||
        /^public\/[\w-]+\.(txt|svg|css|html)$/.test(path) ||
        /^lib\/preact\/.+\.(tsx?|mjs|mts|d\.mts)$/.test(path) ||
        path === "scripts/ui.ts"
      )
        files[path] = readFileSync(join(root, path), "utf8");
    }
  }
  visit();
  if (!files["src/app.tsx"]) throw new Error("Missing starter app");
  return JSON.stringify(files);
}

const starterFiles = template();
generateRegistry("dist/cli/r");
await Bun.$`bun build scripts/add.ts --target=node --outfile dist/cli/add.js`;
copyFileSync("scripts/installer.json", "dist/cli/package.json");
copyFileSync("LICENSE", "dist/cli/LICENSE");

const cli = new Bun.Transpiler({ loader: "ts", target: "node" }).transformSync(readFileSync("scripts/cli.ts", "utf8"));
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const [source, target] of [
  ["packages/framework/src", "src"],
  ["packages/ui/src", "ui"],
  ["dist/cli/r", "r"],
] as const) {
  cpSync(source, join(out, target), {
    recursive: true,
    filter(path) {
      const entry = lstatSync(path);
      if (entry.isDirectory()) return !basename(path).startsWith(".");
      return entry.isFile() && resolve(path) !== resolve("packages/framework/src/ui.ts") && /\.(tsx?|css|mjs|mts|json)$/.test(path);
    },
  });
}
copyFileSync("dist/cli/add.js", join(out, "add.js"));
copyFileSync("LICENSE", join(out, "LICENSE"));
writeFileSync(join(out, "starter.json"), starterFiles);
writeFileSync(join(out, "cli.js"), "#!/usr/bin/env node\n" + cli, { mode: 0o755 });
writeFileSync(join(out, "package.json"), JSON.stringify(distribution, null, 2) + "\n");
