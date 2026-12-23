import { CodeBlock } from "@0xjimmy/preact-ui-components";
import type { ComponentChildren } from "preact";
import examples from "../../../.generated/examples.json";
import { ArticlePage } from "../../site/article";
import { staticOnly } from "../../site/config";
import { framework } from "../../site/navigation";
import { SectionHeading } from "../../site/page";
import { apiGuide } from "./api";
import { createProject } from "../../site/commands";
import { Example } from "./preview";

function Source({ file }: { file: keyof typeof examples }) {
  return <CodeBlock label={file} code={examples[file].trimEnd()} collapsible collapsedHeight={235} syntaxHighlighting={false} />;
}

type Section = readonly [id: string, title: string, content: ComponentChildren];
type Article = { description: string; sections: Section[] };
const guides: Record<(typeof framework)[number][1], () => Article> = {
  "/framework/api": apiGuide,
  "/framework": () => ({
    description: "Use Hono for HTTP, Preact 11 for HTML and Signals for the parts that change.",
    sections: [
      [
        "start",
        "Run the starter",
        <>
          <p>
            Create a standalone app with Bun 1.5. The starter bundles typed Hono and Preact glue in <code>lib/preact/</code> with no framework package dependency. See{" "}
            <a href="/docs/setup">Project setup</a> for existing apps and workspace commands.
          </p>
          <CodeBlock mode="terminal" code={createProject} />
          <p>Open the address that Bun prints. Use the counter. Then submit the form with JavaScript disabled. The starter server returns a greeting after a valid submission.</p>
          <Example path="" title="Preact and Hono starter" />
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/client.ts"
            code={`import { hydrateIslands, prefetchLinks } from "../lib/preact/client";

hydrateIslands({ counter: () => import("./counter") });
prefetchLinks();`}
          />
          <p>
            Press <strong>Add one</strong>. Compare the initial value with the live count in <strong>Signals</strong>. The starter uses <code>IslandClicks</code> to keep early
            clicks while the browser entry loads. Drag the divider to resize the preview. Use the panel button to hide the tools.
          </p>
        </>,
      ],
      [
        "files",
        "Choose the entry points",
        <>
          <p>
            The application factory receives the public URLs for a browser entry and a stylesheet. A page without a script needs no client entry. A server-only app can export the
            Hono instance directly.
          </p>
          <Source file="build.ts" />
          <p>
            Set <code>jsxImportSource</code> to <code>preact</code> and use the automatic JSX transform. Keep Hono JSX and React compatibility imports out of the component tree.
          </p>
        </>,
      ],
      [
        "app",
        "Read the application",
        <>
          <p>
            Open <strong>Source</strong> to see the Hono handler and the counter. Choose <code>src/app.tsx</code> for the full application. The docs mount it under{" "}
            <code>/examples</code>. The standalone starter uses the site root. See <a href="/framework/examples">all examples</a>, inspect the{" "}
            <a href="/docs/structure">project structure</a> or check the <a href="/framework/api">API reference</a>.
          </p>
        </>,
      ],
    ],
  }),
  "/framework/routing": () => ({
    description: "Define a route once. Let Hono infer its parameters, validated input and response.",
    sections: [
      [
        "request",
        "Render a request",
        <>
          <p>
            Use <code>html(c, node, options)</code> inside a native Hono handler for typed parameters and dynamic metadata. Await independent reads together. Keep private values in
            the handler and pass only public props to islands. This clock changes on every request. See <a href="/framework/cache">Caching and ISR</a> for the cached clock.
          </p>
          <Example path="/live" title="Live server time" live compact />
          <p>
            In these snippets, <code>app</code> is your Hono instance. Add the routes inside the starter’s <code>createApp</code> function.
          </p>
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/app.tsx"
            code={`import { html } from "../lib/preact/server";

app.get("/live", (c) =>
  html(c, <time>{new Date().toISOString()}</time>, { title: "Server time" }),
);`}
          />
        </>,
      ],
      [
        "search",
        "Use a typed client",
        <>
          <p>
            The server validates the query. The browser imports only the route type, then uses Hono’s client to send the request. Search for <strong>server</strong> or an unknown
            topic. With scripts disabled the same form submits to an HTML endpoint.
          </p>
          <Example path="/search" title="Hydrated topic search" live defer />
          <p>
            For a standalone app, mount the example’s <code>api</code> at the root and import only its type.
          </p>
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/client.ts"
            code={`import { hc } from "hono/client";
import type { api as App } from "./search-api";

const client = hc<App>("/");
const response = await client.api.search.$get({ query: { q: "server" } });
if (response.status === 200) console.log((await response.json()).topics);`}
          />
        </>,
      ],
      [
        "writes",
        "Handle a form",
        <>
          <p>
            Check the origin and validate a write on the server. The starter sends a 303 response after a valid submission. Invalidate affected keys after a successful data change.
            Redirects and validation errors retain their HTTP status. In the server time example, open Source and select <code>POST /hello</code>.
          </p>
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/app.tsx"
            code={`import { validator } from "hono/validator";

app.post("/hello", validator("form", (form, c) => {
  if (c.req.header("Origin") !== new URL(c.req.url).origin) return c.text("Invalid origin", 403);
  const name = form["name"];
  return typeof name === "string" && name.trim() && name.length <= 60
    ? { name: name.trim() } : c.text("Enter a name", 400);
}), (c) => c.redirect("/live?" + new URLSearchParams(c.req.valid("form")), 303));`}
          />
        </>,
      ],
    ],
  }),
  "/framework/rendering": () => ({
    description: "Choose when to generate HTML, how to send it and which parts need a browser module.",
    sections: [
      [
        "static",
        "Static HTML",
        <>
          <p>
            Use <code>prerender: true</code> for a public document that changes on the next build. Open Config to see how the page omits the browser script. In Network, expand a
            request to see its timing and size.
          </p>
          <Example path="/about" title="Static HTML without scripts" />
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/app.tsx"
            code={`import { page } from "../lib/preact/server";

app.get("/about", page({ prerender: true }, () => <h1>About</h1>));
app.get("/posts/:slug", page({
  prerender: { params: () => [{ slug: "one" }], fallback: "server" },
}, (c) => <h1>{c.req.param("slug")}</h1>));`}
          />
        </>,
      ],
      [
        "ordered",
        "Ordered streaming",
        <>
          <p>
            Yield complete Preact sections in reading order. The head arrives first. The second section appears after 600 ms and the final one after 900 ms. The browser needs no
            script.
          </p>
          <Example path="/stream" title="Ordered stream" live defer compact />
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/app.tsx"
            code={`import { stream } from "../lib/preact/server";

app.get("/stream", (c) => stream(c, async function* (signal) {
  yield <h1>Ordered stream</h1>;
  await Bun.sleep(600);
  signal.throwIfAborted();
  yield <p>Second section</p>;
}, { timeout: 4000 }));`}
          />
        </>,
      ],
      [
        "progressive",
        "Progressive sections",
        <>
          <p>
            The detail arrives before the summary. The browser replaces only the matching placeholder. In the{" "}
            {staticOnly ? "failure example" : <a href="/examples/progressive?fail=1">failure example</a>} the detail keeps its original text.
          </p>
          <Example path="/progressive" title="Progressive sections" live defer compact />
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/app.tsx"
            code={`import { progressive } from "../lib/preact/server";

app.get("/progressive", (c) => progressive(c, [
  { id: "summary", fallback: <p>Loading…</p>, render: async () => <h1>Report</h1> },
  { id: "details", fallback: <p>No details</p>, render: async () => <p>Ready</p> },
], { script: assets.client }));`}
          />
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/client.ts"
            code={`import { activateFragments } from "../lib/preact/client";

activateFragments();`}
          />
        </>,
      ],
      [
        "partial",
        "Deferred fragments",
        <>
          <p>
            Keep public text in a static shell. Request current data from a separate Hono endpoint. The time appears in the first slot. Open Check private content to request the
            second slot. Without credentials, the endpoint returns 401 and the sign-in message stays in place.
          </p>
          <Example path="/deferred" title="Live fragments in a static article" live defer />
          <p>
            Use the same <code>activateFragments()</code> entry as the progressive page.
          </p>
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/app.tsx"
            code={`import { Deferred, page } from "../lib/preact/server";

app.get("/deferred", page({ prerender: true, script: assets.client }, () =>
  <Deferred src="/fragment/time" fallback={<a href="/live">Check time</a>} />
));
app.get("/fragment/time", (c) => c.html("<p>" + new Date().toISOString() + "</p>"));`}
          />
        </>,
      ],
      [
        "client",
        "Client rendering",
        <>
          <p>
            Use <code>render</code> for an empty root. Open Source and compare the route with the <a href="/framework/routing#search">hydrated search</a>. Both examples use the
            same component. Only the hydrated version sends the form in the initial HTML.
          </p>
          <Example path="/client" title="Browser-only search" live defer />
          <p>The preview mounts the form directly. To use an island for the same form, register the search component in both files.</p>
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/app.tsx"
            code={`import { island, page } from "../lib/preact/server";
import { Search as SearchForm } from "./search";

const Search = island("search", SearchForm);
app.get("/client", page({ script: assets.client, prerender: true }, () =>
  <Search clientOnly fallback={<a href="/search">HTML form</a>} props={{}} />
));`}
          />
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/client.ts"
            code={`import { hydrateIslands } from "../lib/preact/client";

hydrateIslands({ search: async () => ({ default: (await import("./search")).Search }) });`}
          />
        </>,
      ],
    ],
  }),
  "/framework/islands": () => ({
    description: "Attach events to selected components and keep the rest of the document static.",
    sections: [
      [
        "activation",
        "Choose an activation time",
        <>
          <p>
            The first counter starts on interaction. The next examples use visibility, immediate load, idle time, hover, focus and a media query. The final editor stays inactive
            until you press its button. Edit its draft before activation.
          </p>
          <Example path="/islands" title="Island activation modes" />
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/app.tsx"
            code={`import { island, IslandClicks, page } from "../lib/preact/server";
import Counter from "./counter";

const Count = island("counter", Counter);
app.get("/islands", page({ head: <IslandClicks />, script: assets.client }, () =>
  <Count when="interaction" props={{ id: "total", initial: 0 }} />
));`}
          />
          <p>
            Set <code>when</code> to <code>load</code>, <code>visible</code>, <code>idle</code>, <code>interaction</code>, <code>hover</code>, <code>focus</code>,{" "}
            <code>{"{ media: '(min-width: 30rem)' }"}</code> or <code>manual</code>.
          </p>
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/client.ts"
            code={`import { hydrateIslands } from "../lib/preact/client";

hydrateIslands({ counter: () => import("./counter") });`}
          />
          <p>
            Each instance owns its signal and a unique ID. A signal bound directly to an output updates that text. Other counters retain their values. Pass only plain JSON values
            to an island.
          </p>
        </>,
      ],
      [
        "links",
        "Prefetch a document",
        <>
          <p>
            Set <code>data-prefetch="intent"</code> on a public anchor. Hover, keyboard focus or touch starts the request. A plain anchor keeps native navigation. Reduced-data
            settings disable prefetch.
          </p>
          <p>
            Watch Network as you hover over the link. A fetch for the next article appears before you click. The link uses <code>data-navigate</code>. Type in the header, follow
            the link, then go back. Both documents share the same styles and browser entry.
          </p>
          <p>
            The docs pass a public URL check to <code>prefetchLinks</code>. A hover must last 80 ms. Keyboard focus and touch start immediately. In the production build,{" "}
            <code>staticMaxAge: 30</code> lets the browser reuse a fresh response for 30 seconds. A transfer of zero bytes can indicate a cache hit.
          </p>
          <Example path="/articles/one" title="Two articles with a persistent header" defer />
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/client.ts"
            code={`import { hydrateIslands, prefetchLinks } from "../lib/preact/client";

const islands = hydrateIslands({ counter: () => import("./counter") });
prefetchLinks({ target: "main", islands, hoverDelay: 80 });`}
          />
        </>,
      ],
      [
        "markup",
        "Register the islands",
        <>
          <p>Render matching HTML on the server. Map each island name to a loader. Keep a full application root separate from island roots.</p>
          <Source file="examples/interactive.ts" />
        </>,
      ],
    ],
  }),
  "/framework/cache": () => ({
    description: "Regenerate a public response on demand and keep private requests out of shared storage.",
    sections: [
      [
        "fresh",
        "Check freshness",
        <>
          <p>
            Select <strong>Read again</strong> within ten seconds. A local <strong>Hit</strong> keeps the timestamp. A <strong>Miss</strong> generates a page. During the following
            fifteen seconds, a <strong>Stale</strong> response returns the old page while Bun refreshes it. A later request waits for new HTML.
          </p>
          <Example path="/cached/one" title="On-demand page cache" live />
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/app.tsx"
            code={`import { createCache } from "../lib/preact/cache";
import { page } from "../lib/preact/server";

const cache = createCache({ version: "v1" });
const policy = { revalidate: 10, stale: 15, staleIfError: 60, tags: ["example"] };
app.get("/cached/:item", cache.response(policy, (request) => app.fetch(request)),
  page({ cache: policy }, () => <time>{new Date().toISOString()}</time>),
);`}
          />
          <p>
            A cookie, a hard reload or <strong>Disable cache</strong> in browser tools can cause a <strong>Bypass</strong>. The page explains why. Select{" "}
            <strong>Compare the data cache</strong> to see a public value stay fixed while the server renders new HTML on each request.
          </p>
        </>,
      ],
      [
        "data",
        "Cache a public value",
        <>
          <p>
            Read the page twice within ten seconds. The first timestamp comes from <code>cache.data()</code>. The second changes on each request, even when the page cache is
            disabled.
          </p>
          <Example path="/data" title="Public data inside fresh HTML" live defer compact />
          <p>Reuse the cache instance from the page example.</p>
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/app.tsx"
            code={`import { page } from "../lib/preact/server";

app.get("/data", page(async () => {
  const load = async () => new Date().toISOString();
  const time = await cache.data("public-clock", { revalidate: 10 }, load);
  return <p>Cached {time} · Live {new Date().toISOString()}</p>;
}));`}
          />
        </>,
      ],
      [
        "policy",
        "Choose a store",
        <>
          <p>
            Private pages default to no-store. Public responses can have separate browser and edge lifetimes. A local memory store lasts for one process. A file store can survive a
            restart with one writer. A shared deployment needs a shared store or a capable CDN.
          </p>
          <p>
            Run <code>bun run build</code> and then <code>bun run preview</code> to test one Bun process. Expand the request in Network to compare the local age and CDN policy. Do
            not place a static file at a URL that must regenerate. A file served first prevents the request from reaching Hono.
          </p>
        </>,
      ],
      [
        "writes",
        "After a write",
        <>
          <p>
            Invalidate a path or a set of tags to mark earlier data stale. Purge an entry to remove it. Authenticate a revalidation endpoint and choose its targets on the server.
          </p>
          <CodeBlock code={'await cache.invalidate({ tags: ["example"] });\nawait cache.purge({ path: "/examples/cached/one" });'} />
        </>,
      ],
    ],
  }),
  "/framework/build": () => ({
    description: "Build explicit browser modules, generate public files and bundle the same Hono application for live requests.",
    sections: [
      [
        "config",
        "Start with the entry map",
        <>
          <p>Run these commands in the starter directory. Use Bun’s watch mode for server edits. The local preview serves the production files and handler.</p>
          <CodeBlock mode="terminal" code={"bun run check\nbun run preview"} />
          <Source file="build.ts" />
          <Source file="dev.ts" />
          <p>
            Bun can share code and load dynamic imports on demand. Use <code>splitting: false</code> to keep each entry in one script. Group entries that share a runtime with{" "}
            <code>splitting: [["client", "interactive"], ["gallery"]]</code>. The gallery can load more examples without adding requests to the starter.
          </p>
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="build.ts"
            code={`import { build } from "./lib/preact/build";

await build({
  entry: "./src/app.tsx",
  entries: { client: "./src/client.ts", style: "./src/style.css", interactive: "./src/interactive.ts", gallery: "./src/gallery.ts" },
  splitting: [["client", "interactive"], ["gallery"]],
});`}
          />
          <p>
            A route without a <code>script</code> option sends no application JavaScript. A guide hydrates its navigation and controls. Each preview has its own document and loads
            only the modules its route selects. Scroll to a later example to load its preview.
          </p>
        </>,
      ],
      [
        "paths",
        "Select public paths",
        <>
          <p>
            Use <code>staticRoute()</code> before a Hono handler or set <code>prerender</code> on a page. For dynamic paths, return decoded parameters from <code>params()</code>.
            Choose 404, server rendering or generation on demand for unlisted values.
          </p>
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/app.tsx"
            code={`import { staticRoute } from "../lib/preact/server";

app.get("/articles/:slug", staticRoute({
  params: () => [{ slug: "one" }, { slug: "two" }],
  fallback: "server",
}), (c) => c.text(c.req.param("slug")));`}
          />
          <p>
            Use <code>include</code> and <code>exclude</code> to narrow the list. Set <code>concurrency</code>, <code>timeout</code> and <code>retries</code> for builds with remote
            data. A static export lists routes that require a server.
          </p>
        </>,
      ],
      [
        "assets",
        "Use browser features",
        <>
          <p>
            Use a native picture element to select a source for a narrow screen. Set the dimensions to reserve space. This example uses a disclosure that works without JavaScript.
            The guide preloads its text and code fonts in the head. Both files are local.
          </p>
          <Example path="/article" title="Responsive image and native disclosure" defer />
          <CodeBlock
            wrap
            syntaxHighlighting={false}
            label="src/app.tsx"
            code={`import { page } from "../lib/preact/server";

app.get("/article", page({ prerender: true }, () => (
  <main>
    <picture>
      <source media="(max-width: 30rem)" srcSet="/small.jpg" />
      <img src="/office.jpg" width={320} height={214} alt="Office interior" />
    </picture>
    <details><summary>How does this work?</summary>The browser selects the image.</details>
  </main>
)));`}
          />
        </>,
      ],
      [
        "files",
        "Inspect the output",
        <>
          <p>
            Serve only <code>dist/public</code> as static files. The Fetch handler is in <code>dist/server/index.js</code>. The manifest lists page dependencies, file sizes and
            live routes. Bun preview uses precompressed files in <code>dist/gzip</code> when the browser accepts gzip. Live streams go directly to the browser.
          </p>
          <p>The docs build compiles one Tailwind stylesheet per section from the source files that contribute to its bundles. It includes styles for controls that open later.</p>
        </>,
      ],
    ],
  }),
  "/framework/deployment": () => ({
    description: "Use the same Fetch application on Cloudflare, in a Bun process or in a container.",
    sections: [
      [
        "cf",
        "Cloudflare",
        <>
          <ul class="list-disc ps-5">
            <li>
              <strong>Bun</strong> serves files and live routes in one process.
            </li>
            <li>
              <strong>Fetch hosts</strong> need a static file service and the server entry.
            </li>
            <li>
              <strong>Static hosts</strong> serve only the files from <code>bun run build:static</code>.
            </li>
            <li>
              <strong>Cloudflare</strong> serves assets first and sends other requests to a Worker.
            </li>
          </ul>
          <p>
            Use Node.js 24 for the Cloudflare tools. Choose a Worker name, then run the local dry run in the starter directory. The commands below do not upload the application.
          </p>
          <Source file="cloudflare.config.ts" />
          <CodeBlock mode="terminal" code={"bun run build:cf\nbun run cf deploy --prebuilt --dry-run"} />
          <p>
            Static files take precedence. Other requests reach the Worker. To publish, sign in to the target account and run <code>bun run cf deploy --prebuilt</code> from the same
            directory. Check a static URL, a live URL and a missing path. Verify cache hits, refresh and purge on the deployed preview.
          </p>
        </>,
      ],
      [
        "bun",
        "Bun and containers",
        <>
          <p>
            Run these commands in the <a href="/docs/setup#app">standalone app</a>. Set the host and port for Bun. For a container, keep the lockfile in the build context.
          </p>
          <CodeBlock mode="terminal" code={"bun run build\nHOST=127.0.0.1 PORT=3000 bun run preview"} />
          <CodeBlock mode="terminal" code={"docker build -t preact-app .\ndocker run --rm -p 127.0.0.1:3000:3000 preact-app"} />
          <p>
            On another Fetch host, serve files from <code>dist/public</code> first. Forward all other requests to the default export in <code>dist/server/index.js</code> with{" "}
            <code>app.fetch(request)</code>.
          </p>
        </>,
      ],
      [
        "static",
        "Static hosting",
        <>
          <p>
            Run <code>bun run build:static</code> and publish only <code>dist/public</code> to a static host. The guides and public examples are files. Live data, POST requests and
            regeneration require the Fetch handler.
          </p>
        </>,
      ],
    ],
  }),
};

export function FrameworkPage({ path }: { path: keyof typeof guides }) {
  const index = framework.findIndex(([, href]) => href === path);
  const { description, sections } = guides[path]();
  const link = (item: (typeof framework)[number]) => ({ label: item[0], href: item[1] });
  return (
    <ArticlePage
      title={framework[index]![0]}
      description={description}
      sections={sections.map(([id, label]) => ({ id, label }))}
      {...(index > 0 && { previous: link(framework[index - 1]!) })}
      {...(index + 1 < framework.length ? { next: link(framework[index + 1]!) } : { next: { label: "Examples", href: "/framework/examples" } })}
    >
      {sections.map(([id, title, content]) => (
        <section key={id} class="grid min-w-0 grid-cols-1 gap-4 text-[0.9375rem] leading-7 [&>p_a]:underline [&>p_a]:underline-offset-4">
          <SectionHeading id={id}>{title}</SectionHeading>
          {content}
        </section>
      ))}
    </ArticlePage>
  );
}
