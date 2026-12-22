import { build } from "@0xjimmy/preact/build";

export const entries = { client: "./src/client.ts", style: "./src/style.css" };
export const config = { entry: "./src/app.tsx", entries };

if (import.meta.main) {
  const result = await build({ ...config, output: Bun.argv.includes("--static") ? "static" : "hybrid" });
  console.log(`Built ${result.pages.length} pages and ${result.files.length} assets`);
}
