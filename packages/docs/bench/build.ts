import { mkdtempDisposableSync } from "node:fs";
import { cp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { isAbsolute, join } from "node:path";
import { compileStyles } from "../styles";

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Component inspector</title>
  <link rel="icon" href="/favicon.svg">
  <link rel="stylesheet" href="/bench/lab.css">
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/bench/lab.js"></script>
</body>
</html>`;

async function bundle(entry: "lab" | "entry") {
  const { outputs } = await Bun.build({
    entrypoints: [join(import.meta.dir, entry + ".tsx")],
    target: "browser",
    minify: { whitespace: true, syntax: true, identifiers: true, keepNames: true },
  });
  const [script] = outputs;
  if (outputs.length !== 1 || script?.kind !== "entry-point") throw new Error("Expected a single inspector module");
  return script;
}

if (import.meta.main) {
  const output = Bun.argv[2];
  if (!output || !isAbsolute(output)) throw new Error("Supply an absolute inspector output directory");
  await cp(join(import.meta.dir, "../public"), output, { recursive: true, dereference: true });
  await Bun.write(join(output, "index.html"), html);
  await Bun.write(join(output, "bench/lab.js"), await bundle("entry"));
  await compileStyles(join(output, "bench/lab.css"));
}

export async function inspector(request: Request): Promise<Response | undefined> {
  const path = new URL(request.url).pathname;
  if (!/^\/bench(?:\.html|\/.*)?$/.test(path)) return;
  if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  function send(body: BodyInit, type: string) {
    return new Response(request.method === "HEAD" ? null : body, { headers: { "Content-Type": type, "Cache-Control": "no-store" } });
  }
  if (path === "/bench" || path === "/bench/" || path === "/bench.html") return send(html, "text/html; charset=utf-8");
  if (path === "/bench/lab.js") return send(await bundle("lab"), "text/javascript; charset=utf-8");
  if (path === "/bench/lab.css") {
    using output = mkdtempDisposableSync(join(tmpdir(), "inspector-"));
    const css = join(output.path, "lab.css");
    await compileStyles(css);
    return send(await Bun.file(css).bytes(), "text/css; charset=utf-8");
  }
  if (/^\/bench\/results\/[a-z0-9-]+\.(json|png)$/.test(path)) {
    const file = Bun.file(join(import.meta.dir, "../../..", path));
    if (await file.exists()) return send(file, path.endsWith(".png") ? "image/png" : "application/json");
  }
  return new Response(null, { status: 404 });
}
