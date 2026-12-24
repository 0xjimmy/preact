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
- `splitting` defaults to `true`. Use `false` for one script per entry. Give a list of names for one split group or a list of groups for independent bundles. Unknown or repeated names fail the build.
- `publicPaths` lists public URL patterns that Bun must leave unchanged in browser imports. The docs use `["/fonts/*", "/assets/*"]` for local fonts in CSS.
- `publicDir` defaults to `public`. Use `false` to skip the copy. Only place public files there. The build follows links, including the project's shared Typeset stylesheet. Never link to private files.
- `staticAssets` maps public filenames to file bytes at build time. The build writes a versioned URL under `/assets/` and exposes it to the server under the original filename. Use `staticAssetUrl(name, bytes)` from `@0xjimmy/preact/build` for the same URL in generated CSS. Only include public files.
- `staticMaxAge` sets browser freshness in seconds for public files. The docs choose 30 so a click can reuse a hover prefetch. Omit it to revalidate in the local preview. Keep fingerprinted assets available during this period when you deploy a new build.
- `outDir` defaults to `dist`. Use a dedicated directory. A rebuild replaces it after the last page succeeds. Keep deployment configuration outside it.
- `target` defaults to `fetch`, a portable ESM bundle. Use `bun` or `node` for a host-specific server bundle. On Node, connect the exported Fetch handler to your HTTP server. Browser entries always target browsers.
- `minify` defaults to true for production. `sourcemap: true` saves separate maps outside public output. The builder disables environment substitution. Never import secrets into client modules or put them in page props.
- [Prerender settings](prerender.md) select paths, retries, time limits, link checks, a sitemap and optional reuse. The build adds the server bundle digest to the reuse key. Change the supplied key when external data or other inputs change.

## Choose a browser entry

Keep static pages free of scripts by omitting `script` from the page options. An entry in the build map has no effect on a page until you link it.

```ts
const entries = { guide: "./src/guide.tsx", counter: "./src/counter.ts", style: "./src/style.css" };
await build({ entry: "./src/app.tsx", entries, splitting: ["counter"] });
```

Here the guide uses one script. The counter entry can fetch its component on the first click with `import()`.
An entry without splitting includes its dynamic imports in the same file. Separate entries can each include a copy of shared code.
Use one entry for related pages so the browser can reuse it. Keep the full example catalog out of a single component page.

To share code within one group and keep other pages independent, give each group its own list.

```ts
await build({ entry: "./src/app.tsx", entries: { ...entries, editor: "./src/editor.ts", gallery: "./src/gallery.ts" }, splitting: [["counter", "editor"], ["gallery"]] });
```

The counter and editor can share a runtime. The gallery has its own runtime and can still use `import()` for later previews.
The guide stays in one file. Use the same group for scripts that must share signals or a Preact root.

## How the docs load

The [docs build](../packages/docs/build.ts) reads [section files](../packages/docs/src/sections).
Each section lists its public paths, titles and Preact views. The [preparation step](../packages/docs/prepare.ts) generates a browser entry for each section and a list for the Hono server.
The server prerenders each guide and links its section script. Public URL groups and bundle groups are independent. The [navigation list](../packages/docs/src/site/navigation.ts) maps each section to its own URL prefix. The component index loads labels and links. The [gallery](../packages/docs/src/sections/catalog.tsx) renders the first four examples on the server.
The other cards keep their titles, descriptions and links in the HTML. Each restart button appears with its preview. The cards share one module that loads when the first deferred preview appears.
Component guides use `<Preview eager>` for the first example. Later previews keep their HTML and use `content-visibility: auto` to defer layout.
The Create editor loads that code after a component selection. Direct preview URLs include the selected example in the HTML.
The [example groups](../packages/docs/src/docs/examples) supply the [catalog](../packages/docs/src/docs/registry.ts) and the standalone previews.
Add an example to one group. A new group needs an import in the catalog. The preparation step builds a separate entry for each group.
A standalone preview uses the same preset frame as Create and skips the docs header and sidebar.
Block lists start with one live frame. Later blocks reserve space and link to each example. Each preview mounts once when it comes within 128 pixels of the viewport.
The [landing preview](../packages/docs/src/pages/home-gallery.tsx) is a static illustration outside the hydrated root. Its cards are inert. The gallery link opens the interactive examples.

The [Tailwind build](../packages/docs/styles.ts) scans only docs and UI source files that contribute to the section's script, lazy chunks or server-only views.
It minifies one stylesheet per section. This keeps styles for open menus, focus, dark mode and other screen sizes even when a first-load report marks them unused.
Development and the component inspector share a broader scan. Benchmark fixtures stay out of production.

The docs server sends permanent redirects for older bookmarks. A static docs build writes `dist/public/_redirects`. Use a host that reads this file or set equivalent rules on your host. Bun's files-only preview serves canonical URLs without a redirect engine.

Keep the section list and client entry points in sync by editing the source files only.
The [docs entry](../packages/docs/src/main.tsx) attaches handlers after the first paint opportunity. An early click, key, focus or pointer press starts the same work immediately.
Each document records one `docs:hydrate` measurement. The [page test](testing.md) reports it separately from transfer size and browser script time.

## Output

Serve files from `dist/public` before sending unmatched requests to the default export of `dist/server/index.js`.
The Bun preview handles GET and HEAD for static files. It forwards other methods to Hono.
For text assets of at least 1 KiB, the builder writes smaller gzip copies to `dist/gzip` outside the public directory.
Preview checks `Accept-Encoding` and sends the original content type with the selected byte length. Hono streams bypass this step.
Keep `dist/gzip` beside `dist/public` for Bun preview. Static hosts and Cloudflare use the public files and handle compression at delivery.
The preview and Cloudflare package read `staticMaxAge` from the manifest. On another static host, set the equivalent `Cache-Control` header on public files.
The docs cache hashed scripts, styles and fonts for one year. A deployment that changes the bytes also changes the URL. HTML and unversioned files keep the short lifetime. Live responses keep their Hono cache policy. Development uses `no-store` for assets.
A static URL always wins. Give an ISR page a live URL and a cache policy. Do not export a static file at that URL.
Use an empty output directory for the first build. Later builds replace output only if its manifest has the framework format marker. A failed build leaves the last output in place.

Read `dist/manifest.json` to see the script graph, compressed sizes, page dependencies, runtime routes and server size.
Use the [Cloudflare instructions](cloudflare.md) for the optional prebuilt package.

## Development

Set `hostname` and `port` on `dev` or `preview`. Development watches `src` for client changes when entries exist.
Override `watch` with source directories or use an empty array. `prepare()` can build project CSS before the browser bundle.
Use `intercept(request)` for local development routes. Return undefined for ordinary requests.
A top-level development page with a head module listens for rebuilds over one WebSocket. It reconnects after a server restart.
Use `reload: false` to disable it. Pages without modules, iframe requests and responses with a CSP keep their original HTML.
