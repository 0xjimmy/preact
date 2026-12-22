import { mkdtempDisposableSync } from "node:fs";
import { resolve } from "node:path";

await Bun.$`vite build`;
using ssr = mkdtempDisposableSync(resolve("node_modules/prerender-"));
await Bun.$`vite build --ssr src/prerender.tsx --outDir ${ssr.path}`;
await import(ssr.path + "/prerender.js");
