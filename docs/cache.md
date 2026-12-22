# Cache public results

Use private responses for accounts, previews, and other personalized pages. A CDN can serve a hit before Hono runs.
Keep those pages on separate paths. Keep a route that needs regeneration out of the static output.

## Bun server

```ts
import { Hono } from "hono";
import { applyCache, createCache } from "@0xjimmy/preact/cache";
import { fileStore } from "@0xjimmy/preact/cache/file";

const app = new Hono();
const cache = createCache({ version: "release-1", store: fileStore("./products.json") });
const policy = { revalidate: 300, stale: 60, staleIfError: 3600, tags: ["products"] };

app.get(
  "/products/:id",
  cache.response(policy, (request) => app.fetch(request)),
  async (c) => {
    const item = await readProduct(c.req.param("id"));
    if (!item) return c.notFound();
    applyCache(c, policy);
    return c.json(item);
  },
);
```

For a page, use `page({ cache: policy }, view)` as the last handler. Apply the same policy in both places.
Register the cache middleware outside handlers that set response headers. Cache small, complete responses only.
A miss waits for the body. A hit skips all downstream handlers. The key includes the deployment version, policy,
origin, path, query, and requested values of declared `vary` headers. Supported names are `Accept`,
`Accept-Language`, and `Accept-Encoding`.

Times are in seconds. The first request after 300 seconds can receive the old value while the server refreshes it.
Pass the exact request to the same app for this background refresh. Omit the callback for blocking refresh.
After 360 seconds the request waits. A failed refresh can use the previous success until 3900 seconds.
Use `waitUntil` on `createCache` to track background work. The optional `now` function returns milliseconds.

Without a store, each cache instance owns its memory. The default `limit` is 128 entries and 128 pending keys.
Overflow requests bypass the pending queue. The oldest entry leaves first. The file store replaces a complete
snapshot with a rename. Give one Bun process ownership of the file in an existing private directory.
Change the version for each release. For multiple processes, implement `CacheStore.read` and `update` with
atomic transactions. Concurrent reads share a pending generation only within one cache instance.
An invalidation or purge prevents all older pending writes to that store from committing.

## Data and updates

Use `memo(c, "product", load)` to share one promise within a Hono request. For public JSON or an HTML string,
use `cache.data("product:123:en", policy, load)`. Include every variant in the data key. Give each key one result type.
After a successful write, use `await cache.invalidate({ tags: ["products"] })` to mark matching results stale.
Use `await cache.purge({ path: "/products/123" })` to remove every variant of that exact path.
To warm selected URLs, call `app.request(path)` for each trusted public path.
The [tests](../tests/cache.test.ts) include a protected webhook with a fixed selector.

## Cloudflare

Use the page policy alone with Workers Caching enabled. The browser uses `Cache-Control` with `browser`
seconds (zero by default). The edge uses `CDN-Cache-Control` with explicit freshness and error limits.
See [Workers cache configuration](https://developers.cloudflare.com/workers/cache/configuration/).
For [edge invalidation](https://developers.cloudflare.com/workers/cache/purge/), call
`await workersCache(ctx.cache).invalidate({ tags: ["products"] })` and check the returned `success` and `errors`.
Workers treats a path as a prefix for both invalidation and purge. Use tags for exact matches.
The first request fills the edge cache. Local tests cover the headers and adapter only.
