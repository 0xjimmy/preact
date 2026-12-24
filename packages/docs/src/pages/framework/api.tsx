import { CodeBlock } from "@0xjimmy/preact/ui";

const api = [
  [
    "routes",
    "Route handlers",
    [
      ["page(options?, view)", "Return a Hono GET handler. The view receives the request context and can return Preact content or a Response."],
      ["html(c, content, options?)", "Build a document inside a handler. Use it when the title, status or headers depend on a request."],
      ["staticRoute(plan?)", "Add this middleware before a GET handler to include it in the build. Use params() to list dynamic paths."],
    ],
  ],
  [
    "document",
    "Document options",
    [
      [
        "title, description, lang, head",
        "Set the title, description, language and extra head elements. The language defaults to en. Put ThemeScript first in head when the app has a theme switch.",
      ],
      ["root", "Set dir and data attributes on the html element. Paste the root settings from Create to apply a preset before paint."],
      ["styles, script, nonce", "Pass a list of CSS URLs and an optional module URL. Omit script for server HTML. A request nonce makes the response private."],
      ["prerender", 'For page(), use true for one static path or supply params() with fallback "404", "server" or "generate". Generation needs a public cache policy.'],
      ["cache", "The default response is private. Supply a public policy only when visitors can share the response. Static files keep their host policy."],
    ],
  ],
  [
    "streams",
    "Streaming and islands",
    [
      ["stream(c, sections, options?)", "Yield Preact content from an async generator in reading order. Observe its abort signal. Set timeout in milliseconds."],
      [
        "progressive(c, sections, options)",
        "Give each section an id, fallback and render function. The slots share one main element. Set script to the module that calls activateFragments().",
      ],
      ["Deferred", "Supply a same-origin src and fallback. The fragment endpoint checks access for each request."],
      ["island(name, Component)", "Render with JSON props and an optional when trigger. The default is load. Use clientOnly with a fallback for a browser-only mount."],
      ["IslandClicks", "Place in head to collect early button clicks and replay each one after activation."],
    ],
  ],
  [
    "client",
    "Browser API",
    [
      ["hoverPrefetch()", "Use the first prefetch selector in a data-hover speculation rules script for browsers without native rules. Return a cleanup function when active."],
      ["hydrateIslands(loaders, scope?)", "Map island names to module loaders. The controller can scan, activate, release or dispose roots."],
      [
        "prefetchLinks(options?)",
        "Use data-prefetch on a link or supply an intent predicate. Set hoverDelay in milliseconds. Enhanced navigation needs a target and data-navigate.",
      ],
      [
        "activateFragments(options?)",
        "Resolve progressive and deferred content. A closed details element waits until you open it. Pass the island controller if a fragment can contain an island.",
      ],
    ],
  ],
  [
    "cache",
    "Cache API",
    [
      ["memo(c, key, load)", "Reuse a pending read in one request."],
      [
        "createCache({ version, store })",
        "The default store uses memory. Use data() for a value or response() for Hono middleware. Use invalidate() or purge() with a path or tags.",
      ],
      [
        "revalidate, stale, staleIfError, browser",
        "Set the public lifetime, background refresh window, error window and browser lifetime in seconds. Use tags for invalidation and vary for supported headers.",
      ],
      ["cacheBypassReason(request)", "Check why a request bypasses shared storage. Separately check the response before reuse."],
    ],
  ],
  [
    "build",
    "Build and deployment",
    [
      ["dev(config)", "Serve a local application. Set port and hostname to select the listener."],
      ["build(config)", 'Pass the server entry and a map of browser entries. Use output: "static" for files only. The default hybrid build also writes a Fetch handler.'],
      ["splitting", "Use true for shared chunks, false for standalone scripts, a list of names for selected entries or a list of groups for independent bundles."],
      ["preview(options?)", "Serve the last build with gzip for supported static responses. Use outDir to select another output directory."],
      ["packageCloudflare(root?)", "Run under Node.js after a hybrid build to prepare Cloudflare output. The default root is the current application directory."],
    ],
  ],
] as const;

export function apiGuide() {
  return {
    description: "Use the local server modules in Hono handlers. Import browser and build tools only in their own entry files.",
    sections: api.map(([id, title, entries]) => {
      const entry = id === "client" || id === "cache" || id === "build" ? id : "server";
      const path = entry === "build" ? `./lib/preact/${entry}` : `../lib/preact/${entry}`;
      return [
        id,
        title,
        <>
          <p>
            <code>{path}</code>
            {id === "build" && (
              <>
                {" "}
                exports the Bun tools. Import <code>packageCloudflare</code> separately from <code>./lib/preact/cloudflare/index.mjs</code>.
              </>
            )}
          </p>
          {id === "routes" && (
            <CodeBlock
              wrap
              label="src/app.tsx"
              code={`import { Hono } from "hono";
import { html, page } from "../lib/preact/server";

export default new Hono()
  .get("/", page({ prerender: true }, () => <h1>Home</h1>))
  .get("/hello/:name", (c) => {
    const name = c.req.param("name");
    return html(c, <h1>Hello, {name}</h1>, { title: name });
  });`}
            />
          )}
          <dl class="divide-y border-y">
            {entries.map(([name, info]) => (
              <div key={name} class="grid gap-1 py-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-6">
                <dt class="font-mono text-sm wrap-anywhere">{name}</dt>
                <dd class="text-sm leading-6 text-muted-foreground">{info}</dd>
              </div>
            ))}
          </dl>
          {id === "streams" && (
            <p>
              Compare <a href="/framework/rendering">rendering modes</a> and <a href="/framework/islands">island triggers</a>.
            </p>
          )}
          {id === "cache" && (
            <p>
              Use <a href="/framework/cache">the two clocks</a> to compare page and data caching.
            </p>
          )}
          {id === "build" && (
            <p>
              See the <a href="/framework/build">build configuration</a> and <a href="/framework/deployment">deployment commands</a>.
            </p>
          )}
        </>,
      ] as const;
    }),
  };
}
