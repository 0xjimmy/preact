import { Button, CodeBlock, PackageManagerTabs } from "@0xjimmy/preact/ui";
import { ArticlePage } from "../site/article";
import { bootstrapUi } from "../site/commands";
import { Installation, Page, Prose, SectionHeading } from "../site/page";
import { DarkModeSection } from "./reference-docs";

export function InstallationPage() {
  return (
    <ArticlePage
      title="Installation"
      description="Copy only the UI components, styles and dependencies your Preact 11 app needs."
      next={{ href: "/components/theming", label: "Theming" }}
      sections={[
        { id: "start", label: "Start an app" },
        { id: "bootstrap", label: "Bootstrap an existing app" },
        { id: "components", label: "Copy components" },
        { id: "setup", label: "Build the CSS" },
      ]}
    >
      <Prose>
        <SectionHeading id="start">Start an app</SectionHeading>
        <p>
          The <a href="/docs/setup">standalone starter</a> comes with Preact 11, Hono and <code>scripts/ui.ts</code> pre-wired via <code>bun run add</code>. Skip straight to{" "}
          <a href="#components">Copy components</a> if you started from it.
        </p>

        <SectionHeading id="bootstrap">Bootstrap an existing app</SectionHeading>
        <p>
          There is no UI library package to install. Set <code>jsxImportSource</code> to <code>preact</code> in <code>tsconfig.json</code> and download the single-file copy script
          into your project.
        </p>
        <CodeBlock wrap label="tsconfig.json" code={'{\n  "compilerOptions": {\n    "jsx": "react-jsx",\n    "jsxImportSource": "preact"\n  }\n}'} />
        <CodeBlock wrap mode="terminal" code={bootstrapUi} />
        <p>
          Add <code>"add": "bun scripts/ui.ts add"</code> to <code>package.json</code>, or run <code>bun scripts/ui.ts add &lt;component&gt;</code> directly. The script resolves
          transitive local files, preserves existing edits and reports missing npm dependencies.
        </p>

        <SectionHeading id="components">Copy components</SectionHeading>
        <p>Copy the base theme stylesheet first, then any components you need. Select Manual on any component page to view and copy individual files without running the script.</p>
        <PackageManagerTabs dependency="preact @preact/signals lucide-preact" />
        <Installation slug="styles" />
        <Installation slug="button" />
        <p>
          Use local imports for both the component and the theme. In the examples, <code>@/</code> refers to <code>src/</code>. Use relative paths if you have no alias.
        </p>
        <CodeBlock
          wrap
          label="src/app.tsx"
          code={'import { Button } from "./components/ui/button";\n\nexport function App() {\n  return <Button type="submit">Save</Button>;\n}'}
        />
        <CodeBlock wrap label="src/index.css" code={'@import "tailwindcss";\n@import "./styles/globals.css";'} />

        <SectionHeading id="setup">Build the CSS</SectionHeading>
        <p>If the app already builds Tailwind v4, add the imports to its existing CSS entry. Otherwise, install the CLI and compile the stylesheet. Run it again after changes.</p>
        <PackageManagerTabs dependency="-D tailwindcss @tailwindcss/cli" />
        <CodeBlock wrap mode="terminal" code="bunx --no-install @tailwindcss/cli -i ./src/index.css -o ./src/ui.css --minify" />
        <p>
          For the starter, point the <a href="/framework/build#config">style entry</a> in <code>build.ts</code> at <code>./src/ui.css</code>. Then run <code>bun run build</code>{" "}
          and <code>bun run preview</code>.
        </p>
        <p>
          Browse <a href="/components">all components</a>, try <a href="/components/ai-elements">AI Elements</a> or <a href="/create/docs">apply a preset</a>.
        </p>
      </Prose>
    </ArticlePage>
  );
}

export function ThemingPage() {
  return (
    <ArticlePage
      title="Theming"
      description="Use CSS variables to change colors, radius and style."
      previous={{ href: "/components/installation", label: "Installation" }}
      next={{ href: "/components/types", label: "TypeScript" }}
      sections={[
        { id: "token-convention", label: "Token Convention" },
        { id: "theme-tokens", label: "Theme Tokens" },
        { id: "radius-scale", label: "Radius Scale" },
        { id: "adding-new-tokens", label: "Adding New Tokens" },
        { id: "base-colors", label: "Base Colors" },
        { id: "default-theme-css", label: "Default Theme CSS" },
        { id: "dark-mode", label: "Dark mode" },
      ]}
    >
      <Prose>
        <SectionHeading id="token-convention">Token Convention</SectionHeading>
        <p>
          Pair each surface token with a foreground token. Use <code>bg-primary</code> with <code>text-primary-foreground</code>.
        </p>
        <SectionHeading id="theme-tokens">Theme Tokens</SectionHeading>
        <p>
          The <code>@theme inline</code> rule gives Tailwind access to shared CSS variables. The same Button, Card and Input styles use those tokens.
        </p>
        <CodeBlock
          wrap
          code={`@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
}`}
        />
        <SectionHeading id="radius-scale">Radius Scale</SectionHeading>
        <p>
          Set <code>--radius</code> once. The Tailwind radius values derive from it.
        </p>
        <SectionHeading id="adding-new-tokens">Adding New Tokens</SectionHeading>
        <p>
          Define a custom property in your base styles. Add its light and dark values when they differ. Map it in <code>@theme inline</code> if you need a Tailwind utility.
        </p>
        <SectionHeading id="base-colors">Base Colors</SectionHeading>
        <p>
          Choose Neutral, Stone, Zinc, Mauve, Olive, Mist or Taupe. Use the <a href="/create">Create editor</a> to preview colors and export an installable preset.
        </p>
        <SectionHeading id="default-theme-css">Default Theme CSS</SectionHeading>
        <p>Import the base stylesheet once in your CSS entry file. Add your own overrides after the imports. Use the Theme tab in Create for preset CSS and HTML attributes.</p>
      </Prose>
      <DarkModeSection />
    </ArticlePage>
  );
}

export function NotFoundPage() {
  return (
    <Page class="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <p class="text-sm font-medium text-muted-foreground">404</p>
      <h1 class="text-3xl font-bold tracking-tight">Page not found</h1>
      <p class="max-w-md text-muted-foreground">The page you are looking for does not exist or was moved.</p>
      <Button asChild>
        <a href="/">Go home</a>
      </Button>
    </Page>
  );
}
