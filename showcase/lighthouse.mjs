import { preview } from "vite";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";

const route = process.argv[2] ?? "/docs/components/accordion";
if (!/^\/[a-z0-9/-]+$/.test(route) || route.startsWith("//")) throw Error("Expected a local docs path");
const server = await preview({root:"showcase",preview:{host:"127.0.0.1",port:4174}});
try {
  const dir = "bench/results";
  mkdirSync(dir, {recursive:true});
  const url = server.resolvedUrls.local[0] + route.slice(1);
  const cli = createRequire(import.meta.url).resolve("lighthouse/cli/index.js");
  const child = spawn(process.execPath, [cli,url,"--quiet","--chrome-flags=--headless --disable-gpu",
    "--output=html","--output=json","--output-path=" + dir + "/lighthouse"],{
    stdio:"inherit",env:{...process.env,CHROME_PATH:process.env.CHROME_PATH || "/usr/bin/chromium"}});
  const [code] = await once(child,"exit");
  process.exitCode = code ?? 1;
} finally { await server.close(); }
