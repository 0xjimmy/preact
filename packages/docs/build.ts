import { generateRegistry } from "../../scripts/registry";
import { build } from "@0xjimmy/preact/build";
import { prepare, sectionEntries } from "./prepare";
import { bookmarks } from "./src/redirects";
import { compileSections, compileStyles } from "./styles";

const styles = Object.fromEntries(
  Object.keys(sectionEntries).map((name) => ["style_" + name, import.meta.main ? "./.generated/" + name + ".css" : "./.generated/site.css"]),
) as Record<`style_${keyof typeof sectionEntries}`, string>;

export const entries = {
  ...sectionEntries,
  interactive: "./src/examples/interactive.ts",
  fragments: "./src/examples/fragments.ts",
  search: "./src/examples/search-client.tsx",
  ...styles,
  starter: "../starter/src/client.ts",
  exampleStyle: "../starter/src/style.css",
};
export const config = {
  entry: "./src/server.tsx",
  entries,
  splitting: [["starter", "interactive"], ...Object.keys(sectionEntries).map((name) => [name])],
  staticMaxAge: 30,
  publicPaths: ["/fonts/*"],
};

export async function prepareSite() {
  generateRegistry("public/r");
  await prepare();
  if (import.meta.main) await compileSections(sectionEntries, styles);
  else await compileStyles("./.generated/site.css");
}

if (import.meta.main) {
  await prepareSite();
  const site = Bun.env["SITE_ORIGIN"];
  const result = await build({ ...config, ...(site ? { site, sitemap: true } : {}), output: Bun.argv.includes("--static") ? "static" : "hybrid" });
  if (!result.server) {
    const moved = bookmarks(result.pages.map(({ path }) => path));
    await Bun.write("dist/public/_redirects", Array.from(moved, ([from, to]) => from + " " + to + " 301\n").join(""));
  }
  console.log(`Built ${result.pages.length} pages, ${result.files.length} assets and ${result.runtime.length} live routes`);
}
