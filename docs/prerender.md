# Generate static files

Use `page({ prerender: true }, view)` for a public GET page.
For a route such as `/articles/:slug`, supply one object for each path in `prerender.params()`.
Use one required parameter per dynamic segment. The application supplies decoded values.
Use `app.get("/data.json", staticRoute(), c => c.json({ ok: true }))` for a public JSON endpoint.
For a dynamic path, use `staticRoute({ params, fallback: "server" })` before the Hono handler.
A declared path such as `/preview/base/button` is explicitly public. Unlisted preview and draft paths are excluded.

The build calls Hono for each selected path. It uses a local Request and waits for the complete body.
The low-level helper expects a staging directory that contains only the public assets for this build.

```ts
import { prerender } from "@0xjimmy/preact/build";

const files = await prerender(app, {
  outDir: publicDirectory,
  site: "https://example.com",
  concurrency: 4,
  timeout: 30_000,
  retries: 0,
  maxPages: 10_000,
  sitemap: true,
  validateLinks: true,
});
```

The example uses the default request limits. The timeout is in milliseconds for each attempt.
Handlers must stop work when the request signal aborts.
The default site is `https://localhost`. Set the public origin before you generate a sitemap.
Each result includes the URL path, relative file name, byte count, local dependencies and reuse status.
A failed request identifies the path. The helper removes generated files after the active batch settles.

- The root uses `index.html`. A path such as `/news` uses `news/index.html`. Use an explicit extension for `/404.html`, JSON, XML, feeds and text.
- Keep `/assets` and platform control files separate. The helper rejects duplicate files, traversal, symbolic links, private responses, redirects and incomplete HTML. Generate a custom error document as a successful response and configure its error status at the host.
- Supply `paths` for additional public URLs. Use `include(path)` and `exclude(path)` to filter paths. Exclusion takes priority.
- Discovery is off by default. Use a narrow rule such as `discover: path => path.startsWith("/news/")` to follow local anchors. Additional paths and discovered links retain the normal privacy checks of the handler.
- Link validation checks local `href` and `src` paths against the static output. It skips other origins, query URLs and fragment-only links. Leave validation off if links require live routes. Static hosting cannot run a server fallback.
- Reuse is off by default. For reuse, set `reuse: { directory, key }`. Use a trusted directory outside public output. Calculate the key from all application code, route data, configuration and asset contents. The helper adds the URL to the key. Omit reuse when any input can change without a change to the key.
