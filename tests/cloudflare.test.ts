import { test } from "bun:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

test("Cloudflare packages only the Worker and public files and cleans up failed writes", () => {
  const root = mkdtempSync(join(tmpdir(), "preact-cloudflare-"));
  const output = join(root, ".cloudflare/output/v1");
  const worker = join(output, "workers/default");
  const build = () =>
    spawnSync("node", ["--input-type=module", "-e", 'import { packageCloudflare } from "@0xjimmy/preact/cloudflare"; await packageCloudflare()'], { cwd: root, encoding: "utf8" });
  try {
    symlinkSync(resolve("node_modules"), join(root, "node_modules"), "junction");
    copyFileSync("packages/starter/cloudflare.config.ts", join(root, "cloudflare.config.ts"));
    mkdirSync(join(root, "dist/server"), { recursive: true });
    mkdirSync(join(root, "dist/public"));
    const source = 'export default {fetch(){return new Response("live")}}';
    writeFileSync(join(root, "dist/server/index.js"), source);
    writeFileSync(join(root, "dist/server/index.js.map"), "private");
    writeFileSync(join(root, "dist/public/index.html"), "static");
    const result = build();
    assert.equal(result.status, 0, result.stderr);
    assert.equal(readFileSync(join(worker, "bundle/index.js"), "utf8"), source);
    assert.equal(readFileSync(join(worker, "assets/index.html"), "utf8"), "static");
    assert(!existsSync(join(worker, "bundle/index.js.map")));
    const config = JSON.parse(readFileSync(join(worker, "worker.config.json"), "utf8"));
    assert.equal(config.name, "preact-starter");
    assert.equal(config.manifest.mainModule, "index.js");
    assert(!("entrypoint" in config));
    assert(existsSync(join(output, "config.json")));
    const headers = join(worker, "assets/_headers");
    assert(!existsSync(headers));
    mkdirSync(join(root, "dist/public/assets"));
    writeFileSync(join(root, "dist/public/assets/app-abcd1234.js"), "export{}");
    writeFileSync(join(root, "dist/manifest.json"), JSON.stringify({ staticMaxAge: 30, files: [{ path: "/assets/app-abcd1234.js" }] }));
    assert.equal(build().status, 0);
    assert.equal(readFileSync(headers, "utf8"), "/*\n  Cache-Control: public, max-age=30\n/assets/*\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable\n");
    writeFileSync(join(root, "dist/public/assets/fixed.js"), "export{}");
    assert.equal(build().status, 0);
    assert.equal(readFileSync(headers, "utf8"), "/*\n  Cache-Control: public, max-age=30\n");
    writeFileSync(join(root, "dist/public/_headers"), "/app\n  Cache-Control: no-cache\n");

    const settings = { complianceRegion: "public" };
    const configPath = join(root, "cloudflare.config.ts");
    writeFileSync(configPath, "export default " + JSON.stringify({ ...settings, worker: { name: "demo", compatibilityDate: "2026-12-01", entrypoint: "./dist/server/index.js" } }));
    const configured = build();
    assert.equal(configured.status, 0, configured.stderr);
    assert.equal(readFileSync(headers, "utf8"), "/app\n  Cache-Control: no-cache\n");
    assert.deepEqual(JSON.parse(readFileSync(join(output, "config.json"), "utf8")).settings, settings);

    rmSync(join(root, "dist/public"), { recursive: true });
    assert.match(build().stderr, /ENOENT/);
    assert(!existsSync(output));
    writeFileSync(configPath, 'export default { worker: { name: "demo", compatibilityDate: "2026-12-01", entrypoint: "./private.js" } }');
    assert.match(build().stderr, /Configure one Worker/);
    assert(!existsSync(output));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the docs Worker serves the production custom domain", () => {
  const result = spawnSync(
    "node",
    [
      "--input-type=module",
      "-e",
      `
    import { loadAndParseConfig } from "@cloudflare/config";
    import { resolve } from "node:path";
    const { config } = await loadAndParseConfig(resolve("cloudflare.config.ts"), { isPreview: false, mode: undefined });
    console.log(JSON.stringify(config.worker));
  `,
    ],
    { cwd: "packages/docs", encoding: "utf8" },
  );
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), {
    name: "preact-docs",
    domains: ["preact.0xjimmy.xyz"],
    compatibilityDate: "2026-12-01",
    entrypoint: "./dist/server/index.js",
    cache: { enabled: true },
    assets: { htmlHandling: "drop-trailing-slash", notFoundHandling: "none" },
  });
});
