import { Button, CodeBlock, PackageManagerTabs, Step, Steps } from "@0xjimmy/preact-ui-components";
import { ArticlePage } from "../site/article";
import { Installation, Page, Prose, SectionHeading } from "../site/page";
import { DarkModeSection } from "./reference-docs";
import { distribution } from "../site/config";

export function InstallationPage() {
  return (
    <ArticlePage
      title="Installation"
      description="Copy the source into your Preact app. You own the files and can edit them directly."
      next={{ href: "/docs/theming", label: "Theming" }}
      sections={[
        { id: "new-project", label: "New project" },
        { id: "setup", label: "Setup" },
        { id: "components", label: "Add components" },
      ]}
    >
      <div class="grid min-w-0 grid-cols-1 gap-4 text-[0.9375rem] leading-7">
        <SectionHeading id="new-project">New project</SectionHeading>
        <p>
          Start with the{" "}
          <a href="/docs/framework" class="underline">
            Bun and Hono starter
          </a>{" "}
          or add the components to an existing Preact app. The starter uses Preact 11 and native Signals.
        </p>
        <CodeBlock mode="terminal" code={"bun install\nbun run --cwd packages/starter dev"} />
        <SectionHeading id="setup">Setup</SectionHeading>
        <Steps>
          <Step>
            Install any missing dependencies. Skip the second command if Tailwind v4 is ready.
            <PackageManagerTabs dependency="preact @preact/signals lucide-preact" />
            <PackageManagerTabs dependency="-D tailwindcss @tailwindcss/cli" />
          </Step>
          <Step>
            Add the theme files. Import the theme once after Tailwind in your CSS entry file.
            <Installation slug="styles" />
            <CodeBlock label="src/index.css" code={'@import "tailwindcss";\n@import "./styles/globals.css";'} />
          </Step>
          <Step>
            Build the stylesheet. Use the result as a style entry in the{" "}
            <a class="underline" href="/docs/framework/build">
              Bun build
            </a>
            .
            <CodeBlock mode="terminal" code={"bunx @tailwindcss/cli -i ./src/index.css -o ./src/style.css --minify"} />
          </Step>
        </Steps>
        <SectionHeading id="components">Add components</SectionHeading>
        <p>
          Open a{" "}
          <a class="underline" href="/docs/components">
            component
          </a>{" "}
          or{" "}
          <a class="underline" href="/docs/ai-elements">
            AI element
          </a>
          . Choose CLI to add the component and its dependencies, or Manual to copy the files yourself. Try Button below.
        </p>
        <Installation slug="button" />
        <p>
          The UI registry is a local list of names and source paths in <code>packages/ui/registry.json</code>. The installer and the Manual tab use the same files. You can also
          import a component from <code>@0xjimmy/preact/ui</code> if you installed the combined package.
        </p>
        <CodeBlock label="src/app.tsx" code={'import { Button } from "./components/ui/button";\n\nexport function App() {\n  return <Button>Save</Button>;\n}'} />
        <p>
          In examples, <code>@/</code> refers to your source directory. Use relative paths if you have no alias. Imports from <code>{distribution.packageName}</code> refer to the
          workspace library.
        </p>
        <p>In a monorepo, copy files into the package that owns the UI. Include its source in the app’s Tailwind scan.</p>
      </div>
    </ArticlePage>
  );
}

export function ThemingPage() {
  return (
    <ArticlePage
      title="Theming"
      description="Use CSS variables to change colors, radius and style."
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
