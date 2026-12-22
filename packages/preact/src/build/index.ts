import { existsSync } from "node:fs";
import { cp, lstat, mkdir, mkdtemp, readdir, rename, rm } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { application } from "./application";
import { browserBundle, serverBundle, type BundleOptions } from "./bundle";
import { prerender, type PrerenderOptions } from "./prerender";
import { getPrerender } from "../server/plan";

export { prerender, type PrerenderOptions, type PrerenderResult } from "./prerender";
export type { Asset, AssetMap, BundleOptions } from "./bundle";

export interface BuildOptions extends BundleOptions, Omit<PrerenderOptions, "outDir"> {
  outDir?: string;
  publicDir?: string | false;
  output?: "hybrid" | "static";
}

function contains(base: string, path: string) {
  return (resolve(path) + sep).startsWith(resolve(base) + sep);
}

async function prepare(options: BuildOptions) {
  const out = resolve(options.outDir ?? "dist");
  const source = options.publicDir === false ? undefined : resolve(options.publicDir ?? "public");
  if (
    contains(out, process.cwd()) ||
    contains(out, options.entry) ||
    Object.values(options.entries ?? {}).some((file) => contains(out, file)) ||
    (source && (contains(source, out) || contains(out, source))) ||
    (options.reuse && contains(out, options.reuse.directory))
  )
    throw new Error("Keep build output separate from source files");
  if (existsSync(out)) {
    if (!(await lstat(out)).isDirectory() || ((await readdir(out)).length && !existsSync(join(out, "manifest.json"))))
      throw new Error("Refusing to replace an unrelated output directory: " + out);
  }
  await mkdir(dirname(out), { recursive: true });
  const stage = await mkdtemp(out + ".build-");
  return { out, source, stage, root: join(stage, "public") };
}

export async function build(options: BuildOptions) {
  const { out, source, stage, root } = await prepare(options);
  try {
    await mkdir(root);
    if (source && existsSync(source)) {
      await cp(source, root, {
        recursive: true,
        dereference: true,
        filter(path) {
          if (path === source) return true;
          if (/[/\\](?:\.env(?:\..*)?|\.git|node_modules)$|\.map$/.test(path)) throw new Error("Private input in public directory: " + path);
          return true;
        },
      });
    }
    const { assets, files, report } = await browserBundle(options);
    for (const [path, file] of files) {
      const target = file.kind === "sourcemap" ? join(stage, "maps", path) : join(root, path);
      if (existsSync(target)) throw new Error("Asset collision " + path);
      await Bun.write(target, file);
    }
    const { script, map } = await serverBundle(options, assets);
    const hash = new Bun.CryptoHasher("sha256").update(new Uint8Array(await script.arrayBuffer()));
    if (options.output !== "static") {
      await Bun.write(join(stage, "server/index.js"), script);
      if (map) await Bun.write(join(stage, "maps/server/index.js.map"), map);
    }
    const app = await application(options.entry, assets);
    const runtime = new Set<string>();
    const declared = new Set<string>();
    for (const { method, path, handler } of app.routes) {
      const plan = getPrerender(handler);
      if (method === "GET" && plan) {
        if (plan === true || !plan.fallback || plan.fallback === "404") declared.add(path);
        else runtime.add("GET " + path);
      } else if (method !== "ALL") runtime.add(method + " " + path);
    }
    for (const path of declared) runtime.delete("GET " + path);
    const pages = await prerender(app, { ...options, outDir: root, ...(options.reuse ? { reuse: { ...options.reuse, key: hash.update(options.reuse.key).digest("hex") } } : {}) });
    const manifest = {
      assets,
      files: report,
      pages,
      runtime: [...runtime],
      server: options.output === "static" ? null : { path: "server/index.js", bytes: script.size, gzip: Bun.gzipSync(new Uint8Array(await script.arrayBuffer())).length },
    };
    await Bun.write(join(stage, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
    const backup = stage + ".old";
    const replace = existsSync(out);
    if (replace) await rename(out, backup);
    try {
      await rename(stage, out);
    } catch (error) {
      if (replace) await rename(backup, out);
      throw error;
    }
    if (replace) await rm(backup, { recursive: true, force: true });
    if (!manifest.server && runtime.size) console.warn("Static output omits live routes: " + [...runtime].join(", "));
    return manifest;
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}

export { dev, preview, type DevOptions, type PreviewOptions } from "./serve";
