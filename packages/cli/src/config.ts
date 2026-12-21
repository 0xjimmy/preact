import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

export type Aliases = {
  components: string;
  ui: string;
  lib: string;
  utils: string;
  hooks?: string;
};

export type ComponentsConfig = {
  $schema?: string;
  style: string;
  baseColor: string;
  css: string;
  cssVariables: boolean;
  aliases: Aliases;
};

export const defaultConfig: ComponentsConfig = {
  $schema: "https://preact-shad.dev/schema/components.json",
  style: "vega",
  baseColor: "neutral",
  css: "src/index.css",
  cssVariables: true,
  aliases: {
    components: "@/components",
    ui: "@/components/ui",
    lib: "@/lib",
    utils: "@/lib/utils",
  },
};

/** Strip JSON with comments (tsconfig style) down to parseable JSON. */
export function parseJsonc<T>(input: string): T {
  let out = "";
  let inString = false;
  let escaped = false;
  for (let i = 0; i < input.length; i += 1) {
    const char = input[i] ?? "";
    const next = input[i + 1];
    if (inString) {
      out += char;
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') {
      inString = true;
      out += char;
      continue;
    }
    if (char === "/" && next === "/") {
      while (i < input.length && input[i] !== "\n") i += 1;
      out += "\n";
      continue;
    }
    if (char === "/" && next === "*") {
      i += 2;
      while (i < input.length && !(input[i] === "*" && input[i + 1] === "/")) i += 1;
      i += 1;
      continue;
    }
    out += char;
  }
  return JSON.parse(out.replace(/,\s*([}\]])/g, "$1")) as T;
}

export function readConfig(cwd: string): ComponentsConfig | null {
  const file = path.join(cwd, "components.json");
  if (!existsSync(file)) return null;
  return parseJsonc<ComponentsConfig>(readFileSync(file, "utf8"));
}

export function writeConfig(cwd: string, config: ComponentsConfig): void {
  writeFileSync(path.join(cwd, "components.json"), `${JSON.stringify(config, null, 2)}\n`);
}

type TsConfig = {
  compilerOptions?: {
    baseUrl?: string;
    paths?: Record<string, string[]>;
  };
};

function readTsConfig(cwd: string): { file: string; data: TsConfig } | null {
  for (const name of ["tsconfig.json", "tsconfig.app.json"]) {
    const file = path.join(cwd, name);
    if (existsSync(file)) return { file, data: parseJsonc<TsConfig>(readFileSync(file, "utf8")) };
  }
  return null;
}

/** Resolve an alias such as `@/components/ui` through tsconfig paths. */
export function resolveAlias(alias: string, cwd: string): string {
  const tsconfig = readTsConfig(cwd);
  if (tsconfig?.data.compilerOptions?.paths) {
    const base = path.resolve(path.dirname(tsconfig.file), tsconfig.data.compilerOptions.baseUrl ?? ".");
    for (const [pattern, targets] of Object.entries(tsconfig.data.compilerOptions.paths)) {
      const target = targets[0];
      if (target === undefined) continue;
      const star = pattern.indexOf("*");
      if (star >= 0) {
        const prefix = pattern.slice(0, star);
        const suffix = pattern.slice(star + 1);
        if (alias.startsWith(prefix) && alias.endsWith(suffix)) {
          const wildcard = alias.slice(prefix.length, alias.length - suffix.length);
          return path.resolve(base, target.replace("*", wildcard));
        }
      } else if (pattern === alias) {
        return path.resolve(base, target);
      }
    }
  }
  if (alias.startsWith("@/")) return path.join(cwd, "src", alias.slice(2));
  return path.resolve(cwd, alias);
}

/** Add `@/*` paths to tsconfig without reformatting the file. */
export function ensureTsconfigPaths(cwd: string): "added" | "present" | "missing" {
  const entry = readTsConfig(cwd);
  if (entry === null) return "missing";
  const text = readFileSync(entry.file, "utf8");
  if (/"paths"\s*:/.test(text)) return "present";
  const marker = /"compilerOptions"\s*:\s*\{/;
  if (!marker.test(text)) return "missing";
  const patched = text.replace(marker, (match) => `${match}\n    "baseUrl": ".",\n    "paths": { "@/*": ["./src/*"] },`);
  writeFileSync(entry.file, patched);
  return "added";
}

function addImport(text: string, importLine: string): string {
  const lastImport = [...text.matchAll(/^import .*$/gm)].at(-1);
  if (lastImport === undefined) return `${importLine}\n${text}`;
  const index = (lastImport.index ?? 0) + lastImport[0].length;
  return `${text.slice(0, index)}\n${importLine}${text.slice(index)}`;
}

function findViteConfig(cwd: string): string | undefined {
  return ["vite.config.ts", "vite.config.js", "vite.config.mts", "vite.config.mjs"].map((name) => path.join(cwd, name)).find((candidate) => existsSync(candidate));
}

/** Add the Tailwind Vite plugin to a Vite config when the pattern is recognized. */
export function ensureViteTailwind(cwd: string): "added" | "present" | "missing" {
  const file = findViteConfig(cwd);
  if (file === undefined) return "missing";
  const text = readFileSync(file, "utf8");
  if (text.includes("@tailwindcss/vite")) return "present";
  if (!/plugins\s*:\s*\[/.test(text)) return "missing";
  let patched = addImport(text, 'import tailwindcss from "@tailwindcss/vite";');
  patched = patched.replace(/plugins\s*:\s*\[([\s\S]*?)\]/, (match, inner: string) => {
    if (inner.includes("tailwindcss()")) return match;
    return `plugins: [${inner.trimEnd()}${inner.trim().length > 0 ? ", " : ""}tailwindcss()]`;
  });
  writeFileSync(file, patched);
  return "added";
}

/** Add the `@` -> `src` alias to a Vite config. */
export function ensureViteAlias(cwd: string): "added" | "present" | "missing" {
  const file = findViteConfig(cwd);
  if (file === undefined) return "missing";
  const text = readFileSync(file, "utf8");
  if (/"@"|'@'|vite-tsconfig-paths/.test(text)) return "present";
  const alias = `"@": fileURLToPath(new URL("./src", import.meta.url))`;
  let patched = text.includes("node:url") ? text : addImport(text, 'import { fileURLToPath } from "node:url";');
  if (/alias\s*:\s*\{/.test(patched)) {
    patched = patched.replace(/alias\s*:\s*\{/, (match) => `${match} ${alias},`);
  } else if (/resolve\s*:\s*\{/.test(patched)) {
    patched = patched.replace(/resolve\s*:\s*\{/, (match) => `${match}\n    alias: { ${alias} },`);
  } else if (/defineConfig\(\s*\{/.test(patched)) {
    patched = patched.replace(/defineConfig\(\s*\{/, (match) => `${match}\n  resolve: { alias: { ${alias} } },`);
  } else {
    return "missing";
  }
  writeFileSync(file, patched);
  return "added";
}

export function ensureDir(file: string): void {
  mkdirSync(path.dirname(file), { recursive: true });
}
