type Manifest = { pages: { path: string; dependencies: string[] }[]; assets: Record<string, string>; runtime: string[]; server: unknown };

const examples: Record<string, string[]> = { "GET /examples/cached/:item": ["/examples/cached/one", "/examples/cached/two"], "GET /examples/results": ["/examples/results?q=ssr"] };

const other: Record<string, string> = {
  "GET /docs/*": "Legacy redirects",
  "GET /favicon.ico": "Empty icon response",
  "GET /examples/api/search": "Search JSON",
  "GET /examples/api/greet/:name": "Greeting JSON",
  "GET /examples/fragment/time": "HTML fragment",
  "GET /examples/fragment/private": "Protected HTML fragment",
  "POST /examples/hello": "Form action",
};

export function inventory(manifest: Manifest) {
  if (!manifest.server) throw new Error("The site audit needs a hybrid build.");
  const pages = new Map<string, string>();
  const excluded: Record<string, string> = {};
  const entries = new Map(
    Object.entries(manifest.assets)
      .filter(([, url]) => url.endsWith(".js"))
      .map(([name, url]) => [url, name]),
  );
  function add(path: string, section: string) {
    if (!path.startsWith("/") || path.startsWith("//") || /[#\\]/.test(path) || pages.has(path)) throw new Error("Invalid or duplicate page " + path);
    pages.set(path, section);
  }
  for (const { path, dependencies } of manifest.pages) {
    const script = dependencies.find((url) => entries.has(url));
    add(path, script ? entries.get(script)! : "HTML");
  }
  for (const route of manifest.runtime) {
    if (other[route]) excluded[route] = other[route];
    else if (examples[route]) for (const path of examples[route]) add(path, "Live");
    else if (/^GET \/[^:*?]*$/.test(route)) add(route.slice(4), "Live");
    else throw new Error("Add example paths or an explicit non-page reason for " + route);
  }
  if (!pages.size) throw new Error("No pages found");
  return { pages, excluded };
}
