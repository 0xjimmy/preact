import { CodeBlock } from "@0xjimmy/preact/ui";
import { ArticlePage } from "../site/article";
import { Prose, SectionHeading } from "../site/page";

export function BlocksGuide() {
  return (
    <ArticlePage
      title="Using blocks"
      description="A block combines UI components into a complete layout. Choose a layout before you connect it to your routes and data."
      sections={[
        { id: "install", label: "Install a block" },
        { id: "form", label: "Submit a form" },
        { id: "data", label: "Supply rows" },
      ]}
    >
      <Prose>
        <SectionHeading id="install">Install a block</SectionHeading>
        <p>
          Complete the <a href="/components/installation">UI setup</a>. Open <a href="/blocks/all">all blocks</a>, resize a preview and select Code to see its entry file and
          imports. Select Install for the CLI and Manual options.
        </p>
        <CodeBlock wrap mode="terminal" code="bun run preact add login-01" />
        <p>
          The installer writes missing files under <code>src</code>. If you prefer package imports, use <code>Login01</code> from <code>@0xjimmy/preact/ui</code>.
        </p>
        <SectionHeading id="form">Submit a form</SectionHeading>
        <p>
          Give the <a href="/blocks/login">login block</a> an <code>action</code> for a native POST. The button stays disabled until it has an action or a submit handler. Your
          application must supply the endpoint and check the form.
        </p>
        <CodeBlock
          wrap
          label="src/app.tsx"
          code={`import { page } from "@0xjimmy/preact/framework";
import { Login01 } from "./components/blocks/login-01";

app.get("/login", page({ title: "Sign in", styles: [assets.style] },
  () => <Login01 action="/session" brand="Example" />
));`}
        />
        <p>
          Use the <a href="/framework/routing#writes">Hono form example</a> for validation and redirects. If you supply <code>onSubmit</code> instead, attach the handler in a
          browser entry.
        </p>
        <SectionHeading id="data">Supply rows</SectionHeading>
        <p>
          <code>DashboardBlock</code> accepts rows with a name, status and numeric total. Replace the sample rows with your application data. For a sidebar, choose a{" "}
          <a href="/blocks/sidebar">variant</a> and copy its entry file.
        </p>
        <CodeBlock
          wrap
          label="Dashboard.tsx"
          code={`import { DashboardBlock } from "@0xjimmy/preact/ui";

export function Dashboard() {
  return <DashboardBlock rows={[
    { name: "Basic", status: "Paid", total: 120 },
    { name: "Pro", status: "Pending", total: 360 },
  ]} />;
}`}
        />
      </Prose>
    </ArticlePage>
  );
}

export function CreateGuide() {
  return (
    <ArticlePage
      title="Using presets"
      description="Save the design choices from Create and apply them to the first HTML response."
      sections={[
        { id: "preview", label: "Edit and preview" },
        { id: "export", label: "Apply a preset" },
        { id: "reuse", label: "Reuse settings" },
      ]}
    >
      <Prose>
        <SectionHeading id="preview">Edit and preview</SectionHeading>
        <p>
          Open <a href="/create">Create</a>. Choose a base color, style, accent, font and radius. Lock any settings you want to keep before you shuffle. Compare light and dark
          mode, then try the <a href="/create?item=button-example">button example</a>.
        </p>
        <p>
          Use <kbd>R</kbd> to shuffle, <kbd>Shift + R</kbd> to reset and <kbd>D</kbd> to change the color mode. Use the menu to undo or redo a change.
        </p>
        <SectionHeading id="export">Apply a preset</SectionHeading>
        <p>
          Complete the <a href="/components/installation">UI setup</a>. In Get Code, select Theme. Load <code>preset.css</code> after the base theme. Copy the root settings to{" "}
          <code>page()</code> or <code>html()</code>. For a hand-written document, use the exported HTML attributes.
        </p>
        <CodeBlock
          wrap
          label="src/app.tsx"
          code={`import { page } from "@0xjimmy/preact/framework";
import { Button, ThemeScript } from "@0xjimmy/preact/ui";

const root = {
  "data-style": "nova",
  "data-base-color": "stone",
  "data-menu-style": "solid",
  "data-menu-accent": "subtle",
};

app.get("/", page({
  title: "Start", root, head: <ThemeScript />, styles: [assets.style],
}, () => <Button asChild><a href="/about">About</a></Button>));`}
        />
        <p>
          <code>ThemeScript</code> applies the saved color mode before CSS loads. Omit it for a script-free page. See <a href="/components/theming#dark-mode">dark mode</a> for the
          live switch.
        </p>
        <SectionHeading id="reuse">Reuse settings</SectionHeading>
        <p>
          Use Copy preset or download <code>preset.json</code> from Get Code. Use Open Preset to load the JSON again. The file stores editor settings. The page uses only the
          exported CSS and root attributes.
        </p>
      </Prose>
    </ArticlePage>
  );
}
