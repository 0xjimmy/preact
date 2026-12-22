# Native Preact application specification

A page is a Hono response. A request for an article can return useful HTML without a script.
A counter on that article needs its own browser code. The counter must work without a second request for its initial value.

This specification defines the supported behavior. The [API examples](api.md) show the public calls.
The [implementation plan](implementation.md) tracks the checks and the current status.
The [component rules](design.md) and [test guide](testing.md) apply to each example.

## Renderer and compiler decision

The checked workspace uses Preact 11.3.0, Signals 2.12.0, preact-render-to-string 6.8.4, Hono 5.0.4 and Bun 1.5.0.
Use Hono for HTTP and Preact for the entire component tree. The two JSX runtimes create different node types.
A Hono handler can pass the string from Preact to `c.html()` without converting a single component.

| Task                    | Hono JSX                                                                              | Native Preact in this project                                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Compile TSX             | Set the JSX import source to `hono/jsx` or its DOM runtime                            | Set it to `preact`. Bun imports `preact/jsx-runtime` and removes types                                                                                   |
| Produce HTML            | Use Hono JSX and its renderer middleware                                              | Render Preact nodes with `renderToString`. Await data in the handler before rendering                                                                    |
| Attach browser behavior | Hono 5.0.4 declares `hydrateRoot` as equivalent to render                             | `hydrate` attaches to matching server HTML. Use `render` for an empty root                                                                               |
| Track state             | `hono/jsx/signal` keeps calls made inside a component in call order                   | `useSignal` and `useComputed` own state and derived values for each instance                                                                             |
| Update text             | A signal can bind to text. A tracked `.value` read can rerender a component           | Bind the signal to a text node or DOM property. Read `.value` in a component when its structure must change                                              |
| Stream                  | Hono provides a JSX streaming renderer and general Fetch primitives                   | Use a Web Stream for ordered sections or explicit asynchronous slots. Each section uses Preact's renderer                                                |
| Generate static paths   | [Hono SSG](https://hono.dev/docs/helpers/ssg) supports selected routes and parameters | Call the same Hono handlers through the [Bun build](build.md) to enforce a single public path list, privacy checks, artifact mapping and failure cleanup |

See the [Hono Signals guide](https://hono.dev/docs/guides/jsx-signal), [Hono DOM API](https://hono.dev/docs/guides/jsx-dom),
[Hono 5 DOM client source](https://github.com/honojs/hono/blob/v5.0.4/src/jsx/dom/client.ts), [Preact Signals guide](https://preactjs.com/guide/v11/signals/)
and [Preact rendering guide](https://preactjs.com/guide/v11/server-side-rendering/).

Preact's renderer also provides asynchronous and streaming APIs. A handler can use those directly.
Here the ordered API must work with scripts disabled. The progressive API uses one external module and an explicit fallback for each slot.
Keep async work in handlers or section functions. A server component is an ordinary Preact component that stays on the server.
Only modules reachable from a browser entry enter its bundle.

Bun still transforms TSX during development. There is no separate application compilation step for server changes.
Run TypeScript separately to check types. Production builds bundle browser entries, hash assets and build one portable Fetch handler.
Do not add a compiler plugin to optimize a state write that a direct Signals binding can already handle.

## Owners and target structure

The private repository contains one package, a separate UI source tree and two applications.

| Directory                           | Owner and public interface                                                                                    |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `packages/framework/src/server`     | `@0xjimmy/preact/framework` and `/server` expose the same document, stream, fragment and island API           |
| `packages/framework/src/client`     | `@0xjimmy/preact/client` loads explicit browser entries and enhances anchors                                  |
| `packages/framework/src/cache`      | `@0xjimmy/preact/cache` controls freshness and invalidation for reusable public results                       |
| `packages/framework/src/build`      | `@0xjimmy/preact/build` runs Bun builds, emits static files, and reports their dependencies                   |
| `packages/framework/src/cloudflare` | `@0xjimmy/preact/cloudflare` writes Cloudflare Build Output for `cf`                                          |
| `packages/ui`                       | Reusable controls, themes, and the copy registry. The package also supplies the `/ui` and `/styles/*` exports |
| `packages/starter`                  | Small application that can run outside the workspace                                                          |
| `packages/docs`                     | Reference app, guides, independent examples, search, and the inspector                                        |
| `scripts`                           | Source lists, packaging, and the `add` and `create` commands                                                  |
| `tests`, `bench`                    | Contract tests, production browser checks, and measurements                                                   |

Use one npm package with subpath exports. Keep the existing UI and installer entry points working.
A user who imports a button must not load Hono. A server import must not require Bun, Cloudflare, or the DOM.
Only the build tools can read project files. Keep the docs and starter as applications. Neither application is a runtime dependency.

## Five independent decisions

| Owner          | Default                    | Additional behavior                                                        |
| -------------- | -------------------------- | -------------------------------------------------------------------------- |
| Hono GET route | Render once per request    | Emit a static response for each selected path during a build               |
| Response       | Send a complete document   | Stream ordered HTML or replace independent placeholders as sections finish |
| Cache          | Private, no shared storage | Share public results for a specified time, then revalidate                 |
| Browser entry  | No application script      | Hydrate a root or selected islands. Mount browser-only views separately    |
| Anchor         | Follow the URL             | Prefetch on intent, or opt into enhanced navigation                        |

Do not infer a cache policy from an HTTP method or an imported component.
A static page can hydrate an island. A page can stream without JavaScript.
Client rendering uses an explicit browser entry. It needs no second route table on the server.

## Request and data flow

1. Hono selects the route and runs its middleware. The handler owns authentication, input validation, and data access.
2. The handler returns a Preact tree or a Fetch response. A redirect, file, or error response keeps its status, body, and headers.
3. The page renderer resolves the title, metadata, styles, and status before it sends the first byte.
4. Preact renders the document once. Ordinary components can contain private logic. Only public values that the handler selects can cross into an island.
5. The browser follows anchors and submits forms without a client router. Optional code attaches events to the existing nodes.

Use Hono groups, path parameters, validators, middleware, cookies, redirects, error handlers, and RPC directly.
Chain registrations so `typeof app` retains paths and response types. Share types with `import type`.
Use plain Preact components for nested layouts. Use the URL of the request for locale, path, and query data.
Never assign a request URL to `globalThis.location`. Keep user data, signals, and pending reads local to each request.

Start independent reads together. Reuse the same promise within a request.
Mutations use native forms, typed JSON, or multipart endpoints. Validate the input and the request origin before a sensitive write.
After a successful write, invalidate affected pages and data. A form can redirect with status 303.
The client can enhance that form with Signals. The server must still handle the original submission.

## Prerender and fallback

The build reads explicit route declarations and calls the same Hono handler with a real Request.
The application can enumerate dynamic parameters from local data, a database, or an API.
The route list can include localized pages, paginated pages, and non-HTML responses such as JSON, XML, feeds, and robots.txt.
The build must never crawl private routes by default.

| Unknown path         | Result                                                                                |
| -------------------- | ------------------------------------------------------------------------------------- |
| Closed set           | Return 404 for a parameter outside the set                                            |
| Server fallback      | Run the matching Hono handler                                                         |
| Generate on demand   | Render the first request and store the successful result using the route cache policy |
| Application fallback | Send the configured client shell only inside the application's own path prefix        |

A static export has no live server fallback. Report missing runtime requirements.
Reserve asset paths before writing. Reject traversal, ambiguous encoded paths, duplicate output names, private responses, and redirects without a static representation.
Prerender complete documents. Never store an unfinished stream.
The build report identifies each route, output file, byte count, and error.
Support configurable concurrency, retries, and timeouts. Make link discovery and incremental reuse explicit.
Reuse output only if the route inputs, application, and referenced assets still match.

## Cache contract

Times are in seconds. `revalidate` is the fresh lifetime. `stale` is the additional background refresh window.
`staleIfError` starts at the end of the fresh lifetime. `browser` sets browser freshness independently.

| State                           | Required result                                         |
| ------------------------------- | ------------------------------------------------------- |
| Missing                         | Wait for the first successful generation                |
| Fresh                           | Reuse the stored value                                  |
| Stale within the refresh window | Return the stored value. Start one refresh per key      |
| Beyond the refresh window       | Wait for fresh content                                  |
| Generation failed               | Retain the last success only within the error allowance |
| Invalidated                     | Make the entry stale                                    |
| Purged                          | Discard the entry. A previous refresh cannot restore it |

Cache public GET responses only. Include the origin, path, query, and declared variants in the key.
Separate deployment versions. Bypass shared storage for credentials, cookies, previews, and personalized data.
Exclude errors, redirects, `Set-Cookie`, unsupported variants, and responses marked private or no-store.
A shared CDN may answer before middleware runs. Give private pages their own uncached paths.
Never rely on a handler to filter a previously cached public response for another tenant.

A data cache stores explicit function results. A fragment cache stores public HTML. A response cache stores the complete response.
Use `cacheBypassReason(request)` to explain a request that cannot share a response. Keep cookies, credentials and query values out of diagnostics.
The [Bun examples](cache.md) separate the live clock, cached HTML and a cached public value inside fresh HTML.
Keep browser, CDN, and server lifetimes separate. Invalidate by path or tag after a write.
An application can warm selected public paths and authenticate its own revalidation webhook.

Use HTTP directives for a capable CDN. A standalone server needs a store for incremental static regeneration (ISR).
Provide memory and file storage and an interface for shared stores. The store controls visibility across processes.
A durable page uses a versioned key and an atomic replacement. Static files must not shadow a route that needs regeneration.
Cloudflare Workers Cache starts on the first request. It cannot accept a build-time seed.
Use a stored artifact if the first request needs a prebuilt result that can change later.

## Streaming and partial prerendering

Ordered streaming sends complete sections in document order. A slow section does not delay the head.
The server stops work on cancellation or timeout. A failure before the first byte can change the status.
A late failure keeps the existing status and uses the section fallback. Do not send stack traces to the browser.

Progressive delivery sends placeholders in one main landmark first. A small browser module moves resolved HTML to the correct slot.
Give each slot a stable identity. Keep a useful fallback when scripts fail.
A deferred server fragment can also have its own Hono GET route. A static shell can request that fragment after load.
If a fragment is private, protect the fragment endpoint and exclude its response from the shared cache.
For a JavaScript-free page, compose the static part and request data on the server and stream in order.

## Client behavior

Use native Preact 11 and `@preact/signals`. Do not alias React imports.
Use `hydrate` for existing HTML and `render` for a client-only mount.
The server and browser must start with the same props. Reject functions, cycles, non-finite numbers, and non-JSON objects.
Escape data in its HTML context. Never serialize the request, bindings, closures, or signal instances.

An island owns one DOM root and one instance of its state. The root identifies where Preact may attach handlers.
Preserve input and focus before activation. Keep native links, buttons, and forms usable.
Support load, idle, viewport, media, intent, and explicit activation. Deduplicate module loads and clean up unused observers.
An interaction that starts hydration must act once. Keep a link or form fallback if code fails to load.
For a button that can appear before the browser entry runs, the page can include `IslandClicks` in its head.
It collects plain button clicks until `DOMContentLoaded` and releases them to connected controls in order.
Independent roots need stable, distinct IDs for labels, tabs, dialogs, and native groups. Check two instances on one page.

An anchor can request document prefetch on hover, focus, pointer down, visibility, idle, or load.
A site can opt public URLs into intent prefetch with a predicate. A short hover delay avoids requests when the pointer moves across a list.
Skip external, private, download, modified, and non-HTTP links. Deduplicate work and limit concurrent requests.
Respect reduced data and reduced motion preferences. Keep the browser's history, fragments, focus, and scroll behavior.
Enhanced navigation needs an explicit update target. Preserve the layout outside that target and release its old contents.
If the response or destination cannot be used, follow the original URL.

## Builds and deployment

Bun runs server TSX directly and bundles browser entries as ESM. Hash production assets.
By default entries can split shared dependencies and load dynamic imports on demand. Let the app select which entries need splitting.
The docs use one initial script and one stylesheet per section. Each section can load more code when needed.
Keep the starter and interactive examples in the same split group. Keep unrelated sections independent. See [browser entries](build.md#choose-a-browser-entry).
Only a page with an explicit browser entry needs application JavaScript. The build does not infer hydration from a component's event handlers.
Keep plain CSS available. Tailwind belongs to the showcase and to apps that choose it.
Check the bundle inputs for React, compatibility code, private modules, secrets, and duplicate Preact runtimes.
Keep browser-only imports out of the server entry. Keep build and platform imports out of both application bundles.
Support development reload, production preview, source maps, and configurable build targets.
Serve static assets before the server only for paths the build owns.

The Cloudflare build reads `cloudflare.config.ts` with supported Node.js tooling.
Bun builds the Worker and the browser assets. Cloudflare's output utilities write the versioned directory consumed by `cf deploy --prebuilt`.
Use a local dry run and a local Worker to check the result. Keep deployment and package publication separate.
Check shared cache behavior on a deployed preview when a deployment is authorized.

## Existing docs and acceptance

Use the shared article, sidebar, tabs, file tree, code block and resizable panels from the UI package. Keep prose at a readable width and let examples use the full article.
The [UI registry](../packages/ui/registry.json) maps local component names to files for the installer and Manual tab. It has no role in request routing.

Use `title` and `description` for the page metadata. Buffered and streamed pages use the same document head.
Put [`ThemeScript`](api.md#set-the-theme-before-the-first-paint) immediately after the character encoding in the docs head. Apply the color scheme and canvas background before styles load.
Keep the theme optional in the framework. Serve each example at its own URL so a script in the guide cannot change a zero-script test.

Use the starter and the docs application as the source of the examples. Keep the preview mounted while a reader resizes or hides the tools.
Place the tools on the right when the card is at least 42 rem wide and below the preview on smaller cards. Let readers resize with a pointer or the arrow keys.
Animate the toggle unless the reader prefers reduced motion. The closed panel is inert. Preserve the divider size on reopening.
Render the first example in the guide. Keep a direct link for later previews until the reader approaches the card. Each example controls its own hydration.
Reserve each later card's height. Mount the divider, tools and frame together when the card comes within 128 pixels of the viewport.
Keep a focused fallback link until the reader leaves it. On static hosts, show Source and Config for a missing live endpoint.
Create the header dialogs on first use. Keep each native dialog after it closes so the browser can restore focus. Release the list while the dialog is closed.

| Tab     | Evidence                                                                                                                                                                                    |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Network | List the preview's same-origin documents and data requests under `/examples`. Omit query values and assets. Expand the recorded timing, size and public cache data without another request. |
| Signals | Show this tab only for examples that expose a signal. Show initial public values, bound output and activation. Keep private server data and unrelated form values out of the panel.         |
| Source  | Show the Hono handler and its TSX files. The preparation script finds source ranges in the actual files.                                                                                    |
| Config  | Show the route options, referenced policies and build files. Use a file tree when it fits and a select control in narrow panels.                                                            |

Open Network for navigation, streams and caching. Open Signals for counters and search. For static HTML, lead with Config or Source.
When a static host cannot run an example, show its source and configuration. Omit the live controls and iframe for that example.

| Action                   | State owner                    | Expected change                             | Unaffected sibling                        |
| ------------------------ | ------------------------------ | ------------------------------------------- | ----------------------------------------- |
| Open an accordion        | Browser                        | One native disclosure changes               | Another group                             |
| Select a tab             | Tabs signal                    | Selection, focus, and panel visibility      | Adjacent tab group                        |
| Increment an island      | Local counter signal           | Count text only                             | Second counter and article                |
| Load a deferred fragment | Its slot                       | Replace the fallback once                   | Article and page title                    |
| Refresh a product        | Cache entry for that product   | Replace a successful response               | A different product                       |
| Navigate by keyboard     | Anchor and browser             | Correct URL, heading, and focus             | Controls outside a selected update target |
| Resize or hide the tools | Panel size and sidebar signals | Change available preview space              | Preview document, counter and form draft  |
| Expand a request         | Native disclosure              | Details of the recorded timing              | Preview, form draft and request count     |
| Select a file            | Local file selection           | Update the code, selection and source link  | Open folders and live preview             |
| Change the color mode    | Theme signal                   | Root class, color scheme and pressed choice | Header identity and keyboard focus        |

## Exclusions

Keep React, Flight, custom JSX syntax, compiler actions, and automatic conversion of components into islands out of the project.
Keep routing explicit. Avoid mandatory client routing, provider SDKs, deployment adapters, and custom CSS systems.
Do not cache arbitrary functions implicitly. Do not add an ORM, authentication framework, CMS, or general build plugin system.

## Design references

- [Preact 11 rendering](https://preactjs.com/guide/v11/server-side-rendering/) and [Signals](https://preactjs.com/guide/v11/signals/)
- [Hono typed clients](https://hono.dev/docs/guides/rpc) and [streaming](https://hono.dev/docs/helpers/streaming)
- [Bun browser bundles](https://bun.com/docs/bundler)
- [Astro client directives](https://docs.astro.build/en/reference/directives-reference/) and [server islands](https://docs.astro.build/en/guides/server-islands/)
- [Next.js revalidation](https://nextjs.org/docs/app/getting-started/revalidating)
- [Cloudflare configuration](https://developers.cloudflare.com/cf/projects/cloudflare-config/), [prebuilt output](https://developers.cloudflare.com/cf/projects/), and [cache limits](https://developers.cloudflare.com/workers/cache/limitations/)
