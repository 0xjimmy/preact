# Application API and examples

Use the [local package](package.md) and the [runnable examples](README.md#framework-examples). The `/server` alias has the same exports as `/framework`.
The [specification](framework.md) defines response behavior and ownership.

## One route

A server-only application has no framework configuration and no browser entry.

```tsx
import { Hono } from "hono";
import { page } from "@0xjimmy/preact/framework";

export default new Hono().get(
  "/",
  page(() => <h1>Hello</h1>),
);
```

The TSX transform uses `jsx: "react-jsx"` and `jsxImportSource: "preact"`.
Bun runs the module directly. The automatic transform imports `preact/jsx-runtime`.

## Typed routes

`page(view)` and `page(options, view)` return Hono handlers.
The view receives the current Hono context. It returns a Preact node, a response, or a promise of either result.

```tsx
import { Hono } from "hono";
import { hc } from "hono/client";
import { html, staticRoute } from "@0xjimmy/preact/framework";

const articles = new Map([["first", "First article"]]);

const app = new Hono()
  .get("/articles/:slug", staticRoute({ params: () => Array.from(articles.keys(), (slug) => ({ slug })), fallback: "server" }), (c) => {
    const title = articles.get(c.req.param("slug"));
    return title ? html(c, <h1>{title}</h1>, { title }) : c.notFound();
  })
  .get("/api/articles/:slug", (c) => {
    const title = articles.get(c.req.param("slug"));
    return title ? c.json({ title }, 200) : c.json({ error: "Missing" }, 404);
  });

export type App = typeof app;
export default app;

const links = hc<App>("/");
const path = links.articles[":slug"].$path({ param: { slug: "first" } });
```

Use a native Hono callback and `html(c, node, options)` for inferred parameters, bindings, and validated input.
Use `staticRoute()` before that callback to generate static files. The callback can also return JSON, text, or another response.
When a wrapper needs the parameter type, give it explicitly, as in `page<"/articles/:slug">(view)`.
TypeScript cannot infer the outer path inside a nested callback in this Hono overload.

A browser module imports `App` as a type. The application chooses response types through Hono.
A route can return a redirect or a 404 without rendering a second document.

## Page options

| Field         | Default | Meaning                                                                                           |
| ------------- | ------- | ------------------------------------------------------------------------------------------------- |
| `title`       | Empty   | Document title                                                                                    |
| `description` | Absent  | A short description for the document metadata                                                     |
| `lang`        | `en`    | Document language                                                                                 |
| `root`        | Empty   | Attributes on `html`. Set `dir` to `ltr`, `rtl` or `auto` and use string values for `data-*` keys |
| `head`        | Empty   | Preact nodes directly after the character encoding declaration                                    |
| `styles`      | Empty   | Stylesheet URLs                                                                                   |
| `script`      | Absent  | Browser module URL. The server emits no module by default                                         |
| `prerender`   | `false` | `true` for one path, or an object with a parameter source and fallback                            |
| `cache`       | `false` | Public cache policy in seconds. Uncached pages use private, no-store                              |
| `nonce`       | Absent  | Request-specific script nonce for an application CSP                                              |

Use `root: { "data-style": "nova", "data-base-color": "stone" }` for a [Create preset](http://localhost:5173/create/docs#export). The server applies the attributes to the opening tag on ordinary and streamed pages.

Shared options are plain TypeScript objects. Preact components own layout and can set semantic elements directly.
A page that needs a different title for each request can use the response helper in its handler.

```tsx
app.get("/search", (c) => {
  const term = c.req.query("q") ?? "";
  return html(
    c,
    <main>
      <h1>{term}</h1>
    </main>,
    { title: term },
  );
});
```

## Set the theme before the first paint

Use this option on pages with a theme toggle. The docs use it for all site pages.
The browser runs the inline script before it loads the stylesheet or the application module.
The script reads the saved mode and falls back to the system preference. The writable `theme` signal handles later changes.
A page without `ThemeScript` and without a client entry stays script-free.

```tsx
import { ThemeScript } from "@0xjimmy/preact/ui";
import { html } from "@0xjimmy/preact/framework";

app.get("/", (c) => html(c, <Home />, { head: <ThemeScript />, styles: [assets.style], script: assets.client }));
```

If you use a request nonce, supply it to both `<ThemeScript nonce={nonce} />` and the document options.
Keep request-specific nonces out of static files.

## Islands and full hydration

The counter module has no server imports.

```tsx
import { useSignal } from "@preact/signals";

export default function Counter({ initial }: { initial: number }) {
  const count = useSignal(initial);
  return (
    <button type="button" onClick={() => count.value++}>
      Count {count}
    </button>
  );
}
```

The server associates a public name with the component. Only `props` crosses into the client entry.

```tsx
import { island, IslandClicks, page } from "@0xjimmy/preact/framework";
import Counter from "./counter";

const Count = island("counter", Counter);

app.get(
  "/counters",
  page({ prerender: true, head: <IslandClicks />, script: assets.client }, () => (
    <main>
      <h1>Independent counters</h1>
      <Count props={{ initial: 0 }} />
      <Count props={{ initial: 10 }} when="visible" />
    </main>
  )),
);
```

The optional `IslandClicks` script holds early clicks on plain `type="button"` controls until the module runs.
Put it in the head once on pages that need it. Supply the same nonce as the document if your CSP requires one.
Links, submit buttons, native popover controls and manual islands keep their usual behavior.
The browser uses a closed list of imports. No URL from serialized data selects executable code.

```ts
import { hydrateIslands } from "@0xjimmy/preact/client";

hydrateIslands({ counter: () => import("./counter") });
```

| Activation                            | Trigger                          |
| ------------------------------------- | -------------------------------- |
| `"load"`                              | The module starts                |
| `"idle"`                              | An idle callback or timeout      |
| `"visible"`                           | The root approaches the viewport |
| `{ media: "(max-width: 768px)" }`     | The media query matches          |
| `"hover"`, `"focus"`, `"interaction"` | Pointer, focus, or activation    |
| `"manual"`                            | An explicit client request       |

A full application uses Preact's own `hydrate(<App />, root)`. A client-only entry uses `render(<App />, root)`.
Do not hydrate the same DOM with a full application and an island.

## Streaming

Ordered streams accept an async iterable of Preact nodes. The handler selects the status before opening the stream.

```tsx
app.get("/stream", (c) =>
  stream(
    c,
    async function* (signal) {
      yield <h1>Orders</h1>;
      const orders = await loadOrders(signal);
      yield <Orders items={orders} />;
    },
    { title: "Orders", timeout: 10_000 },
  ),
);
```

`timeout` is in milliseconds. A progressive section has an ID, a fallback, and a render function.
The server puts the slots in one `main` element. The browser receives the fallback before slow data. The client module moves the resolved section into place.
A deferred fragment uses a separate same-origin URL. A fragment in a closed `details` element waits until the reader opens it. That endpoint applies its own access and cache rules.

## Cache and freshness

```tsx
import { createCache } from "@0xjimmy/preact/cache";

const product = { revalidate: 300, stale: 60, staleIfError: 3600, browser: 0, tags: ["products"] };
const cache = createCache({ version: "release-1" });
app.get(
  "/products/:id",
  cache.response(product, (request) => app.fetch(request)),
  page<"/products/:id">({ cache: product }, async (c) => {
    const item = await findProduct(c.req.param("id"));
    return item ? <Product item={item} /> : c.notFound();
  }),
);
```

On Bun, register the response store before the page handler. If your CDN handles regeneration, omit the store middleware.
To diagnose a bypass, call `cacheBypassReason(c.req.raw)` from `@0xjimmy/preact/cache`. It reports only a reason code.
After a write, invalidate a tag or remove an exact path from the local store.

```ts
await cache.invalidate({ tags: ["products"] });
await cache.purge({ path: "/products/123" });
```

See the [Bun cache example](cache.md) for request checks and the difference between cached HTML and cached data.

## Navigation

The docs and starter call `hoverPrefetch()` from the client entry. Mark the inline speculation rules script with `data-hover`.
The first prefetch rule must use `where.selector_matches` to identify safe public links.
Browsers without speculation rules can use a native prefetch hint after 200 ms of hover.
The helper removes hints after 30 seconds and returns a cleanup function when active. Navigation stays native.

```tsx
<a href="/articles/first" data-prefetch="intent">
  Read the first article
</a>
```

```ts
import { prefetchLinks } from "@0xjimmy/preact/client";

const dispose = prefetchLinks();
```

Use `intent` for pointer hover, keyboard focus, or touch intent.
Other choices are `hover`, `focus`, `tap`, `visible`, `idle`, and `load`.
By default only marked links prefetch. To cover an entire public section, give the client a URL check.

```ts
const dispose = prefetchLinks({ intent: (url) => !url.search && url.pathname.startsWith("/docs/"), hoverDelay: 80 });
```

The delay is in milliseconds and defaults to zero. Focus and touch still work immediately.
An explicit `data-prefetch` mode takes priority. Mark private anchors with `data-private`.
The client skips external, download and modified links. It honors reduced data settings.
The browser's HTTP cache determines whether a subsequent navigation can reuse the response.
Keep navigation native unless a link also has `data-navigate` and the client specifies a replacement target.

## Build and run

An application with client entries exports a default factory from `src/app.tsx`.
The factory receives a map of entry names to public URLs. It returns a Hono application.
A server-only entry can export the application directly.

```ts
import { build } from "@0xjimmy/preact/build";

await build({ entry: "./src/app.tsx", entries: { client: "./src/client.ts", style: "./src/style.css" }, publicDir: "./public", outDir: "./dist", site: "https://example.com" });
```

The browser build runs first. The server receives the same URLs for prerendering and live requests.
The public directory contains assets and generated pages. The server bundle and reports stay outside that directory.

| Command in an application        | Result                                            |
| -------------------------------- | ------------------------------------------------- |
| `bun dev`                        | Local development with Bun                        |
| `bun run build`                  | Production modules, static pages, and manifest    |
| `bun run preview`                | Local production server                           |
| `bun run build:cf`               | Cloudflare Build Output from the same application |
| `cf deploy --prebuilt --dry-run` | Local validation without upload                   |

Cloudflare tooling runs with a supported Node.js version. The shared Hono handler runs in Bun and Workers.
The optional Cloudflare config imports `defineConfig` from `cf/config`.

## Guides

See [build options](build.md), [static output](prerender.md), [islands and navigation](islands.md), [streams and fragments](streaming.md), [caching](cache.md), [Cloudflare](cloudflare.md) and [package commands](package.md).
