import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const cli = path.resolve("packages/cli/dist/index.js");
const dependencies = path.resolve("packages/ui/node_modules");
const config = JSON.parse(readFileSync("packages/ui/registry.json", "utf8"));
const names = config.items.filter((item) => item.type !== "lib").map((item) => item.name);
const project = mkdtempSync(path.join(tmpdir(), "preact-shad-catalog-"));
try {
  writeFileSync(path.join(project, "package.json"), '{"name":"preact-shad-catalog-test","private":true,"type":"module"}\n');
  writeFileSync(path.join(project, "tsconfig.json"), JSON.stringify({
    compilerOptions: {
      target: "ES2022", module: "ESNext", moduleResolution: "Bundler",
      jsx: "react-jsx", jsxImportSource: "preact", strict: true, exactOptionalPropertyTypes: true,
      noPropertyAccessFromIndexSignature: true, noEmit: true, skipLibCheck: true,
    },
    include: ["src"],
  }));
  execFileSync(process.execPath, [cli, "init", "--no-install", "--cwd", project], { stdio: ["ignore", "pipe", "inherit"] });
  execFileSync(process.execPath, [cli, "add", ...names, "--no-install", "--cwd", project], { stdio: ["ignore", "pipe", "inherit"] });
  symlinkSync(dependencies, path.join(project, "node_modules"), "dir");
  execFileSync(path.join(dependencies, ".bin/tsc"), ["-p", path.join(project, "tsconfig.json")], { stdio: "inherit" });
  console.log(`Copied and typechecked ${names.length} installer items in a fresh fixture.`);
} finally {
  rmSync(project, { recursive: true, force: true });
}
