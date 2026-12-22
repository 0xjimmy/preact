import { join } from "node:path";
import ui from "../ui/package.json";
import installer from "../../scripts/installer.json";

async function save(name: string, value: unknown) {
  const path = join(import.meta.dir, ".generated", name + ".json");
  const text = JSON.stringify(value);
  if (!(await Bun.file(path).exists()) || (await Bun.file(path).text()) !== text) await Bun.write(path, text);
}

// Only these public settings and display sources can enter the examples.
export async function prepare() {
  const setting = (key: string) => Bun.env["SITE_" + key] ?? Bun.env["VITE_" + key];
  await save("distribution", {
    staticOnly: Bun.argv.includes("--static"),
    repository: (setting("REPOSITORY_URL") ?? ui.repository.replace("github:", "https://github.com/")).replace(/\/+$/, ""),
    ref: setting("REPOSITORY_REF") || "main",
    sources: (setting("SOURCE_URL") || "/r").replace(/\/+$/, ""),
    packageName: setting("UI_PACKAGE") || ui.name,
    installer: setting("INSTALLER_PACKAGE") || installer.name,
  });
  const blocks = join(import.meta.dir, "../ui/src/components/blocks");
  const sources: Record<string, string> = {};
  for (const name of new Bun.Glob("{auth-assets,auth-form,dashboard-01,login-*,signup-*,sidebar-primary,sidebar-secondary}.{ts,tsx}").scanSync(blocks))
    sources[name] = await Bun.file(join(blocks, name)).text();
  await save("blocks", sources);
  await save("typeset", { css: await Bun.file(join(import.meta.dir, "src/pages/typeset/typeset.css")).text() });
  const examples: Record<string, string> = {};
  for (const name of ["build.ts", "dev.ts", "cloudflare.config.ts", "src/app.tsx", "src/client.ts", "src/counter.tsx"])
    examples[name] = await Bun.file(join(import.meta.dir, "../starter", name)).text();
  for (const name of ["article.tsx", "pages.tsx", "interactive.ts", "editor.tsx", "fragments.ts", "streams.tsx", "search.tsx", "search-api.ts", "search-client.tsx"])
    examples["examples/" + name] = await Bun.file(join(import.meta.dir, "src/examples", name)).text();
  await save("examples", examples);
  for (const font of ["geist", "geist-mono"]) {
    const directory = join(import.meta.dir, "node_modules/@fontsource-variable", font);
    const output = join(import.meta.dir, "public/fonts", font);
    await Bun.write(output + ".woff2", Bun.file(join(directory, "files", font + "-latin-wght-normal.woff2")));
    await Bun.write(output + "-license.txt", Bun.file(join(directory, "LICENSE")));
  }
  const { DOCS } = await import("./src/docs/registry");
  const { AI_DOCS } = await import("./src/pages/ai");
  const { blockIds } = await import("./src/pages/blocks");
  const { createPreviewPaths } = await import("./src/pages/create");
  const label = ({ title, slug }: { title: string; slug: string }) => ({ title, slug });
  await save("navigation", { components: DOCS.map(label), ai: AI_DOCS.map(label), blockIds, createPreviewPaths });
}

if (import.meta.main) await prepare();
