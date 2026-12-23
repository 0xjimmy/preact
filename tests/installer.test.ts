import { test, expect } from "bun:test";
import { existsSync, mkdtempDisposableSync, readdirSync, realpathSync, mkdirSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { dependencies, generateRegistry, sources } from "../scripts/registry";
import registry from "../packages/ui/registry.json";

test("docs resolve the workspace UI and all generated copies match source", async () => {
  const ui = Bun.resolveSync("@0xjimmy/preact-ui-components", resolve("packages/docs/src"));
  expect(realpathSync(ui)).toBe(resolve("packages/ui/src/index.ts"));
  const dirs = ["packages/docs/public/r", "packages/docs/dist/public/r", "dist/cli/r", "dist/package/r"].filter((dir) => process.env["CHECK_BUILD"] || existsSync(dir));
  const names = registry
    .map((item) => item.name + ".json")
    .concat("index.json")
    .sort();
  for (const dir of dirs) {
    expect(readdirSync(dir).sort()).toEqual(names);
    expect(await Bun.file(join(dir, "index.json")).json()).toEqual(
      Object.fromEntries(registry.map(({ name, file }) => [name, { file, dependencies: dependencies(sources(file)) }])),
    );
  }
  for (const { name, file } of registry) {
    const expected = JSON.stringify(sources(file));
    for (const dir of dirs) {
      const path = join(dir, name + ".json");
      expect(await Bun.file(path).text(), path + " is stale. Run bun run check.").toBe(expected);
    }
  }
});

test("add copies dependencies, preserves edits and rejects unknown items before writing", async () => {
  using app = mkdtempDisposableSync(join(tmpdir(), "preact-ui-"));
  let cli = resolve("dist/cli/add.js");
  if (!process.env["CHECK_BUILD"] && !existsSync(cli)) {
    cli = join(app.path, "add.ts");
    await Bun.write(cli, Bun.file("scripts/add.ts"));
    generateRegistry(join(app.path, "r"));
  }
  const add = (...names: string[]) => Bun.$`bun ${cli} add ${names}`.cwd(app.path).quiet();
  expect((await add("accordion", "unknown-component").nothrow()).exitCode).toBe(1);
  expect(existsSync(join(app.path, "src"))).toBe(false);
  await add("styles", "accordion");
  const input = Bun.file(join(app.path, "src/components/ui/accordion.tsx"));
  expect(await input.text()).toBe(await Bun.file("packages/ui/src/components/ui/accordion.tsx").text());
  expect(await Bun.file(join(app.path, "src/lib/utils.ts")).exists()).toBe(true);
  expect(await Bun.file(join(app.path, "src/styles/shimmer.css")).exists()).toBe(true);
  await Bun.write(input, "local edit");
  await add("accordion");
  expect(await input.text()).toBe("local edit");
});

const script = resolve("scripts/ui.ts");
function run(app: string, ...args: string[]) {
  return Bun.$`bun ${script} ${args} --registry r`.cwd(app).quiet();
}

test("registry normalizes imports, retains file maps and removes stale entries", async () => {
  using app = mkdtempDisposableSync(join(tmpdir(), "registry-"));
  await Bun.write(join(app.path, "old.json"), "{}");
  await Bun.write(join(app.path, "keep.txt"), "");
  generateRegistry(app.path);
  expect(existsSync(join(app.path, "old.json"))).toBe(false);
  expect(existsSync(join(app.path, "keep.txt"))).toBe(true);
  const index = await Bun.file(join(app.path, "index.json")).json();
  expect(index.accordion).toEqual({ file: "components/ui/accordion.tsx", dependencies: ["lucide-preact", "preact"] });
  expect(index.button).toEqual({ file: "components/ui/button.tsx", dependencies: ["preact"] });
  expect(index.styles).toEqual({ file: "styles/globals.css", dependencies: [] });
  expect(dependencies({ "a.ts": 'import "preact/hooks"; import "@preact/signals/core"; import "node:fs"; import "bun"; import "./b"', "b.ts": 'export * from "preact"' })).toEqual([
    "@preact/signals",
    "preact",
  ]);
});

test("standalone helper lists, previews, copies and preserves edits", async () => {
  using app = mkdtempDisposableSync(join(tmpdir(), "copy-"));
  generateRegistry(join(app.path, "r"));
  const ui = (...args: string[]) => run(app.path, ...args);
  expect((await ui("list")).text().trim().split("\n")).toEqual(registry.map(({ name }) => name).sort());
  for (const name of ["missing-component", "../button", "Button", "index"]) {
    expect((await ui("add", "accordion", name).nothrow()).exitCode).toBe(1);
    expect(existsSync(join(app.path, "src"))).toBe(false);
  }
  expect((await ui("add", "accordion", "--dry-run", "--install")).text()).toContain("bun add lucide-preact preact");
  expect(existsSync(join(app.path, "src"))).toBe(false);
  expect(existsSync(join(app.path, "package.json"))).toBe(false);
  await Bun.write(join(app.path, "package.json"), JSON.stringify({ peerDependencies: { preact: "*" } }));
  const output = (await ui("add", "styles", "accordion")).text();
  expect(output.trim().split("\n").at(-1)).toBe("bun add lucide-preact");
  expect(existsSync(join(app.path, "src/styles/shimmer.css"))).toBe(true);
  expect(existsSync(join(app.path, "src/lib/utils.ts"))).toBe(true);
  const file = "components/ui/accordion.tsx";
  const target = Bun.file(join(app.path, "src", file));
  const source = await Bun.file(join("packages/ui/src", file)).text();
  expect(await target.text()).toBe(source);
  await Bun.write(target, "edit");
  await Bun.write(join(app.path, "package.json"), JSON.stringify({ dependencies: { preact: "*" }, devDependencies: { "lucide-preact": "*" } }));
  const kept = (await ui("add", "accordion")).text();
  expect(kept).toContain("Kept src/" + file);
  expect(kept).not.toContain("bun add");
  expect(await target.text()).toBe("edit");
  await ui("add", "accordion", "--force");
  expect(await target.text()).toBe(source);
  await ui("add", "button", "--dir", "client/src");
  expect(existsSync(join(app.path, "client/src/components/ui/button.tsx"))).toBe(true);
});

test("preflight rejects unsafe files and directories even with force and no index", async () => {
  using app = mkdtempDisposableSync(join(tmpdir(), "unsafe-"));
  const write = (name: string, path: string) => Bun.write(join(app.path, "r", name + ".json"), JSON.stringify({ [path]: "text" }));
  await write("good", "first.ts");
  mkdirSync(join(app.path, "src"));
  symlinkSync(app.path, join(app.path, "src/link"));
  symlinkSync(join(app.path, "missing"), join(app.path, "src/dangling"));
  symlinkSync(app.path, join(app.path, "alias"));
  for (const path of ["../escape", "a/../escape", "/absolute", "C:/absolute", "a\\b", "link/file", "dangling", "first.ts/file"]) {
    await write("bad", path);
    expect((await run(app.path, "add", "good", "bad", "--force").nothrow()).exitCode).toBe(1);
    expect(existsSync(join(app.path, "src/first.ts"))).toBe(false);
  }
  for (const dir of ["../escape", "/absolute", "a\\b", "alias/nested"]) {
    expect((await run(app.path, "add", "good", "--dir", dir).nothrow()).exitCode).toBe(1);
  }
  await run(app.path, "add", "good");
  expect(await Bun.file(join(app.path, "src/first.ts")).text()).toBe("text");
});

test("piped helper reads an HTTP registry from the environment and honors a CLI override", async () => {
  using app = mkdtempDisposableSync(join(tmpdir(), "piped-"));
  using server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      switch (new URL(request.url).pathname) {
        case "/r/index.json":
          return Response.json({ demo: { file: "demo.ts", dependencies: ["@preact/signals"] } });
        case "/r/demo.json":
          return Response.json({ "demo.ts": "export {}" });
        default:
          return new Response(null, { status: 404 });
      }
    },
  });
  const env = { ...process.env, PREACT_REGISTRY_URL: server.url + "r/" };
  const result = await Bun.$`bun - add demo < ${script}`.cwd(app.path).env(env).quiet();
  expect(result.text()).toContain("bun add @preact/signals");
  expect(await Bun.file(join(app.path, "src/demo.ts")).text()).toBe("export {}");
  await Bun.write(join(app.path, "r/index.json"), JSON.stringify({ local: { file: "demo.ts", dependencies: [] } }));
  expect((await Bun.$`bun ${script} list --registry r`.cwd(app.path).env(env).quiet()).text().trim()).toBe("local");
});
