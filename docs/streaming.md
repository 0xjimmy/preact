# Send HTML in sections

Set the status and headers in the Hono handler before calling `stream` or `progressive`.
Both functions use the [document options](api.md#page-options). They send `Cache-Control: private, no-store`.
Use a complete page for a static export. To add private content to that page, use a deferred fragment.

## Keep document order

```tsx
import { stream } from "@0xjimmy/preact/framework";

app.get("/orders", (c) =>
  stream(
    c,
    async function* (signal) {
      yield <h1>Orders</h1>;
      const orders = await loadOrders(signal);
      yield <Orders items={orders} />;
    },
    { title: "Orders", timeout: 10_000, fallback: <p>Orders are unavailable.</p> },
  ),
);
```

The first chunk includes the head. Each yield sends a complete section. This example needs no browser script.
A head error reaches the Hono error handler. Once the stream starts, an error keeps the status, appends the fallback and closes the document.
The timeout applies to the full response in milliseconds. Without a timeout, the handler has no timer.
Pass the signal to each read so that work can stop on timeout, request abort or stream cancellation.

## Show each result when it is ready

```tsx
import { progressive } from "@0xjimmy/preact/framework";

app.get("/overview", (c) =>
  progressive(
    c,
    [
      { id: "orders", fallback: <a href="/orders">Read orders</a>, render: async (signal) => <Orders items={await loadOrders(signal)} /> },
      { id: "offers", fallback: <p>No offers available.</p>, render: async (signal) => <Offers items={await loadOffers(signal)} /> },
    ],
    { title: "Overview", script: assets.fragments, timeout: 10_000 },
  ),
);
```

Use a unique ID for each slot. The server sends a fallback in each slot and starts the reads together.
The async module can start while the browser parses the document. The browser moves each complete template into its slot once.
Keep the completion comments in the response. A failed section, timeout or missing script leaves the fallback in place.

## Load a private fragment from a static page

```tsx
import { Deferred, page } from "@0xjimmy/preact/framework";
import { renderToString } from "preact-render-to-string";

app.get(
  "/",
  page({ prerender: true, script: assets.fragments }, () => (
    <main>
      <h1>Account</h1>
      <Deferred src="/account/summary" fallback={<a href="/login">Sign in</a>} />
    </main>
  )),
);

app.get("/account/summary", async (c) => {
  c.header("Cache-Control", "private, no-store");
  const user = await currentUser(c);
  if (!user) return c.text("Sign in", 401);
  return c.html(renderToString(<p>{user.name}</p>));
});
```

Use a root-relative path. Keep the live endpoint on the same origin. Check access on every request.
Return trusted HTML with status 200. Escape user data with Preact. The client rejects redirects and fragments with scripts or a base element.
Put a deferred slot inside a closed `details` element to request it only when the reader opens the section. Closing and reopening it does not repeat the request.
The slot owns the replacement. The title and article outside the slot stay unchanged.

## Start the browser entry

```ts
import { activateFragments } from "@0xjimmy/preact/client";

const stop = activateFragments();
```

Call this once for either example that uses a script. The observer stops when the document is ready.
The client then requests the deferred slots. Call `stop()` to stop the observer and cancel pending requests on teardown.
For slots with [islands](islands.md), pass `activateFragments({ islands })` with the result of `hydrateIslands`.
This releases the old roots and scans the inserted content.
