import { CodeBlock } from "@0xjimmy/preact/ui";
import agents from "../../.generated/agents.json";
import { ArticlePage } from "../site/article";
import { addUiCommand, bootstrapUi, createProject } from "../site/commands";
import { Prose, SectionHeading } from "../site/page";

export function Setup() {
  return (
    <ArticlePage
      title="Project setup"
      description="Create a standalone Preact 11 and Hono app with Bun, or add copy-only UI components to an existing app."
      previous={{ href: "/docs", label: "Overview" }}
      next={{ href: "/docs/structure", label: "Project structure" }}
      sections={[
        { id: "app", label: "Create an app" },
        { id: "existing", label: "Use an existing app" },
        { id: "workspace", label: "Run this workspace" },
      ]}
    >
      <Prose>
        <SectionHeading id="app">Create an app</SectionHeading>
        <p>
          Download the standalone starter into a new directory. It installs only public npm dependencies and keeps the typed Hono + Preact glue in <code>lib/preact/</code>.
        </p>
        <CodeBlock wrap mode="terminal" code={createProject} />
        <p>
          Edit <code>src/app.tsx</code> for routes and <code>src/client.ts</code> for island activation. Add UI components with <code>{addUiCommand("styles button")}</code>. Run{" "}
          <code>bun run check</code> and <code>bun run preview</code> to test the build, or see <a href="/framework/deployment">Deployment</a> for Bun, static hosting and
          Cloudflare.
        </p>

        <SectionHeading id="existing">Use an existing app</SectionHeading>
        <p>
          There is no UI library package to install. Set Preact as the JSX runtime in <code>tsconfig.json</code>, download the single-file copy script and add only the components
          you need.
        </p>
        <CodeBlock wrap label="tsconfig.json" code={'{\n  "compilerOptions": {\n    "jsx": "react-jsx",\n    "jsxImportSource": "preact"\n  }\n}'} />
        <CodeBlock wrap mode="terminal" code={bootstrapUi + "\nbun scripts/ui.ts add styles button"} />
        <p>
          Follow <a href="/components/installation">UI installation</a> to import the theme CSS and compile Tailwind v4. Every component page also offers a Manual tab with the
          exact files to copy.
        </p>

        <SectionHeading id="workspace">Run this workspace</SectionHeading>
        <p>To contribute or browse every example locally, install the pinned workspace dependencies at the repository root.</p>
        <CodeBlock wrap mode="terminal" code={"bun install --frozen-lockfile\nbun dev"} />
        <p>
          Open <a href="/framework">Framework</a> to read the guides or <a href="/components">Components</a> to inspect the UI. Run <code>PORT=5174 bun run dev:starter</code> in
          another terminal to run the starter alongside the docs.
        </p>
      </Prose>
    </ArticlePage>
  );
}

const modules = [
  ["lib/preact/server", "Return HTML, stream sections and mark static routes in Hono.", "/framework/api#routes"],
  ["lib/preact/client", "Activate islands, load fragments and prefetch links in a browser.", "/framework/islands"],
  ["lib/preact/cache", "Cache public pages or data with explicit freshness limits.", "/framework/cache"],
  ["lib/preact/cache/file", "Save cache entries on disk on a Bun server.", "/framework/cache"],
  ["lib/preact/build", "Start a dev server, build an app or preview the result with Bun.", "/framework/build"],
  ["lib/preact/cloudflare/index.mjs", "Package the build output with Node.js for the cf CLI.", "/framework/deployment"],
  ["scripts/ui.ts", "Copy UI components, styles and transitive files into src/ without overwriting edits.", "/components/installation"],
  ["src/styles/globals.css", "Replaceable Tailwind v4 theme tokens imported by your CSS entry.", "/components/theming"],
] as const;

export function Structure() {
  return (
    <ArticlePage
      title="Project structure"
      description="No framework or UI package to install. Every piece lives as typed source inside your project."
      previous={{ href: "/docs/setup", label: "Project setup" }}
      next={{ href: "/docs/agents", label: "Agents" }}
      sections={[
        { id: "layout", label: "Starter layout" },
        { id: "example", label: "Combine routes and UI" },
      ]}
    >
      <Prose>
        <SectionHeading id="layout">Starter layout</SectionHeading>
        <dl class="divide-y border-y">
          {modules.map(([name, text, href]) => (
            <div key={name} class="grid gap-1 py-3 xl:grid-cols-2">
              <dt>
                <a href={href}>
                  <code class="wrap-anywhere">{name}</code>
                </a>
              </dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <p>
          Keep build, cache store and Cloudflare imports in server or build files. Copy UI components into <code>src/components/ui/</code> so you can inspect or edit them directly.
        </p>

        <SectionHeading id="example">Combine routes and UI</SectionHeading>
        <p>
          After running <code>{addUiCommand("styles button")}</code> and <a href="/components/installation#setup">building the stylesheet</a>, pass its URL to the page. This link
          works without a browser script.
        </p>
        <CodeBlock
          wrap
          label="src/app.tsx"
          code={`import { Hono } from "hono";
import { page } from "../lib/preact/server";
import { Button } from "./components/ui/button";

export default function app(assets: { style: string }) {
  return new Hono().get("/", page({
    title: "Welcome", styles: [assets.style],
  }, () => (
    <Button asChild><a href="https://preactjs.com/">Preact</a></Button>
  )));
}`}
        />
        <p>
          See <a href="/framework">Framework getting started</a> for a counter that activates on interaction and a form that submits to Hono.
        </p>
      </Prose>
    </ArticlePage>
  );
}

export function Agents() {
  return (
    <ArticlePage
      title="AI agents"
      description="Give your coding agent the starter rules and the route you want to change."
      previous={{ href: "/docs/structure", label: "Project structure" }}
      sections={[
        { id: "workflow", label: "Work on a route" },
        { id: "instructions", label: "Starter instructions" },
      ]}
    >
      <Prose>
        <SectionHeading id="workflow">Work on a route</SectionHeading>
        <p>
          Ask the agent to read <code>AGENTS.md</code> at the app root. Use <a href="/llms.txt">llms.txt</a> to find guides and the <a href="/r/index.json">UI registry</a> to check
          component names and dependencies.
        </p>
        <CodeBlock
          wrap
          mode="terminal"
          code={`bun scripts/ui.ts list
${addUiCommand("styles button")}
bun run check`}
        />
        <SectionHeading id="instructions">Starter instructions</SectionHeading>
        <p>New apps include this file. For an existing app, merge these rules with your project instructions.</p>
        <CodeBlock wrap label="AGENTS.md" code={agents} syntaxHighlighting={false} />
      </Prose>
    </ArticlePage>
  );
}
