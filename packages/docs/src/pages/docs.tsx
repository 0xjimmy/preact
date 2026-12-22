import { Button, CodeBlock, PackageManagerTabs } from "@0xjimmy/preact/ui";
import { ArticlePage } from "../site/article";
import { Installation, Page, Prose, SectionHeading } from "../site/page";
import { DarkModeSection } from "./reference-docs";
import { distribution } from "../site/config";

export function InstallationPage() {
  return (
    <ArticlePage
      title="Installation"
      description="Use the UI package in a Preact 11 app or copy individual components into your source tree."
      next={{ href: "/components/theming", label: "Theming" }}
      sections={[
        { id: "new-project", label: "Start an app" },
        { id: "package", label: "Use the package" },
        { id: "components", label: "Copy the source" },
        { id: "setup", label: "Build the CSS" },
      ]}
    >
      <Prose>
        <SectionHeading id="new-project">Start an app</SectionHeading>
        <p>
          The <a href="/framework/getting-started#project">standalone starter</a> includes the framework and UI package. In an existing app, set <code>jsxImportSource</code> to{" "}
          <code>preact</code> and follow one of the two paths below.
        </p>

        <SectionHeading id="package">Use the package</SectionHeading>
        <p>
          If the starter already has the package, skip this command. Otherwise, run <code>bun run pack:local</code> at the repository root and copy <code>dist/preact.tgz</code> to
          your app. Install it there.
        </p>
        <CodeBlock wrap mode="terminal" code="bun add @0xjimmy/preact@file:./preact.tgz" />
        <CodeBlock
          wrap
          label="src/app.tsx"
          code={`import { Button } from "${distribution.packageName}";

export function App() {
  return <Button type="submit">Save</Button>;
}`}
        />
        <p>
          Import the packaged theme once. Tell Tailwind to scan the installed UI for class names. This path assumes the CSS entry is in <code>src</code>.
        </p>
        <CodeBlock wrap label="src/index.css" code={'@import "tailwindcss";\n@import "@0xjimmy/preact/styles/globals.css";\n@source "../node_modules/@0xjimmy/preact/ui";'} />

        <SectionHeading id="components">Copy the source</SectionHeading>
        <p>
          For local files, install any missing dependencies. Select CLI if you installed the package. Otherwise, select Manual to copy each missing file. The installer preserves
          files that already exist.
        </p>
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
