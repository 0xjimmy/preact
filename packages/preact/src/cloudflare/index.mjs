import { copyFile, mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { cleanBuildOutputDir, getWorkerBundleDir, writeAssets, writeRootConfig, writeWorkerConfig } from "@cloudflare/build-output-utils";
import { loadAndParseConfig } from "@cloudflare/config";

export async function packageCloudflare(root = process.cwd()) {
  const buildContext = { isPreview: false, mode: undefined };
  const { config } = await loadAndParseConfig(resolve(root, "cloudflare.config.ts"), buildContext);
  const { worker, containers, ...settings } = config;
  const entry = resolve(root, "dist/server/index.js");
  if (containers?.length || !worker?.entrypoint || resolve(root, worker.entrypoint) !== entry) {
    throw new Error("Configure one Worker with entrypoint ./dist/server/index.js");
  }
  await cleanBuildOutputDir(root);
  try {
    const bundle = getWorkerBundleDir(root);
    await mkdir(bundle, { recursive: true });
    await copyFile(entry, join(bundle, "index.js"));
    await writeAssets({ root, sourceDirectory: join(root, "dist/public") });
    await writeWorkerConfig({ root, config: worker, manifest: { type: "complete", mainModule: "index.js", modules: { "index.js": { type: "esm" } } } });
    await writeRootConfig({ root, settings, buildContext });
  } catch (error) {
    await cleanBuildOutputDir(root);
    throw error;
  }
}
