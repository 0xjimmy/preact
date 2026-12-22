import { test, expect } from "bun:test";
import { existsSync, mkdtempDisposableSync, symlinkSync, unlinkSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import framework from "../packages/framework/package.json";

test("framework and server share one renderer and the UI export resolves in the workspace", async () => {
  const { page } = await import("@0xjimmy/preact/framework");
  expect(page).toBe((await import("@0xjimmy/preact/server")).page);
  expect(typeof (await import("@0xjimmy/preact/ui")).Button).toBe("function");
});

const built = !!process.env["CHECK_BUILD"];
test.if(built)("the staged package contains portable subpaths and a standalone starter", async () => {
  const root = resolve("dist/package");
  const manifest = await Bun.file(join(root, "package.json")).json();
  expect(manifest.repository).toBe("github:0xjimmy/preact");
  expect(manifest.exports["./framework"]).toBe(manifest.exports["./server"]);
  expect(manifest.bin.preact).toBe("./cli.js");
  expect(JSON.stringify(manifest)).not.toContain("workspace:");
  expect(manifest.peerDependenciesMeta).toEqual(framework.peerDependenciesMeta);
  for (const key of [...Object.keys(framework.exports), "./styles/*"]) {
    const target = manifest.exports[key].replace("*", "globals.css");
    expect(existsSync(join(root, target)), key).toBe(true);
  }
  expect(existsSync(join(root, "src/ui.ts"))).toBe(false);
  const template = await Bun.file(join(root, "starter.json")).json();
  expect(JSON.parse(template["package.json"]).dependencies[framework.name]).toBe(framework.version);
  expect(template["src/app.tsx"]).toBe(await Bun.file("packages/starter/src/app.tsx").text());
  expect(Object.keys(template).some((path) => path.includes("node_modules") || path.includes("dist/") || path.includes(".env"))).toBe(false);
});

test("create keeps unrelated files and rejects collisions and linked directories before writing", async () => {
  using folder = mkdtempDisposableSync(join(tmpdir(), "starter-"));
  const temp = folder.path;
  const cli = built ? resolve("dist/package/cli.js") : join(temp, "cli.ts");
  if (!built) {
    await Bun.write(cli, Bun.file("scripts/cli.ts"));
    await Bun.write(join(temp, "r/accordion.json"), JSON.stringify({ "components/ui/accordion.tsx": "example" }));
    await Bun.write(join(temp, "starter.json"), JSON.stringify({ "package.json": '{"dependencies":{}}', "src/app.tsx": "example" }));
  }
  const run = (...args: string[]) => Bun.$`bun ${cli} ${args}`.cwd(temp).quiet().nothrow();
  await Bun.write(join(temp, "keep"), "local");
  expect((await run("create")).exitCode).toBe(0);
  expect(await Bun.file(join(temp, "keep")).text()).toBe("local");
  await Bun.write(join(temp, "test.tgz"), "local package");
  expect((await run("create", "--archive", "test.tgz", "app")).exitCode).toBe(0);
  expect((await Bun.file(join(temp, "app/package.json")).json()).dependencies[framework.name]).toBe("file:./preact.tgz");
  expect(await Bun.file(join(temp, "app/preact.tgz")).text()).toBe("local package");
  await Bun.write(join(temp, "old/preact.tgz"), "existing package");
  expect((await run("create", "--archive", "test.tgz", "old")).exitCode).toBe(1);
  expect(await Bun.file(join(temp, "old/preact.tgz")).text()).toBe("existing package");
  expect(existsSync(join(temp, "old/package.json"))).toBeFalse();
  expect((await run("create", "--archive")).exitCode).toBe(1);
  const edited = join(temp, "other/src/app.tsx");
  await Bun.write(edited, "user");
  expect((await run("create", "other")).exitCode).toBe(1);
  expect(await Bun.file(edited).text()).toBe("user");
  expect(existsSync(join(temp, "other/package.json"))).toBe(false);
  mkdirSync(join(temp, "linked"));
  symlinkSync(join(temp, "linked"), join(temp, "alias"));
  expect((await run("create", "alias")).exitCode).toBe(1);
  expect(existsSync(join(temp, "linked/package.json"))).toBe(false);
  mkdirSync(join(temp, "src/components"), { recursive: true });
  symlinkSync(join(temp, "linked"), join(temp, "src/components/ui"));
  expect((await run("add", "accordion")).exitCode).toBe(1);
  expect(existsSync(join(temp, "linked/accordion.tsx"))).toBe(false);
  unlinkSync(join(temp, "src/components/ui"));
  expect((await run("add", "accordion", "unknown-name")).exitCode).toBe(1);
  if (built) {
    const component = join(temp, "src/components/ui/accordion.tsx");
    expect(existsSync(component)).toBe(false);
    expect((await run("add", "accordion")).exitCode).toBe(0);
    expect(await Bun.file(component).text()).toBe(await Bun.file("packages/ui/src/components/ui/accordion.tsx").text());
    await Bun.write(component, "edited");
    expect((await run("add", "accordion")).exitCode).toBe(0);
    expect(await Bun.file(component).text()).toBe("edited");
  }
});
