import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { defaultConfig, ensureTsconfigPaths, ensureViteAlias, ensureViteTailwind, readConfig, writeConfig } from "./config.js";
import { findUiRoot, loadRegistry, resolveItems } from "./registry.js";
import { writeItems } from "./write.js";
import { install } from "./install.js";

export type InitOptions = {
  cwd: string;
  install: boolean;
  overwrite: boolean;
  css?: string | undefined;
};

export function init(options: InitOptions): void {
  const { cwd } = options;
  if (!existsSync(path.join(cwd, "package.json"))) {
    throw new Error(`No package.json found in ${cwd}. Run this inside a project.`);
  }
  const existing = readConfig(cwd);
  const config = existing ?? { ...defaultConfig };
  if (options.css !== undefined) config.css = options.css;
  writeConfig(cwd, config);
  console.log(`\n${existing === null ? "Created" : "Updated"} components.json`);

  const uiRoot = findUiRoot(cwd);
  const registry = loadRegistry(uiRoot);
  const items = resolveItems(registry, ["lib"]);
  const result = writeItems(cwd, config, uiRoot, items, options.overwrite);
  console.log(`Prepared ${result.written.length} helper files${result.skipped.length > 0 ? ` (${result.skipped.length} already existed)` : ""}`);

  const source = readFileSync(path.join(uiRoot, "src/styles/globals.css"), "utf8");
  const themeStart = source.indexOf("@custom-variant");
  const themePart = themeStart >= 0 ? source.slice(themeStart) : source;
  const cssPath = path.resolve(cwd, config.css);
  if (!existsSync(cssPath)) {
    mkdirSync(path.dirname(cssPath), { recursive: true });
    writeFileSync(cssPath, source);
    console.log(`Created ${path.relative(cwd, cssPath)}`);
  } else {
    const current = readFileSync(cssPath, "utf8");
    if (current.includes("@theme inline") || current.includes("--color-background")) {
      console.log(`Theme tokens already present in ${path.relative(cwd, cssPath)}`);
    } else if (current.includes('@import "tailwindcss"')) {
      writeFileSync(cssPath, `${current.trimEnd()}\n\n${themePart}`);
      console.log(`Added theme tokens to ${path.relative(cwd, cssPath)}`);
    } else {
      writeFileSync(cssPath, `@import "tailwindcss";\n\n${themePart}\n\n${current}`);
      console.log(`Added Tailwind and theme tokens to ${path.relative(cwd, cssPath)}`);
    }
  }

  const tsconfig = ensureTsconfigPaths(cwd);
  if (tsconfig === "added") console.log("Added @/* path alias to tsconfig.json");
  else if (tsconfig === "missing") console.log("Could not update tsconfig paths. Add baseUrl and @/* paths yourself.");
  const vite = ensureViteTailwind(cwd);
  if (vite === "added") console.log("Added @tailwindcss/vite to the Vite config");
  else if (vite === "missing") console.log('Could not update the Vite config. Add tailwindcss() from "@tailwindcss/vite" to plugins.');
  const alias = ensureViteAlias(cwd);
  if (alias === "added") console.log("Added the @ -> src alias to the Vite config");
  else if (alias === "missing") console.log('Could not update the Vite config. Add resolve.alias["@"] = "./src".');

  if (options.install) {
    install(cwd, ["preact", "@preact/signals", "lucide-preact", "tailwindcss"]);
    install(cwd, ["@tailwindcss/vite"], { dev: true });
  }

  console.log("\nDone. Add components with:\n  preact-shad add button card dialog\n");
}
