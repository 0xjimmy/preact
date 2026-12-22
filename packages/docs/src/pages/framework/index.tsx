import { CodeBlock } from "@0xjimmy/preact-ui-components";
import type { ComponentChildren } from "preact";
import examples from "../../../.generated/examples.json";
import { ArticlePage } from "../../site/article";
import { distribution } from "../../site/config";
import { framework } from "../../site/navigation";
import { SectionHeading } from "../../site/page";
import { Example } from "./preview";

function Source({ file }: { file: keyof typeof examples }) {
  return <CodeBlock label={file} code={examples[file].trimEnd()} collapsible collapsedHeight={235} syntaxHighlighting={false} />;
}

type Section = [id: string, title: string, content: ComponentChildren];
type Article = { description: string; sections: Section[] };
const guides: Record<(typeof framework)[number][1], () => Article> = {
  "/docs/framework": () => ({
    description: "Use Hono for HTTP, Preact 11 for HTML and Signals for the parts that change.",
    sections: [
      [
        "start",
        "Run the starter",
        <>
          <p>From this repository, start the example app with Bun 1.5. It uses the same server, components and build as the previews in these guides.</p>
          <CodeBlock mode="terminal" code={"bun install\nbun run --cwd packages/starter dev"} />
          <p>Open the address that Bun prints. Use the counter. Then submit the form with JavaScript disabled. The form still opens a server-rendered greeting.</p>
          <Example path="" title="Preact and Hono starter" />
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
            The following source is the actual starter. The docs mount the same app under <code>/examples</code>. Its default base is the site root.
          </p>
          <Source file="src/app.tsx" />
        </>,
      ],
    ],
  }),
  "/docs/framework/routing": () => ({
    description: "Define a route once. Let Hono infer its parameters, validated input and response.",
    sections: [
      [
        "request",
        "Render a request",
        <>
          <p>
            Use <code>html(c, node, options)</code> inside a native Hono handler for typed parameters and dynamic metadata. Await independent reads together. Keep private values in
            the handler and pass only public props to islands.
          </p>
          <Example path="/live" title="Live server time" live />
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
          <Example path="/search" title="Hydrated topic search" live />
          <Source file="examples/search-api.ts" />
          <Source file="examples/search.tsx" />
        </>,
      ],
      [
        "writes",
        "Handle a form",
        <>
          <p>
            Check the origin and validate a write on the server. The starter sends a 303 response after a valid submission. Invalidate affected keys after a successful data change.
            Redirects and validation errors retain their HTTP status.
          </p>
          <Source file="src/app.tsx" />
        </>,
      ],
    ],
  }),
  "/docs/framework/rendering": () => ({
    description: "Choose when to generate HTML, how to send it and which parts need a browser module.",
    sections: [
      [
        "static",
        "Static HTML",
        <>
          <p>
            Use <code>prerender: true</code> for a public document that changes on the next build. Inspect the response to check for script tags. This page has none.
          </p>
          <Example path="/about" title="Static HTML without scripts" />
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
          <Example path="/stream" title="Ordered stream" live />
        </>,
      ],
      [
        "progressive",
        "Progressive sections",
        <>
          <p>
            The detail arrives before the summary. The browser replaces only the matching placeholder. In the{" "}
            {distribution.staticOnly ? "failure example" : <a href="/examples/progressive?fail=1">failure example</a>} the detail keeps its original text.
          </p>
          <Example path="/progressive" title="Progressive sections" live />
        </>,
      ],
      [
        "partial",
        "Deferred fragments",
        <>
          <p>
            Keep public text in a static shell. Request current data from a separate Hono endpoint. The time appears in the first slot. The protected endpoint returns 401 to
            unsigned visitors, so the second slot keeps the sign-in message.
          </p>
          <Example path="/deferred" title="Live fragments in a static article" live />
          <Source file="examples/streams.tsx" />
          <Source file="examples/fragments.ts" />
        </>,
      ],
      [
        "client",
        "Client rendering",
        <>
          <p>
            Use <code>render</code> for an empty root. Compare the original HTML below with the <a href="/docs/framework/routing#search">hydrated search</a>. Both examples use the
            same component.
          </p>
          <Example path="/client" title="Browser-only search" live />
          <Source file="examples/search-client.tsx" />
        </>,
      ],
    ],
  }),
  "/docs/framework/islands": () => ({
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
          <p>
            Each instance owns its signal and a unique ID. A signal bound directly to an output updates that text. Other counters retain their values. Pass only plain JSON values
            to an island.
          </p>
          <Source file="src/counter.tsx" />
          <Source file="examples/editor.tsx" />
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
            The example also opts into <code>data-navigate</code>. Only the main region changes. Type in the header, follow the link, then go back. Both documents share the same
            styles and browser entry.
          </p>
          <Example path="/articles/one" title="Two articles with a persistent header" />
          <Source file="examples/interactive.ts" />
        </>,
      ],
      [
        "markup",
        "Register the islands",
        <>
          <p>Render matching HTML on the server. Register browser modules by name. Keep a full application root separate from island roots.</p>
          <Source file="examples/pages.tsx" />
        </>,
      ],
    ],
  }),
  "/docs/framework/cache": () => ({
    description: "Regenerate a public response on demand and keep private requests out of shared storage.",
    sections: [
      [
        "fresh",
        "Check freshness",
        <>
          <p>
            This example generates a page on its first request. For ten seconds the timestamp stays the same. A request in the following fifteen seconds starts one refresh and can
            return the earlier response. A later request waits for new HTML.
          </p>
          <Example path="/cached/one" title="On-demand page cache" live />
          <p>
            Inspect the response twice. A local hit carries an Age header. Open the second page to check that its key is independent. Use the live server to test this behavior.
          </p>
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
            The example caches a complete response in memory. Do not place a static file at a URL that must regenerate. A file served first prevents the request from reaching Hono.
          </p>
          <Source file="examples/pages.tsx" />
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
  "/docs/framework/build": () => ({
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
            The guide loads local fonts and preloads the regular face in the head.
          </p>
          <Example path="/article" title="Responsive image and native disclosure" />
          <Source file="examples/article.tsx" />
        </>,
      ],
      [
        "files",
        "Inspect the output",
        <>
          <p>
            Serve only <code>dist/public</code> as static files. The Fetch handler is in <code>dist/server/index.js</code>. The manifest lists page dependencies, file sizes and
            live routes. Optional source maps stay outside the public directory.
          </p>
        </>,
      ],
    ],
  }),
  "/docs/framework/deployment": () => ({
    description: "Use the same Fetch application on Cloudflare, in a Bun process or in a container.",
    sections: [
      [
        "cf",
        "Cloudflare",
        <>
          <p>
            Use Node.js 24 for the Cloudflare tools. Choose a Worker name, then run the local dry run in the starter directory. The commands below do not upload the application.
          </p>
          <Source file="cloudflare.config.ts" />
          <CodeBlock mode="terminal" code={"bun run build:cf\nbun run cf deploy --prebuilt --dry-run"} />
          <p>
            Static assets take precedence. Unmatched requests reach the Worker. Verify edge cache hits, refresh and purge on an authorized preview before you rely on a shared
            cache.
          </p>
        </>,
      ],
      [
        "bun",
        "Bun and containers",
        <>
          <p>Set the host and port for your process. A container build needs a lockfile and an installable framework package.</p>
          <CodeBlock mode="terminal" code={"bun run build\nHOST=127.0.0.1 PORT=3000 bun run preview"} />
          <CodeBlock mode="terminal" code={"docker build -t preact-app .\ndocker run --rm -p 127.0.0.1:3000:3000 preact-app"} />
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
      {...(index + 1 < framework.length && { next: link(framework[index + 1]!) })}
    >
      {sections.map(([id, title, content]) => (
        <section key={id} class="grid min-w-0 gap-4 text-[0.9375rem] leading-7 [&_a]:underline [&_a]:underline-offset-4">
          <SectionHeading id={id}>{title}</SectionHeading>
          {content}
        </section>
      ))}
    </ArticlePage>
  );
}
