import { join } from "node:path";
import ts from "typescript";
import framework from "../framework/package.json";

import { sections as guides } from "./src/site/navigation";

async function write(name: string, text: string, directory = ".generated") {
  const path = join(import.meta.dir, directory, name);
  if (!(await Bun.file(path).exists()) || (await Bun.file(path).text()) !== text) await Bun.write(path, text);
}

const save = (name: string, value: unknown) => write(name + ".json", JSON.stringify(value));

function modules(directory: string) {
  return Array.from(new Bun.Glob("*.{ts,tsx}").scanSync(join(import.meta.dir, "src", directory)), (file) => file.split(".")[0]!).sort();
}

const sections = modules("sections");
const examples = modules("docs/examples");
const previewName = (name: string) => "preview" + name[0]!.toUpperCase() + name.slice(1);
export const sectionEntries = Object.fromEntries([...sections, ...examples.map(previewName)].map((name) => [name, "./.generated/" + name + ".ts"])) as Record<
  keyof typeof import("./.generated/sections"),
  string
>;

// The server and browser import the same pages. Standalone previews need neither the docs shell nor the other examples.
async function prepareEntries() {
  const exports: string[] = [];
  async function entry(name: string, source: string, standalone = false) {
    if (!/^[a-z][a-zA-Z0-9]*$/.test(name)) throw new Error("Invalid section name " + name);
    const imports = standalone ? "" : 'import { view } from "../src/app";\n';
    await write(name + ".ts", `import { start } from "../src/main";\n${imports}import pages from "${source}";\nstart(pages${standalone ? "" : ", view"});\n`);
    exports.push(`export { default as ${name} } from "${source}";\n`);
  }
  for (const name of sections) await entry(name, "../src/sections/" + name);
  for (const group of examples) {
    const name = previewName(group);
    await write(
      name + "-pages.ts",
      `import examples from "../src/docs/examples/${group}";\nimport { previewPages } from "../src/site/preview-routes";\nexport default previewPages(examples);\n`,
    );
    await entry(name, "./" + name + "-pages", true);
  }
  await write("sections.ts", exports.join(""));
}

type Excerpt = { start: number; end: number; line: number };
type Settings = Excerpt & { name: string };

// Index the literal Hono calls once. The browser slices the original files and never loads the compiler.
function handlers(files: Record<string, string>) {
  const routes: Record<string, Excerpt & { file: string; settings: Settings[] }> = {};
  for (const file of ["src/app.tsx", "examples/pages.tsx", "examples/streams.tsx", "examples/search-api.ts"]) {
    const source = ts.createSourceFile(file, files[file]!, ts.ScriptTarget.Latest);
    const objects = new Map<string, ts.ObjectLiteralExpression>();
    const excerpt = (start: number, end: number) => ({ start, end, line: source.getLineAndCharacterOfPosition(start).line + 1 });

    // Keep page and stream options next to the build files. Include referenced policies.
    function settings(route: ts.CallExpression) {
      const parts = new Map<string, Excerpt>();
      function find(node: ts.Node) {
        if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
          const name = node.expression.text;
          const options = ["page", "staticRoute"].includes(name) ? node.arguments[0] : ["html", "stream", "progressive"].includes(name) ? node.arguments[2] : undefined;
          if (options && ts.isObjectLiteralExpression(options)) {
            parts.set(name + " options", excerpt(options.getStart(source), options.end));
            for (const property of options.properties) {
              const ref = ts.isPropertyAssignment(property) ? property.initializer : ts.isSpreadAssignment(property) ? property.expression : undefined;
              const value = ref && ts.isIdentifier(ref) && objects.get(ref.text);
              if (value) parts.set(ref.getText(source), excerpt(value.getStart(source), value.end));
            }
          }
        }
        ts.forEachChild(node, find);
      }
      route.arguments.forEach(find);
      return Array.from(parts, ([name, value]) => ({ name, ...value }));
    }

    function visit(node: ts.Node) {
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer && ts.isObjectLiteralExpression(node.initializer))
        objects.set(node.name.text, node.initializer);
      if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
        const method = node.expression.name.text;
        const path = node.arguments[0];
        if ((method === "get" || method === "post") && path && ts.isStringLiteral(path) && path.text.startsWith("/")) {
          const key = method.toUpperCase() + " " + path.text;
          if (routes[key]) throw new Error("Duplicate example " + key);
          const start = node.expression.name.getStart(source) - 1;
          routes[key] = { file, ...excerpt(start, node.end), settings: settings(node) };
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  return routes;
}

// Only these public settings and display sources can enter the examples.
export async function prepare() {
  await prepareEntries();
  await save("agents", await Bun.file(join(import.meta.dir, "../starter/AGENTS.md")).text());
  await save("icon", "data:image/svg+xml," + encodeURIComponent((await Bun.file(join(import.meta.dir, "public/favicon.svg")).text()).trim()));
  const setting = (key: string) => Bun.env["SITE_" + key] ?? Bun.env["VITE_" + key];
  for (const name of ["ui.ts", "create.ts"]) {
    const source = Bun.file(join(import.meta.dir, "../../scripts", name));
    const target = join(import.meta.dir, "public", name);
    if (name === "ui.ts" || (await source.exists())) {
      const text = await source.text();
      if (!(await Bun.file(target).exists()) || (await Bun.file(target).text()) !== text) await Bun.write(target, text);
    }
  }
  const ref = setting("REPOSITORY_REF") || "main";
  const origin = (setting("ORIGIN") || "https://preact.0xjimmy.xyz").replace(/\/+$/, "");
  const rawBase = "https://raw.githubusercontent.com/0xjimmy/preact/" + ref;
  await save("distribution", {
    repository: (setting("REPOSITORY_URL") ?? framework.repository.replace("github:", "https://github.com/")).replace(/\/+$/, ""),
    ref,
    rawBase,
    registryUrl: origin + "/r",
    sources: (setting("SOURCE_URL") || "/r").replace(/\/+$/, ""),
    packageName: setting("UI_PACKAGE") || framework.name + "/ui",
    installer: setting("INSTALLER_PACKAGE") || "",
  });
  const blocks = join(import.meta.dir, "../ui/src/components/blocks");
  const sources: Record<string, string> = {};
  // File order differs across checkouts. Stable source order keeps unchanged browser assets in cache.
  const files = new Bun.Glob("{auth-assets,auth-form,dashboard-01,login-*,signup-*,sidebar-primary,sidebar-secondary}.{ts,tsx}");
  for (const name of Array.from(files.scanSync(blocks)).sort()) sources[name] = await Bun.file(join(blocks, name)).text();
  await save("blocks", sources);
  await save("typeset", { css: await Bun.file(join(import.meta.dir, "src/pages/typeset/typeset.css")).text() });
  const examples: Record<string, string> = {};
  for (const name of ["build.ts", "dev.ts", "cloudflare.config.ts", "src/app.tsx", "src/client.ts", "src/counter.tsx", "src/style.css"])
    examples[name] = await Bun.file(join(import.meta.dir, "../starter", name)).text();
  for (const name of ["article.tsx", "pages.tsx", "interactive.ts", "editor.tsx", "fragments.ts", "streams.tsx", "search.tsx", "search-api.ts", "search-client.tsx"])
    examples["examples/" + name] = await Bun.file(join(import.meta.dir, "src/examples", name)).text();
  for (const name of ["build.ts", "cloudflare.config.ts", "src/server.tsx"]) examples["docs/" + name] = await Bun.file(join(import.meta.dir, name)).text();
  await save("examples", examples);
  await save("handlers", handlers(examples));
  for (const font of ["geist", "geist-mono"]) {
    const directory = join(import.meta.dir, "node_modules/@fontsource-variable", font);
    const output = join(import.meta.dir, "public/fonts", font);
    await Bun.write(output + ".woff2", Bun.file(join(directory, "files", font + "-latin-wght-normal.woff2")));
    await Bun.write(output + "-license.txt", Bun.file(join(directory, "LICENSE")));
  }
  const { DOCS } = await import("./src/docs/registry");
  const { AI_DOCS } = await import("./src/pages/ai");
  const { blockIds } = await import("./src/pages/blocks");
  await save(
    "gallery",
    DOCS.map(({ slug, title, description }) => ({ slug, title, description })),
  );
  const label = ({ title, slug }: { title: string; slug: string }) => ({ title, slug });
  await save("navigation", { components: DOCS.map(label), ai: AI_DOCS.map(label), blockIds });
  const index = [
    "# Preact and Hono",
    "",
    `> Starter and UI guides at ${origin}`,
    "",
    "~~~sh",
    `curl -fsSL ${rawBase}/scripts/create.ts | bun - my-app`,
    "cd my-app",
    "bun install",
    "bun scripts/ui.ts list",
    "bun run add styles button",
    "bun run check",
    "~~~",
    "",
    `- [UI registry](${origin}/r/index.json)`,
  ];
  for (const root of ["/docs", "/framework", "/components"] as const) {
    index.push("", "## " + root.slice(1), "");
    for (const [label, path] of guides[root]) index.push(`- [${label}](${origin}${path})`);
  }
  for (const { title, slug } of DOCS) index.push(`- [${title}](${origin}/components/${slug})`);
  index.push("", "## AI elements", "");
  for (const { title, slug } of AI_DOCS) index.push(`- [${title}](${origin}/components/ai-elements/${slug})`);
  await write("llms.txt", index.join("\n") + "\n", "public");
}

if (import.meta.main) await prepare();
