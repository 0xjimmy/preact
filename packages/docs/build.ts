import { build } from "@0xjimmy/preact/build";
import { prepare } from "./prepare";
import { compileStyles } from "./styles";

export const entries = {
  main: "./src/main.tsx",
  interactive: "./src/examples/interactive.ts",
  fragments: "./src/examples/fragments.ts",
  search: "./src/examples/search-client.tsx",
  style: "./.generated/site.css",
  starter: "../starter/src/client.ts",
  exampleStyle: "../starter/src/style.css",
};
export const config = { entry: "./src/server.tsx", entries, publicPaths: ["/fonts/*"] };

export async function prepareSite() {
  await prepare();
  await compileStyles(entries.style);
}

if (import.meta.main) {
  await prepareSite();
  const site = Bun.env["SITE_ORIGIN"];
  const result = await build({ ...config, ...(site ? { site, sitemap: true } : {}), output: Bun.argv.includes("--static") ? "static" : "hybrid" });
  console.log(`Built ${result.pages.length} pages, ${result.files.length} assets and ${result.runtime.length} live routes`);
}
