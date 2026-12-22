# Activate part of a page

Use an island when a server page needs one interactive control. The server renders a `div` for each island.
Preact attaches handlers inside that root. The root keeps the article and adjacent controls outside the update.

## Give each instance a stable ID

```tsx
// counter.tsx
import { useSignal } from "@preact/signals";

export default function Counter({ id, initial }: { id: string; initial: number }) {
  const count = useSignal(initial);
  return (
    <>
      <output id={id}>{count}</output>
      <button type="button" aria-controls={id} onClick={() => count.value++}>
        Add one
      </button>
    </>
  );
}
```

```tsx
// Server view
import { island } from "@0xjimmy/preact/framework";
import Counter from "./counter";

const Count = island("counter", Counter);

export function Article() {
  return (
    <article>
      <Count props={{ id: "first", initial: 0 }} when="interaction" />
      <Count props={{ id: "second", initial: 10 }} when="visible" />
    </article>
  );
}
```

A click on the first button changes the text in the first output. The second counter keeps its state.
Use a unique ID from public page data. Derive related label, tab, panel and radio group names from that ID.
Separate Preact roots can produce the same `useId()` value. Pass explicit IDs to controls that need document-wide uniqueness.

Use only JSON values in `props`. Keep secrets out. The server checks the data and escapes the JSON in an HTML attribute.
Functions, signals, getters, cycles, sparse arrays, non-finite numbers and class instances cause an error.
Keep `key` and `ref` outside `props`. Each component needs a matching default export in the browser.

## Choose when to start

```ts
// Browser entry
import { hydrateIslands, prefetchLinks } from "@0xjimmy/preact/client";

const islands = hydrateIslands({ counter: () => import("./counter") });
const stopLinks = prefetchLinks({ target: "main", islands });
```

Use the entry URL as the page script. Call each initializer once.
Keep island roots separate. Do not hydrate a parent that contains an island.

| `when`                            | Start                                                                 |
| --------------------------------- | --------------------------------------------------------------------- |
| `"load"` (default)                | When the entry runs                                                   |
| `"idle"`                          | At idle time or on timeout                                            |
| `"visible"`                       | Within 200 pixels of the viewport, or immediately without an observer |
| `{ media: "(min-width: 48rem)" }` | When the query matches                                                |
| `"hover"`                         | When a pointer moves over the root                                    |
| `"focus"`                         | When focus enters the root                                            |
| `"interaction"`                   | On pointer down or key down                                           |
| `"manual"`                        | Only on `await islands.activate(root)`                                |

Except in manual mode, input, click and submit can start activation early. Use native buttons for actions.
The entry holds a button click until the import finishes. If the import fails, native submission can still run.
Links follow their URL. Keep a useful server action on forms. Use `onInput` for edited text and `onChange` for selections and checkboxes.
The entry restores early edits and sends the corresponding event. The server and client must render the same controls.

For a browser-only component, use `<Count props={{ id: "third", initial: 3 }} clientOnly fallback={<p>Loading counter</p>} />`.
Preact replaces the fallback with a new tree. Keep the fallback independent of the new controls.

- Find a root by `[data-island="counter"]`. Activation resolves to a boolean. The root gets `data-active="true"` on success.
- Listen for `islanderror` on the root or document. The event detail contains the error. A failed root gets `data-active="error"`.
- Call `islands.release(container)` before removing a section. Call `islands.scan(container)` after inserting new roots.
- Call `stopLinks()` and `islands.dispose()` when the application shuts down. Disposal unmounts active roots.

## Enhance selected links

```tsx
<a href="/next#notes" data-prefetch="intent" data-navigate>
  Next article
</a>
```

Use `prefetchLinks()` alone to prefetch public documents. The browser HTTP cache controls reuse.
Choose `intent` for hover, focus or pointer down. Select one trigger with `hover`, `focus`, `tap`, `visible`, `idle` or `load`.
The default concurrency is two. Reduced-data settings disable prefetch. Omit credentials and private information from public URLs.
Mark private links with `data-private`. Downloads, external links and modified clicks keep their browser behavior.

Set `target` to a selector that matches one container on both pages. Only links with `data-navigate` request an update.
Use pages with the same styles, scripts, language and layout. The entry changes the document title and replaces the selected container.
It releases old islands in that container and starts the new ones. Keep persistent controls outside it.
A later navigation cancels an earlier request. History entries retain scroll positions. Focus moves to the fragment or container without an animated scroll.
If the request fails or the container is missing, the browser follows the link.

See the [page API](api.md) and [client requirements](framework.md#client-behavior).
