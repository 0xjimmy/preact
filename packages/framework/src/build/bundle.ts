import { isBuiltin } from "node:module";
import { resolve } from "node:path";

export interface BundleOptions {
  entry: string;
  entries?: Readonly<Record<string, string>>;
  /** Split all entries (default), none, or only the named entries that need shared or lazy chunks. */
  splitting?: boolean | readonly string[];
  publicPaths?: readonly string[];
  minify?: boolean;
  sourcemap?: boolean;
  target?: "fetch" | "bun" | "node";
}

export interface Asset {
  path: string;
  bytes: number;
  gzip: number;
  imports: string[];
}

export type AssetMap<T extends Record<string, string>> = { readonly [Key in keyof T]: string };

function checkInputs(meta: Bun.BuildMetafile, target: "browser" | NonNullable<BundleOptions["target"]>) {
  const browser = target === "browser";
  const runtimes = new Set<string>();
  for (const [path, input] of Object.entries(meta.inputs)) {
    const file = path.replaceAll("\\", "/");
    if (/(^|\/)(react|react-dom|preact\/compat)(\/|$)/.test(file)) throw new Error("This build requires native Preact: " + file);
    if (/(^|\/)preact\/dist\/preact\.[cm]?js$/.test(file)) runtimes.add(file);
    if (/(^|\/)\.env(\.|$)/.test(file)) throw new Error("Keep environment files outside application bundles: " + file);
    if (browser && /(?:\.server\.[cm]?[jt]sx?$|\/server\/|\/preact-render-to-string\/)/.test("/" + file)) throw new Error("Server input in browser bundle: " + file);
    for (const item of input.imports) {
      const name = item.original ?? item.path;
      if (/^@0xjimmy\/preact\/(build|cloudflare|cache\/file)$/.test(name) || /^@cloudflare\/(build-output-utils|config)$/.test(name))
        throw new Error("Build input in application bundle: " + name);
      if ((browser || target === "fetch") && (isBuiltin(name) || /^(?:node:|bun:)/.test(name))) throw new Error("Platform import in portable bundle: " + name);
      if (browser && /^@0xjimmy\/preact\/(?:cache|server)$/.test(name)) throw new Error("Server import in browser bundle: " + name);
      if (!browser && name === "@0xjimmy/preact/client") throw new Error("Browser entry in server bundle: " + file);
    }
  }
  if (runtimes.size > 1) throw new Error("Multiple Preact runtimes: " + [...runtimes].join(", "));
}

const assetPath = (path: string) => "/assets/" + path.replace(/^\.\//, "");

export async function browserBundle(options: BundleOptions, features: string[] = []) {
  const entries = Object.entries(options.entries ?? {});
  const assets: Record<string, string> = Object.create(null);
  const files = new Map<string, Bun.BuildArtifact>();
  const report: Asset[] = [];
  if (options.publicPaths?.some((path) => !/^\/[a-zA-Z0-9_-]+\//.test(path))) throw new Error("Use root-relative public directories");
  const split = options.splitting ?? true;
  if (typeof split !== "boolean") {
    for (const key of split) if (!Object.hasOwn(options.entries ?? {}, key)) throw new Error("Unknown split entry " + key);
  }
  // A standalone page can ship one script without forcing unrelated islands to load their lazy imports.
  for (const splitting of [true, false]) {
    const group = entries.filter(([key]) => (typeof split === "boolean" ? split : split.includes(key)) === splitting);
    if (!group.length) continue;
    const result = await Bun.build({
      target: "browser",
      features,
      external: [...(options.publicPaths ?? [])],
      format: "esm",
      splitting,
      env: "disable",
      metafile: true,
      minify: options.minify ?? true,
      sourcemap: options.sourcemap ? "external" : "none",
      naming: "[name]-[hash].[ext]",
      entrypoints: [...new Set(group.map(([, path]) => resolve(path)))],
    });
    const meta = result.metafile!;
    checkInputs(meta, "browser");
    for (const file of result.outputs) {
      const path = assetPath(file.path);
      if (files.has(path)) throw new Error("Duplicate browser asset " + path);
      files.set(path, file);
      if (file.kind === "sourcemap") continue;
      const output = meta.outputs[file.path]!;
      const imports = output.imports.map((item) => assetPath(item.path));
      if (output.cssBundle) imports.push(assetPath(output.cssBundle));
      report.push({ path, imports, bytes: file.size, gzip: Bun.gzipSync(new Uint8Array(await file.arrayBuffer())).length });
      if (!output.entryPoint) continue;
      for (const [key, source] of group) {
        if (resolve(source) !== resolve(output.entryPoint) || source.endsWith(".css") !== path.endsWith(".css")) continue;
        if (!/^[A-Za-z][\w-]*$/.test(key)) throw new Error("Invalid asset name " + key);
        assets[key] = path;
        if (output.cssBundle) assets[key + ".css"] = assetPath(output.cssBundle);
      }
    }
    for (const [key, source] of group) if (!assets[key]) throw new Error("Missing entry " + source);
  }
  return { assets, files, report };
}

export async function serverBundle(options: BundleOptions, assets: Record<string, string>, features: string[]) {
  const entry = "./preact-fetch-entry.ts";
  const source = `import app from ${JSON.stringify(resolve(options.entry))};
export default typeof app === "function" ? app(${JSON.stringify(assets)}) : app;`;
  const target = options.target ?? "fetch";
  const result = await Bun.build({
    entrypoints: [entry],
    features,
    files: { [entry]: source },
    naming: "index.[ext]",
    metafile: true,
    env: "disable",
    target: target === "fetch" ? "browser" : target,
    format: "esm",
    minify: options.minify ?? true,
    sourcemap: options.sourcemap ? "external" : "none",
  });
  checkInputs(result.metafile!, target);
  const script = result.outputs.find((file) => file.kind === "entry-point");
  if (!script || result.outputs.some((file) => file !== script && file.kind !== "sourcemap")) throw new Error("The handler must build as one Fetch module");
  return { script, map: script.sourcemap };
}
