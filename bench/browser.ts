import { parseArgs } from "node:util";
import { join } from "node:path";

export const { values: flags, positionals: selection } = parseArgs({
  args: Bun.argv.slice(2),
  allowPositionals: true,
  options: {
    cdp: { type: "string" },
    visual: { type: "boolean" },
    save: { type: "boolean" },
    compare: { type: "boolean" },
    axe: { type: "boolean" },
    page: { type: "boolean" },
  },
});
export const results = "bench/results";
export const endpoint = flags.cdp ?? process.env["CDP_URL"];

export async function metrics(view: Bun.WebView) {
  const { metrics } = await view.cdp<{ metrics: { name: string; value: number }[] }>("Performance.getMetrics");
  return Object.fromEntries(metrics.map((m) => [m.name, m.value]));
}

export async function unnamedControls(view: Bun.WebView) {
  const { nodes } = await view.cdp<{
    nodes: { role?: { value: string }; name?: { value: string }; ignored: boolean }[];
  }>("Accessibility.getFullAXTree");
  return nodes
    .filter(
      (n) =>
        !n.ignored &&
        !n.name?.value &&
        /^(button|checkbox|radio|switch|textbox|slider|combobox|tab)$/.test(n.role?.value ?? ""),
    )
    .map((n) => n.role!.value);
}

async function backend(): Promise<Bun.WebView.Backend> {
  const path = process.env["CHROME_PATH"];
  if (!endpoint) return { type: "chrome", url: false, ...(path && { path }) };
  const url = new URL(endpoint);
  if (url.protocol === "ws:" || url.protocol === "wss:") return { type: "chrome", url: url.href };
  if (!/^https?:$/.test(url.protocol)) throw Error("Expected an HTTP or WebSocket CDP endpoint");
  url.pathname = url.pathname.replace(/(\/json\/version)?\/?$/, "/json/version");
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw Error("CDP discovery failed with HTTP " + response.status);
  const { webSocketDebuggerUrl } = (await response.json()) as { webSocketDebuggerUrl?: string };
  if (!webSocketDebuggerUrl) throw Error("No browser WebSocket at the CDP endpoint");
  return { type: "chrome", url: webSocketDebuggerUrl };
}

// Only serve files from the chosen Vite build, on an ephemeral loopback port.
export function serve(root: string, inspector = false) {
  return Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(request) {
      const route = new URL(request.url).pathname;
      const path = inspector && route.startsWith("/view/new-york-v4/") ? "/" : route;
      const file = Bun.file(join(root, path, /\.[\w]+$/.test(path) ? "" : "index.html"));
      if (!(await file.exists())) return new Response(null, { status: 404 });
      return new Response(file, {
        headers: { "Content-Security-Policy": "default-src 'self' data: blob: 'unsafe-inline'" },
      });
    },
  });
}

export async function browser() {
  const view = new Bun.WebView({ backend: await backend() });
  try {
    await view.navigate("about:blank");
    view.addEventListener("Runtime.exceptionThrown", (event) => {
      console.error("Browser exception", event);
      process.exitCode = 1;
    });
    await view.cdp("Runtime.enable");
    await view.cdp("Emulation.setScrollbarsHidden", { hidden: true });
    return view;
  } catch (error) {
    view.close();
    throw error;
  }
}

export async function viewport(view: Bun.WebView, width = 1024, theme = "light", motion = "reduce") {
  await view.cdp("Emulation.setDeviceMetricsOverride", {
    width,
    height: width === 390 ? 844 : 720,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await view.cdp("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-reduced-motion", value: motion },
      { name: "prefers-color-scheme", value: theme },
    ],
  });
}

export function settle(view: Bun.WebView) {
  return view.evaluate("new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done(true))))");
}

export async function screenshot(view: Bun.WebView, selector: string) {
  await settle(view);
  const clip = await view.evaluate<object>(`(() => {
    const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
    return {x:Math.floor(r.x+scrollX), y:Math.floor(r.y+scrollY), width:Math.ceil(r.right)-Math.floor(r.left), height:Math.ceil(r.bottom)-Math.floor(r.top), scale:1};
  })()`);
  const { data } = await view.cdp<{ data: string }>("Page.captureScreenshot", {
    clip,
    captureBeyondViewport: true,
    format: "png",
  });
  return Buffer.from(data, "base64");
}

// The function runs in Chromium. Pass all non-DOM inputs as JSON arguments.
export function evaluate<A extends unknown[], T>(view: Bun.WebView, fn: (...args: A) => T, ...args: A) {
  return view.evaluate<Awaited<T>>(`(${fn})(...${JSON.stringify(args)})`);
}
