import { test, expect } from "bun:test";
import { existsSync, mkdtempDisposableSync, symlinkSync, unlinkSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import framework from "../packages/framework/package.json";

test("framework and server share one renderer and the UI export resolves in the workspace", async () => {
  for (const [subpath, source] of Object.entries(framework.exports)) {
    expect(Bun.resolveSync(framework.name + subpath.slice(1), import.meta.dir)).toBe(resolve("packages/framework", source));
  }
  const { page } = await import("@0xjimmy/preact/framework");
  expect(page).toBe((await import("@0xjimmy/preact/server")).page);
  expect(typeof (await import("@0xjimmy/preact/ui")).Button).toBe("function");
});

test("starter uses public packages and has current framework sources", async () => {
  const manifest = await Bun.file("packages/starter/package.json").json();
  expect(JSON.stringify(manifest)).not.toContain("workspace:");
  const dependencies = { ...manifest.dependencies, ...manifest.devDependencies };
  expect(dependencies).not.toHaveProperty(framework.name);
  for (const [name, version] of Object.entries(dependencies)) {
    expect(name).not.toStartWith("@0xjimmy/");
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
  }
  await Bun.$`bun scripts/sync-starter.ts --check`.quiet();
});

test("standalone create preflights all files and keeps unrelated files", async () => {
  using folder = mkdtempDisposableSync(join(tmpdir(), "standalone-"));
  const app = join(folder.path, "my-app");
  const run = () => Bun.$`bun scripts/create.ts --from packages/starter ${app}`.quiet().nothrow();
  const edited = join(app, "src/app.tsx");
  await Bun.write(edited, "local");
  expect((await run()).exitCode).toBe(1);
  expect(await Bun.file(edited).text()).toBe("local");
  expect(existsSync(join(app, "package.json"))).toBeFalse();
  expect(existsSync(join(app, ".gitignore"))).toBeFalse();
  unlinkSync(edited);
  symlinkSync(folder.path, join(app, "lib"));
  expect((await run()).exitCode).toBe(1);
  expect(existsSync(join(app, "package.json"))).toBeFalse();
  expect(existsSync(join(folder.path, "preact"))).toBeFalse();
  unlinkSync(join(app, "lib"));
  await Bun.write(join(app, "keep"), "local");
  expect((await run()).exitCode).toBe(0);
  expect(await Bun.file(join(app, "keep")).text()).toBe("local");
  expect((await Bun.file(join(app, "package.json")).json()).name).toBe("my-app");
  for (const path of ["src/app.tsx", "lib/preact/server/index.ts", "lib/preact/build/bundle.ts", "scripts/ui.ts", ".gitignore"])
    expect(await Bun.file(join(app, path)).text()).toBe(await Bun.file(join("packages/starter", path)).text());
  for (const path of ["node_modules", "dist", ".cloudflare", "lib/preact/ui.ts"]) expect(existsSync(join(app, path))).toBeFalse();
});

test("create selects only starter files from a GitHub archive", async () => {
  using folder = mkdtempDisposableSync(join(tmpdir(), "download-"));
  const mock = join(folder.path, "mock.ts");
  const app = join(folder.path, "demo");
  await Bun.write(
    mock,
    `
    globalThis.fetch = async url => {
      if (url !== "https://codeload.github.com/example/project/tar.gz/feature/test") throw new Error(url);
      const archive = new Bun.Archive({
        "project-test/packages/starter/package.json": "{}",
        "project-test/packages/starter/.gitignore": "dist",
        "project-test/packages/starter/src/main.ts": "example",
        "project-test/packages/starter/lib/preact/server/index.ts": "server",
        "project-test/packages/docs/data": "ignored",
        "project-test/packages/starter/.env.local": "ignored",
        "project-test/packages/starter/dist/output": "ignored",
        "project-test/packages/starter/node_modules/test": "ignored",
        "project-test/packages/starter/.cloudflare/state": "ignored",
      },{compress:"gzip"});
      return new Response(await archive.bytes());
    };
  `,
  );
  await Bun.$`bun --preload ${mock} scripts/create.ts ${app} --repo example/project --ref feature/test`.quiet();
  expect((await Bun.file(join(app, "package.json")).json()).name).toBe("demo");
  expect(await Bun.file(join(app, "src/main.ts")).text()).toBe("example");
  expect(await Bun.file(join(app, "lib/preact/server/index.ts")).text()).toBe("server");
  expect(await Bun.file(join(app, ".gitignore")).text()).toBe("dist");
  for (const path of ["node_modules", "dist", ".cloudflare", ".env.local", "data", "packages"]) expect(existsSync(join(app, path))).toBeFalse();
});
