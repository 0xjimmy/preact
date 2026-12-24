import { beforeEach, afterEach, expect, test } from "bun:test";
import { mkdir, mkdtemp, readdir, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import assert from "node:assert/strict";
import { build, dev, preview, staticAssetUrl } from "@0xjimmy/preact/build";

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
    expect((await request("/")).headers.get("Cache-Control")).toBe("no-cache");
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

test("browser entries can bundle alone while selected islands keep their lazy imports", async () => {
  const options = await fixture();
  const single = await build({ ...options, splitting: false });
  expect(single.files.filter((file) => file.path.endsWith(".js"))).toHaveLength(1);
  expect(single.assets["client.css"]).toMatch(/\.css$/);
  const guide = join(dir, "guide.ts");
  await Bun.write(guide, 'document.body.onkeydown = () => import("./guide-view");');
  await Bun.write(join(dir, "guide-view.ts"), 'console.log("keyboard")');
  const entries = { ...options.entries, guide };
  const mixed = await build({ ...options, entries, splitting: ["client"] });
  const scripts = mixed.files.filter((file) => file.path.endsWith(".js"));
  expect(scripts).toHaveLength(3);
  expect(scripts.find((file) => file.path === mixed.assets["guide"])!.imports).toEqual([]);
  expect(scripts.find((file) => file.path === mixed.assets["client"])!.imports.some((path) => path.endsWith(".js"))).toBeTrue();
  await assert.rejects(build({ ...options, splitting: ["missing"] }), /Unknown split entry missing/);
});

test("independent entries tree-shake unused exports and keep shared lazy imports off the initial path", async () => {
  const options = await fixture();
  const guide = join(dir, "guide.ts");
  await Bun.write(join(dir, "shared.ts"), 'export const label = "keep-this-label"; export const unused = "remove-this-label";');
  await Bun.write(guide, 'import { label } from "./shared"; document.title = label; document.body.onkeydown = () => import("./lazy");');
  const entries = { ...options.entries, guide };
  const { assets, files } = await build({ ...options, entries, splitting: [["client"], ["guide"]] });
  const read = (file: string) => Bun.file(join(options.outDir, "public", file)).text();
  const script = await read(assets["guide"]!);
  expect(script).toContain("keep-this-label");
  expect(script).not.toContain("remove-this-label");
  expect(script).not.toContain("deferred");
  expect(script).toContain("import(");
  const lazy = files.find((file) => file.path === assets["guide"])!.imports;
  expect(lazy).toHaveLength(1);
  expect(await read(lazy[0]!)).toContain("deferred");
  expect(files.filter((file) => file.path === lazy[0])).toHaveLength(1);
  await assert.rejects(build({ ...options, entries, splitting: [["client"], ["client"]] }), /listed twice/);
  await assert.rejects(build({ ...options, entries, splitting: [["missing"]] }), /Unknown split entry/);
});

test("preview negotiates compressed public files without exposing the private copies or buffering live responses", async () => {
  const options = await fixture();
  const text = "Hello Preact! ".repeat(300);
  await Bun.write(join(options.publicDir, "notes.txt"), text);
  await Bun.write(join(options.publicDir, "docs/index.html"), text);
  await build(options);
  expect(await Bun.file(join(options.outDir, "public/notes.txt.gz")).exists()).toBeFalse();
  const host = await preview({ outDir: options.outDir, port: 0 });
  try {
    const get = (path: string, encoding: string, method = "GET") => fetch(new URL(path, host.url), { method, headers: { "Accept-Encoding": encoding }, decompress: false });
    for (const path of ["/notes.txt", "/docs", "/docs/"]) {
      const plain = await get(path, "gzip;q=0, *;q=1");
      expect(plain.headers.get("content-encoding")).toBeNull();
      expect(plain.headers.get("vary")).toBe("Accept-Encoding");
      expect(await plain.text()).toBe(text);
      const compressed = await get(path, "br, GZip;q=0.7");
      const bytes = await compressed.bytes();
      expect(bytes.length).toBeLessThan(text.length);
      expect(compressed.headers.get("content-type")).toBe(plain.headers.get("content-type"));
      expect(compressed.headers.get("content-encoding")).toBe("gzip");
      expect(Number(compressed.headers.get("content-length"))).toBe(bytes.length);
      expect(new TextDecoder().decode(Bun.gunzipSync(bytes))).toBe(text);
      const head = await get(path, "gzip", "HEAD");
      expect(head.headers.get("content-length")).toBe(String(bytes.length));
      expect(head.headers.get("content-encoding")).toBe("gzip");
      expect(await head.text()).toBe("");
    }
    expect((await get("/notes.txt", "identity")).headers.has("content-encoding")).toBeFalse();
    expect((await get("/notes.txt", "br, *;q=0")).headers.has("content-encoding")).toBeFalse();
    expect((await get("/robots.txt", "gzip")).headers.has("content-encoding")).toBeFalse();
    expect((await get("/item/live", "gzip")).headers.has("content-encoding")).toBeFalse();
    expect((await get("/gzip/notes.txt.gz", "gzip")).status).toBe(404);
  } finally {
    await host.stop(true);
  }
});

test("versioned files keep the same URL until the bytes change", async () => {
  const options = await fixture();
  const original = new Uint8Array([1, 2, 3]);
  const name = "sample.woff2";
  const url = staticAssetUrl(name, original);
  expect(staticAssetUrl(name, original.slice())).toBe(url);
  expect(staticAssetUrl(name, new Uint8Array([1, 2, 4]))).not.toBe(url);
  expect(() => staticAssetUrl("../sample.woff2", original)).toThrow();
  const result = await build({ ...options, staticMaxAge: 30, staticAssets: { [name]: original } });
  expect(result.assets[name]).toBe(url);
  expect(result.files.some((asset) => asset.path === url)).toBeTrue();
  const server = await preview({ outDir: options.outDir, port: 0 });
  try {
    const response = await fetch(new URL(url, server.url));
    expect(response.headers.get("Cache-Control")).toBe("public, max-age=31536000, immutable");
    expect(await response.bytes()).toEqual(original);
  } finally {
    await server.stop(true);
  }
});

test("staticMaxAge lets a browser reuse public documents and leaves live response headers alone", async () => {
  const options = await fixture();
  await assert.rejects(build({ ...options, staticMaxAge: -1 }), /Invalid staticMaxAge/);
  const result = await build({ ...options, staticMaxAge: 30 });
  const server = await preview({ outDir: options.outDir, port: 0 });
  try {
    const cache = async (path: string) => (await fetch(new URL(path, server.url))).headers.get("Cache-Control");
    expect(await cache("/")).toBe("public, max-age=30");
    expect(await cache("/about")).toBe("public, max-age=30");
    expect(await cache(result.assets["client"]!)).toContain("immutable");
    expect(await cache("/item/live")).toBe("private, no-store");
  } finally {
    await server.stop(true);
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
    expect(await get("/_dev/reload.js")).not.toContain("setInterval");
    const frame = await fetch(host.server.url, { headers: { "Sec-Fetch-Dest": "iframe" } });
    expect(await frame.text()).not.toContain("/_dev/reload.js");
    expect(await get("/about")).not.toContain("<script");
    expect(await get("/item/direct")).toContain("<p>direct</p>");
    const asset = html.match(/src="(\/assets\/[^"]+)"/)?.[1];
    assert.ok(asset);
    expect(await get(asset)).toContain("onclick");
  } finally {
    await host.close();
  }
});

test("development pushes new versions to the open page after a successful rebuild", async () => {
  const options = await fixture();
  const host = await dev({ ...options, port: 0, watch: [dir] });
  const socket = new WebSocket(new URL("/_dev/reload", host.server.url).href.replace("http:", "ws:"));
  try {
    const version = () =>
      new Promise<string>((resolve, reject) => {
        socket.onmessage = (event) => resolve(event.data);
        socket.onerror = () => reject(new Error("Dev socket failed"));
      });
    const id = await version();
    const html = await (await fetch(host.server.url)).text();
    expect(html).toContain('data-reload="' + id + '"');
    const next = version();
    await Bun.write(options.entries.client, 'console.log("rebuild")');
    const changed = await next;
    expect(changed).not.toEqual(id);
    expect(await (await fetch(host.server.url)).text()).toContain('data-reload="' + changed + '"');
  } finally {
    socket.close();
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
  await Bun.write(options.entries.client, 'import { page } from "@0xjimmy/preact/framework"; console.log(page)');
  await assert.rejects(build(options), /Server import|Server input/);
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

test("standalone framework imports respect application bundle boundaries", async () => {
  const options = await fixture();
  const host = ["build", "cloudflare", "cache/file"];
  const source = (name: string) => `export { default } from "./lib/preact/${name}"`;
  for (const name of [...host, "cache", "server", "client"]) {
    const path = name === "cache/file" ? "cache/file.ts" : name + "/index.ts";
    await Bun.write(join(dir, "lib/preact", path), "export default 1");
  }
  for (const name of [...host, "server", "cache"]) {
    await Bun.write(options.entries.client, source(name));
    await assert.rejects(build(options), host.includes(name) ? /Build input/ : /Server import|Server input/);
  }
  await Bun.write(options.entries.client, source("client"));
  for (const name of [...host, "client"]) {
    await Bun.write(options.entry, source(name));
    await assert.rejects(build(options), name === "client" ? /Browser entry/ : /Build input/);
  }
});
