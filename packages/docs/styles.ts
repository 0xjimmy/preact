import { join, resolve } from "node:path";
import { compile, optimize } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";

type Fonts = readonly (readonly [string, string])[];
const base = join(import.meta.dir, "src");

export async function compileStyles(output: string, inputs = ["src", "../ui/src", "bench"].map((dir) => dir + "/**/*.{ts,tsx}"), typeset = true, fonts: Fonts = []) {
  let css = await Bun.file(join(base, "index.css")).text();
  for (const [source, url] of fonts) css = css.replaceAll(source, url);
  const sheet = await compile((typeset ? '@import "./pages/typeset/typeset.css";\n' : "") + css, { base, onDependency() {} });
  const candidates = new Scanner({ sources: inputs.map((pattern) => ({ base: import.meta.dir, pattern, negated: false })) }).scan();
  if (!candidates.length) throw new Error("No Tailwind classes found for " + output);
  await Bun.write(output, optimize(sheet.build(candidates), { minify: true }).code);
}

// The server renders these views outside the hydrated root. Scan their retained sources for CSS only.
const serverViews: Record<string, string[]> = { home: ["./src/pages/home-gallery.tsx"] };

// Include retained sources in lazy chunks too.
export async function compileSections(entries: Record<string, string>, outputs: Record<string, string>, fonts: Fonts) {
  const sections = Object.entries(entries).map(([name, entry]) => ({ name, roots: [entry, ...(serverViews[name] ?? [])] }));
  const result = await Bun.build({
    entrypoints: [...new Set(sections.flatMap(({ roots }) => roots))],
    target: "browser",
    minify: true,
    splitting: true,
    naming: "[name]-[hash].[ext]",
    env: "disable",
    metafile: true,
  });
  const chunks = result.metafile!.outputs;
  const entryPaths = new Map<string, string>();
  for (const [path, chunk] of Object.entries(chunks)) {
    if (chunk.entryPoint) entryPaths.set(resolve(chunk.entryPoint), path);
  }
  for (const { name, roots } of sections) {
    const sources = new Set<string>();
    const paths = new Set<string>();
    for (const root of roots) {
      const path = entryPaths.get(resolve(root));
      if (!path) throw new Error("Missing style entry " + root);
      paths.add(path);
    }
    // Set iteration also visits newly added shared and lazy chunks, once per section.
    for (const path of paths) {
      const chunk = chunks[path]!;
      for (const item of chunk.imports) paths.add(item.path);
      for (const [source, input] of Object.entries(chunk.inputs)) {
        if (input.bytesInOutput && /^(?:src|\.\.\/ui\/src)\/.*\.tsx?$/.test(source)) sources.add(source);
      }
    }
    await compileStyles(outputs["style_" + name]!, [...sources], name === "typeset", fonts);
  }
}
