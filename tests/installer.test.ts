import { test, expect } from "bun:test";
import { existsSync, mkdtempDisposableSync, readdirSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { generateRegistry, sources } from "../scripts/registry";
import registry from "../packages/ui/registry.json";

test("docs resolve the workspace UI and all generated copies match source", async () => {
  const ui = Bun.resolveSync("@0xjimmy/preact-ui-components", resolve("packages/docs/src"));
  expect(realpathSync(ui)).toBe(resolve("packages/ui/src/index.ts"));
  const dirs = ["packages/docs/public/r", "packages/docs/dist/public/r", "dist/cli/r", "dist/package/r"].filter((dir) => process.env["CHECK_BUILD"] || existsSync(dir));
  const names = registry.map((item) => item.name + ".json").sort();
  for (const dir of dirs) expect(readdirSync(dir).sort()).toEqual(names);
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
