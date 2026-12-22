import { generateRegistry } from "../../scripts/registry";
import { build } from "@0xjimmy/preact/build";
import { prepare, sectionEntries } from "./prepare";
import { bookmarks } from "./src/redirects";
import { compileStyles } from "./styles";

export const entries = {
  ...sectionEntries,
  interactive: "./src/examples/interactive.ts",
  fragments: "./src/examples/fragments.ts",
  search: "./src/examples/search-client.tsx",
  style: "./.generated/site.css",
  starter: "../starter/src/client.ts",
  exampleStyle: "../starter/src/style.css",
};
export const config = { entry: "./src/server.tsx", entries, splitting: ["starter", "interactive"], staticMaxAge: 30, publicPaths: ["/fonts/*"] };

export async function prepareSite() {
  generateRegistry("public/r");
  await prepare();
  await compileStyles(entries.style);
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
