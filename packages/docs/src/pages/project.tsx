import { CodeBlock } from "@0xjimmy/preact/ui";
import { ArticlePage } from "../site/article";
import { createProject } from "../site/commands";
import { Prose, SectionHeading } from "../site/page";

export function Setup() {
  return (
    <ArticlePage
      title="Project setup"
      description="Use Bun 1.5 and Preact 11. Start with the local examples or create an app in its own directory."
      previous={{ href: "/docs", label: "Overview" }}
      next={{ href: "/docs/packages", label: "Package exports" }}
      sections={[
        { id: "workspace", label: "Run the examples" },
        { id: "app", label: "Create an app" },
        { id: "existing", label: "Use an existing app" },
      ]}
    >
      <Prose>
        <SectionHeading id="workspace">Run the examples</SectionHeading>
        <p>From the repository root, install the pinned dependencies and start this site.</p>
        <CodeBlock wrap mode="terminal" code={"bun install --frozen-lockfile\nbun dev"} />
        <p>
          Open <a href="/framework">Framework</a> to try a route in the browser. Open <a href="/components">Components</a> to try a control. To run the standalone starter at the
          same time, use <code>PORT=5174 bun run dev:starter</code> in another terminal.
        </p>
        <SectionHeading id="app">Create an app</SectionHeading>
        <p>Use a new directory. These commands build the private package, copy the starter and install the local archive. Stop the docs server first if it is using port 5173.</p>
        <CodeBlock wrap mode="terminal" code={createProject} />
        <p>
          Edit <code>src/app.tsx</code> for routes and <code>src/client.ts</code> for island activation. Run <code>bun run check</code> and <code>bun run preview</code> to test the
          build. See <a href="/framework/deployment">Deployment</a> for Bun, static hosting and Cloudflare.
        </p>
        <SectionHeading id="existing">Use an existing app</SectionHeading>
        <p>
          Copy <code>dist/preact.tgz</code> from <code>bun run pack:local</code> to the app root. Install the package and select Preact as the JSX runtime. Keep your existing
          compiler options.
        </p>
        <CodeBlock wrap mode="terminal" code="bun add @0xjimmy/preact@file:./preact.tgz" />
        <CodeBlock wrap label="tsconfig.json" code={'{\n  "compilerOptions": {\n    "jsx": "react-jsx",\n    "jsxImportSource": "preact"\n  }\n}'} />
        <p>
          Choose the <a href="/docs/packages">imports</a> for your app. Follow <a href="/components/installation">UI installation</a> to load the theme and compile Tailwind CSS.
        </p>
      </Prose>
    </ArticlePage>
  );
}

const entries = [
  ["framework", "Return HTML, stream sections and mark static routes in Hono.", "/framework/api"],
  ["client", "Activate islands, load fragments and prefetch links in a browser.", "/framework/islands"],
  ["cache", "Cache public pages or data. Choose a store and set freshness limits.", "/framework/cache"],
  ["cache/file", "Save cache entries on disk on a Bun server.", "/framework/cache"],
  ["build", "Start a dev server, build an app or preview the result with Bun.", "/framework/build"],
  ["cloudflare", "Package the build output with Node.js 24 for the cf CLI.", "/framework/deployment"],
  ["ui", "Import Preact components, Signals and theme controls.", "/components"],
  ["styles/globals.css", "Import the base theme in the app stylesheet.", "/components/installation#package"],
] as const;

export function Packages() {
  return (
    <ArticlePage
      title="Package exports"
      description="Install @0xjimmy/preact once. Each entry point has a different job."
      previous={{ href: "/docs/setup", label: "Project setup" }}
      sections={[
        { id: "imports", label: "Choose an import" },
        { id: "example", label: "Combine framework and UI" },
      ]}
    >
      <Prose>
        <SectionHeading id="imports">Choose an import</SectionHeading>
        <dl class="divide-y border-y">
          {entries.map(([name, text, href]) => (
            <div key={name} class="grid gap-1 py-3 xl:grid-cols-2">
              <dt>
                <a href={href}>
                  <code class="wrap-anywhere">@0xjimmy/preact/{name}</code>
                </a>
              </dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <p>
          The <code>/server</code> entry also exports the framework API. Keep the build, cache store and Cloudflare imports in server or build files.
        </p>
        <SectionHeading id="example">Combine framework and UI</SectionHeading>
        <p>
          After <a href="/components/installation#setup">building the stylesheet</a>, pass its URL to the page. This link works without a browser script.
        </p>
        <CodeBlock
          wrap
          label="src/app.tsx"
          code={`import { Hono } from "hono";
import { page } from "@0xjimmy/preact/framework";
import { Button } from "@0xjimmy/preact/ui";

export default function app(assets: { style: string }) {
  return new Hono().get("/", page({
    title: "Welcome", styles: [assets.style],
  }, () => (
    <Button asChild><a href="https://preactjs.com/">Preact</a></Button>
  )));
}`}
        />
        <p>
          See the <a href="/framework/getting-started">starter</a> for a counter that activates on interaction and a form that submits to Hono.
        </p>
      </Prose>
    </ArticlePage>
  );
}
