import { watch } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { application } from "./application";
import { browserBundle, type BundleOptions } from "./bundle";

interface Listener {
  hostname?: string;
  port?: number;
}

export interface DevOptions extends Listener, BundleOptions {
  publicDir?: string | false;
  watch?: string[];
  prepare?: () => Promise<void>;
  intercept?: (request: Request) => Promise<Response | undefined>;
  reload?: boolean;
}

export interface PreviewOptions extends Listener {
  outDir?: string;
}

function safePath(url: string) {
  const { pathname } = new URL(url);
  try {
    const path = decodeURIComponent(pathname);
    if (!/[%?#\\\p{Cc}]|\/\.|\/\//u.test(path)) return path;
  } catch {
    return;
  }
  return;
}

async function asset(request: Request, root: string | false, cacheControl: string, files?: Map<string, Bun.BuildArtifact>) {
  if (request.method !== "GET" && request.method !== "HEAD") return;
  const path = safePath(request.url);
  if (!path || path.endsWith(".map")) return;
  const bundled = files?.get(path);
  if (!bundled && !root) return;
  let file: Blob | undefined = bundled;
  if (!file && root) {
    for (const candidate of [join(root, path), join(root, path, "index.html")]) {
      const disk = Bun.file(candidate);
      if (await disk.exists()) {
        file = disk;
        break;
      }
    }
  }
  if (!file) return;
  const immutable = !files && /^\/assets\/[^/]+-[a-z0-9]{8}\.[\w]+$/i.test(path);
  return new Response(request.method === "HEAD" ? null : file, {
    headers: {
      "Content-Type": file.type || "application/octet-stream",
      "Content-Length": String(file.size),
      "Cache-Control": immutable ? "public, max-age=31536000, immutable" : cacheControl,
    },
  });
}

export async function preview({ outDir = "dist", hostname = "127.0.0.1", port = 4173 }: PreviewOptions = {}) {
  const root = resolve(outDir);
  const manifest = await Bun.file(join(root, "manifest.json")).json();
  const cacheControl = manifest.staticMaxAge === undefined ? "no-cache" : "public, max-age=" + manifest.staticMaxAge;
  const app = manifest.server ? (await import(pathToFileURL(join(root, "server/index.js")).href + "?v=" + crypto.randomUUID())).default : undefined;
  return Bun.serve({
    hostname,
    port,
    development: false,
    async fetch(request) {
      const file = await asset(request, join(root, "public"), cacheControl);
      return file ?? app?.fetch(request) ?? new Response("Not found", { status: 404 });
    },
  });
}

// One socket per top-level page. Reconnect after a Bun restart and compare the first version too.
const reload = `const id=document.querySelector('script[data-reload]').dataset.reload;
function connect(){
  const socket=new WebSocket('/_dev/reload');
  socket.onmessage=event=>{if(event.data!==id)location.reload()};
  socket.onclose=()=>setTimeout(connect,1000);
}
connect();`;

export async function dev(options: DevOptions) {
  const { hostname = "127.0.0.1", port = 5173, publicDir = "public" } = options;
  async function prepare() {
    await options.prepare?.();
    const { assets, files } = await browserBundle({ minify: false, ...options });
    return { id: crypto.randomUUID(), files, app: await application(options.entry, assets) };
  }
  let current = await prepare();
  const server = Bun.serve({
    hostname,
    port,
    development: false,
    websocket: {
      idleTimeout: 0,
      open(socket) {
        socket.subscribe("reload");
        socket.send(current.id);
      },
      message() {},
    },
    async fetch(request, host) {
      const path = new URL(request.url).pathname;
      if (options.reload !== false && path === "/_dev/reload") {
        const origin = request.headers.get("Origin");
        if (origin && URL.parse(origin)?.host !== request.headers.get("Host")) return new Response(null, { status: 403 });
        if (host.upgrade(request)) return;
        return new Response(null, { status: 426 });
      }
      if (options.reload !== false && path === "/_dev/reload.js") return new Response(reload, { headers: { "Content-Type": "text/javascript" } });
      const custom = await options.intercept?.(request);
      if (custom) return custom;
      const file = await asset(request, publicDir, "no-store", current.files);
      if (file) return file;
      const response = await current.app.fetch(request);
      if (
        options.reload === false ||
        request.headers.get("Sec-Fetch-Dest") === "iframe" ||
        !response.headers.get("content-type")?.includes("text/html") ||
        response.headers.has("content-security-policy")
      )
        return response;
      let inserted = false;
      return new HTMLRewriter()
        .on('head script[type="module"]', {
          element(script) {
            if (inserted) return;
            inserted = true;
            script.after(`<script type="module" data-reload="${current.id}" src="/_dev/reload.js"></script>`, { html: true });
          },
        })
        .transform(response);
    },
  });
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pending = Promise.resolve();
  const watches = (options.watch ?? (options.entries ? ["src"] : [])).map((directory) =>
    watch(directory, { recursive: true, persistent: false }, () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        pending = pending
          .then(async () => {
            current = await prepare();
            server.publish("reload", current.id);
          })
          .catch((error) => console.error(error));
      }, 75);
    }),
  );
  return {
    server,
    async close() {
      clearTimeout(timer);
      for (const handle of watches) handle.close();
      await server.stop(true);
      await pending;
    },
  };
}
