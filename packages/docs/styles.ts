import { join } from "node:path";
import { compile, optimize } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";

const base = join(import.meta.dir, "src");

export async function compileStyles(output: string, inputs = ["src", "../ui/src", "bench"].map((dir) => dir + "/**/*.{ts,tsx}"), typeset = true) {
  const css = await Bun.file(join(base, "index.css")).text();
  const sheet = await compile((typeset ? '@import "./pages/typeset/typeset.css";\n' : "") + css, { base, onDependency() {} });
  const candidates = new Scanner({ sources: inputs.map((pattern) => ({ base: import.meta.dir, pattern, negated: false })) }).scan();
  if (!candidates.length) throw new Error("No Tailwind classes found for " + output);
  await Bun.write(output, optimize(sheet.build(candidates), { minify: true }).code);
}

// Use the same split boundaries as the browser build. Include retained sources in lazy chunks too.
export async function compileSections(entries: Record<string, string>, outputs: Record<string, string>) {
  for (const [name, entry] of Object.entries(entries)) {
    const result = await Bun.build({ entrypoints: [entry], target: "browser", minify: true, splitting: true, naming: "[name]-[hash].[ext]", env: "disable", metafile: true });
    const sources = new Set<string>();
    for (const output of Object.values(result.metafile!.outputs)) {
      for (const [path, input] of Object.entries(output.inputs)) {
        if (input.bytesInOutput && /^(?:src|\.\.\/ui\/src)\/.*\.tsx?$/.test(path)) sources.add(path);
      }
    }
    await compileStyles(outputs["style_" + name]!, [...sources], name === "typeset");
  }
}
