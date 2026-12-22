import { beforeEach, afterEach, expect, test } from "bun:test";
import { mkdir, mkdtemp, readdir, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import assert from "node:assert/strict";
import { build, dev, preview } from "@0xjimmy/preact/build";

let dir: string;
beforeEach(async () => {
  await mkdir("tmp", { recursive: true });
  dir = await mkdtemp(resolve("tmp/app-"));
});
afterEach(() => rm(dir, { recursive: true, force: true }));

async function fixture() {
  const entry = join(dir, "app.tsx");
  const client = join(dir, "client.ts");
  const publicDir = join(dir, "public");
  const outDir = join(dir, "dist");
  await Bun.write(
    entry,
    `
    import { Hono } from "hono";
    import { html, page } from "@0xjimmy/preact/server";
    export default ({client, "client.css":style}) => new Hono()
      .get("/",page({prerender:true,script:client,styles:[style]},()=><p>Built</p>))
      .get("/about",page({prerender:true},()=>"About"))
      .get("/item/:id", c=>html(c,<p>{c.req.param("id")}</p>,{script:client}))
      .post("/",c=>c.text("Saved"));
  `,
  );
  await Bun.write(client, 'import "./style.css"; document.body.onclick = () => import("./lazy");');
  await Bun.write(join(dir, "style.css"), "body {color: green}");
  await Bun.write(join(dir, "lazy.ts"), "console.log('deferred')");
  await Bun.write(join(publicDir, "robots.txt"), "Allow: /");
  return { entry, entries: { client }, publicDir, outDir };
}

test("Bun uses the same hashed assets at build time and request time", async () => {
  const options = await fixture();
  const result = await build({ ...options, sourcemap: true, validateLinks: true });
  const { assets, files, pages } = result;
  expect(pages.map((row) => row.path)).toEqual(["/", "/about"]);
  expect(assets["client"]).toMatch(/^\/assets\/client-\w+\.js$/);
  expect(assets["client.css"]).toMatch(/\.css$/);
  expect(files.filter((file) => file.path.endsWith(".js"))).toHaveLength(2);
  expect(files.every((file) => file.bytes > 0 && file.gzip > 0)).toBeTrue();
  expect(result.runtime).toEqual(["GET /item/:id", "POST /"]);
  const server = await preview({ outDir: options.outDir, port: 0 });
  try {
    const request = (path: string, method = "GET") => fetch(new URL(path, server.url), { method });
    expect(await (await request("/")).text()).toContain(assets["client"]!);
    expect(await (await request("/about/")).text()).not.toContain("<script");
    expect(await (await request("/item/live")).text()).toContain(assets["client"]!);
    expect(await (await request("/", "POST")).text()).toBe("Saved");
    expect(await (await request("/robots.txt")).text()).toBe("Allow: /");
    expect((await request(assets["client"]!)).headers.get("Cache-Control")).toContain("immutable");
    expect(await (await request(assets["client"]!, "HEAD")).text()).toBe("");
    for (const path of ["/maps/server/index.js.map", "/server/index.js", "/manifest.json", "/assets/%2e%2e%2fserver%2findex.js", "/bench"])
      expect((await request(path)).status).toBe(404);
  } finally {
    await server.stop(true);
  }
  const original = await Bun.file(join(options.outDir, "manifest.json")).text();
  await assert.rejects(build({ ...options, paths: ["/bad"] }), /failed for \/bad/);
  expect(await Bun.file(join(options.outDir, "manifest.json")).text()).toBe(original);
  expect((await readdir(dir)).some((p) => p.includes(".build-"))).toBeFalse();
  await build({ ...options, output: "static" });
  expect(await Bun.file(join(options.outDir, "server/index.js")).exists()).toBeFalse();
  const host = await preview({ outDir: options.outDir, port: 0 });
  try {
    expect((await fetch(host.url)).status).toBe(200);
    expect((await fetch(new URL("/item/123", host.url))).status).toBe(404);
  } finally {
    await host.stop(true);
  }
});

test("static output selects the same branches in HTML and browser code without changing a later hybrid build", async () => {
  const options = await fixture();
  await Bun.write(join(dir, "mode.ts"), 'import { feature } from "bun:bundle"; export const mode = feature("PREACT_STATIC") ? "files-only" : "server-enabled";');
  await Bun.write(options.entries.client, 'import {mode} from "./mode"; document.title = mode;');
  await Bun.write(
    options.entry,
    `
    import { Hono } from "hono";
    import { page } from "@0xjimmy/preact/server";
    import { mode } from "./mode";
    export default new Hono().get("/",page({prerender:true},()=>mode));
  `,
  );
  for (const output of ["static", "hybrid"] as const) {
    const { assets } = await build({ ...options, output });
    const html = await Bun.file(join(options.outDir, "public/index.html")).text();
    const code = await Bun.file(join(options.outDir, "public", assets["client"]!)).text();
    const mode = output === "static" ? "files-only" : "server-enabled";
    expect(html).toContain(mode);
    expect(code).toContain(mode);
    expect(code).not.toContain("bun:bundle");
  }
});

test("dev serves the original Hono app and only enhances pages that use modules", async () => {
  const options = await fixture();
  const host = await dev({ ...options, port: 0, watch: [] });
  try {
    const get = async (path: string) => (await fetch(new URL(path, host.server.url))).text();
    const html = await get("/");
    expect(html).toContain("/_dev/reload.js");
    expect(await get("/about")).not.toContain("<script");
    expect(await get("/item/direct")).toContain("<p>direct</p>");
    const asset = html.match(/src="(\/assets\/[^"]+)"/)?.[1];
    assert.ok(asset);
    expect(await get(asset)).toContain("onclick");
  } finally {
    await host.close();
  }
});

test("refuse unsafe output, private files, compatibility imports and server code in browser entries", async () => {
  const options = await fixture();
  await assert.rejects(build({ ...options, outDir: dir }), /separate/);
  await Bun.write(join(options.outDir, "keep"), "unrelated");
  await assert.rejects(build(options), /unrelated/);
  await Bun.write(join(options.outDir, "manifest.json"), '{"assets":{}}');
  await assert.rejects(build(options), /unrelated/);
  expect(await Bun.file(join(options.outDir, "keep")).text()).toBe("unrelated");
  await rm(options.outDir, { recursive: true });
  await Bun.write(join(options.publicDir, ".env"), "hidden");
  await assert.rejects(build(options), /Private input/);
  await rm(join(options.publicDir, ".env"));
  await Bun.write(join(dir, "private.server.ts"), 'export const token="hidden"');
  await Bun.write(options.entries.client, 'import { token } from "./private.server";console.log(token)');
  await assert.rejects(build(options), /Server input/);
  await Bun.write(options.entries.client, 'import { join } from "node:path"; console.log(join("a", "b"))');
  await assert.rejects(build(options), /Platform import|resolve/);
  await Bun.write(options.entries.client, 'import {render} from "preact/compat";console.log(render)');
  await assert.rejects(build(options), /native Preact|resolve/);
});

test("the same process rebuilds a changed dependency for both static pages and live responses", async () => {
  const options = await fixture();
  const partial = join(dir, "message.ts");
  await Bun.write(
    options.entry,
    `
    import { Hono } from "hono";
    import { page } from "@0xjimmy/preact/server";
    import { message } from "./message";
    const group = new Hono().get("/",page({prerender:true},()=>message)).get("/live",page(()=>message));
    export default new Hono().route("/article",group);
  `,
  );
  for (const text of ["First", "Second version"]) {
    await Bun.write(partial, "export const message = " + JSON.stringify(text));
    const { pages } = await build({ ...options, reuse: { key: "same-data", directory: join(dir, "cache") } });
    expect(pages[0]?.reused).toBeFalse();
    const host = await preview({ outDir: options.outDir, port: 0 });
    try {
      for (const path of ["/article", "/article/live"]) expect(await (await fetch(new URL(path, host.url))).text()).toContain(text);
    } finally {
      await host.stop(true);
    }
  }
});

test("a server that imports a host module needs an explicit runtime target", async () => {
  const options = await fixture();
  await Bun.write(
    options.entry,
    `
    import { Hono } from "hono";
    import { basename } from "node:path";
    export default new Hono().get("/",c=>c.text(basename(c.req.path)));
  `,
  );
  await assert.rejects(build(options), /Platform import|resolve/);
  for (const target of ["bun", "node"] as const) {
    const result = await build({ ...options, target });
    expect(result.runtime).toEqual(["GET /"]);
  }
});
