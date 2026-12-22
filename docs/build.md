# Build a Bun application

The [starter](../packages/starter) uses one [entry map](../packages/starter/build.ts) and one [app factory](../packages/starter/src/app.tsx).
Bun runs the server source directly in development. Only the browser modules need a bundle during editing.

```ts
import { build, dev, preview } from "@0xjimmy/preact/build";

const entries = { client: "./src/client.ts", style: "./src/style.css" };
const config = { entry: "./src/app.tsx", entries };
```

Run the following calls in separate scripts. Use `bun --watch dev.ts` so Bun reloads imported server files.

| Call                                           | Result                                                                                   |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `await dev(config)`                            | Start the application on loopback port 5173. The result provides `server` and `close()`. |
| `await build(config)`                          | Write public files, a Fetch module and the build report. Return the report.              |
| `await build({ ...config, output: "static" })` | Omit the server. List the live routes that need another host.                            |
| `await preview()`                              | Serve the last build on loopback port 4173. Call `server.stop()` to stop it.             |

To show a fallback on a static host, use Bun's compile-time feature check. The build sets the same value for the HTML renderer and the browser. Development and hybrid builds select the live branch. No runtime import remains.

```ts
import { feature } from "bun:bundle";

export const staticOnly = feature("PREACT_STATIC") ? true : false;
```

## Inputs

- `entry` is the default export of a Hono module or a synchronous factory that accepts asset URLs. Keep module initialization free of writes. The build imports the new server bundle and calls its selected GET handlers. Each build sees changes in imported files.
- `entries` maps names to browser scripts and styles. Omit it for a server-only project. `AssetMap<typeof entries>` gives the factory the same public keys. For a script named `client` that imports CSS, the additional key is `client.css`. Add that URL to the page's `styles`.
- `publicPaths` lists public URL patterns that Bun must leave unchanged in browser imports. The docs use `["/fonts/*"]` for local fonts in CSS.
- `publicDir` defaults to `public`. Use `false` to skip the copy. Only place public files there. The build follows links, including the project's shared Typeset stylesheet. Never link to private files.
- `outDir` defaults to `dist`. Use a dedicated directory. A rebuild replaces it after the last page succeeds. Keep deployment configuration outside it.
- `target` defaults to `fetch`, a portable ESM bundle. Use `bun` or `node` for a host-specific server bundle. On Node, connect the exported Fetch handler to your HTTP server. Browser entries always target browsers.
- `minify` defaults to true for production. `sourcemap: true` saves separate maps outside public output. The builder disables environment substitution. Never import secrets into client modules or put them in page props.
- [Prerender settings](prerender.md) select paths, retries, time limits, link checks, a sitemap and optional reuse. The build adds the server bundle digest to the reuse key. Change the supplied key when external data or other inputs change.

## Output

Serve files from `dist/public` before sending unmatched requests to the default export of `dist/server/index.js`.
The Bun preview handles GET and HEAD for static files. It forwards other methods to Hono.
A static URL always wins. Give an ISR page a live URL and a cache policy. Do not export a static file at that URL.
Use an empty output directory for the first build. Later builds replace output only if its manifest has the framework format marker. A failed build leaves the last output in place.

Read `dist/manifest.json` to see the script graph, compressed sizes, page dependencies, runtime routes and server size.
Use the [Cloudflare instructions](cloudflare.md) for the optional prebuilt package.

## Development

Set `hostname` and `port` on `dev` or `preview`. Development watches `src` for client changes when entries exist.
Override `watch` with source directories or use an empty array. `prepare()` can build project CSS before the browser bundle.
Use `intercept(request)` for local development routes. Return undefined for ordinary requests.
A development page with a head module can reload after a restart. Use `reload: false` to disable it.
Pages without modules and responses with a CSP keep their original HTML.
