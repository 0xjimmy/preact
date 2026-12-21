import { Alert, AlertDescription, Button, Card, CardDescription, CardHeader, CardLink, CardTitle, CodeBlock, PackageManagerTabs, Separator, Step, Steps } from "@preact-shad/ui";
import { ArticlePage } from "../site/article";
import { Page, Prose, SectionHeading } from "../site/page";

export function DocsIntroPage() {
  return (
    <ArticlePage title="Introduction" description="A set of accessible Preact components and a way to distribute source code."
      next={{ href: "/docs/installation", label: "Installation" }}
      sections={[
        { id: "open-code", label: "Open Code" }, { id: "composition", label: "Composition" },
        { id: "distribution", label: "Distribution" }, { id: "beautiful-defaults", label: "Beautiful Defaults" },
        { id: "ai-ready", label: "AI-Ready" },
      ]}>
      <Prose>
        <p>Copy components into your project and own the source. Read, change, or extend each file in your project.</p>
        <SectionHeading id="open-code">Open Code</SectionHeading>
        <p>Inspect the entire component implementation. Add the behavior your application needs without waiting for a library release.</p>
        <SectionHeading id="composition">Composition</SectionHeading>
        <p>Build larger UI with small parts. Use native HTML first, Preact Signals for reactive values and Lucide for icons.</p>
        <SectionHeading id="distribution">Distribution</SectionHeading>
        <p>The CLI resolves dependencies and copies source. Use the same commands for components, utility styles and Blocks.</p>
        <CodeBlock mode="terminal" code="preact-shad add button card dialog" />
        <SectionHeading id="beautiful-defaults">Beautiful Defaults</SectionHeading>
        <p>Use Tailwind CSS and semantic theme tokens. Choose a style and preview it in Create before you install.</p>
        <SectionHeading id="ai-ready">AI-Ready</SectionHeading>
        <p>Give your coding agent the local source and typed API. The AI Elements use caller content and events without an AI SDK.</p>
      </Prose>
      <div class="mt-6 flex flex-wrap gap-2">
        <Button asChild><a href="/docs/installation">Installation</a></Button>
        <Button asChild variant="outline"><a href="/docs/components">Components</a></Button>
      </div>
    </ArticlePage>
  );
}

const setupPaths = [
  { id: "use-shadcncreate", label: "Use Create", text: "Build your preset visually and generate a setup command." },
  { id: "use-the-cli", label: "Use the CLI", text: "Scaffold a Preact project directly from the terminal." },
  { id: "existing-project", label: "Existing Project", text: "Add preact-shad to an app you already created." },
] as const;

const createCommands = {
  pnpm: "pnpm create vite my-app --template preact-ts",
  npm: "npm create vite@latest my-app -- --template preact-ts",
  yarn: "yarn create vite my-app --template preact-ts",
  bun: "bun create vite my-app --template preact-ts",
};
const initCommands = {
  pnpm: "pnpm dlx preact-shad init",
  npm: "npx preact-shad init",
  yarn: "yarn dlx preact-shad init",
  bun: "bunx --bun preact-shad init",
};

export function InstallationPage() {
  return (
    <ArticlePage title="Installation" description="How to install dependencies and structure your app."
      previous={{ href: "/docs", label: "Introduction" }} next={{ href: "/docs/components-json", label: "components.json" }}
      sections={[...setupPaths, { id: "choose-your-framework", label: "Choose Your Framework" }]}>
      <div class="grid gap-6 text-[0.9375rem] leading-7">
        <Alert class="min-h-[72px] rounded-2xl border-emerald-500 bg-emerald-50 p-4 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100">
          <AlertDescription class="self-center text-inherit">
            <span><strong>Recommended for new projects.</strong> Use <a href="/create" class="underline underline-offset-2">Create</a> to build a preset and generate a Preact setup command.</span>
          </AlertDescription>
        </Alert>
        <p>Choose the setup that matches your starting point.</p>
        <div class="grid gap-4 sm:grid-cols-3 sm:gap-6">
          {setupPaths.map(({ id, label, text }) => (
            <CardLink href={`#${id}`} key={id} class="min-h-35 gap-0 rounded-[18px] border-0 py-6 shadow-none">
              <CardHeader class="gap-1 px-6">
                <CardTitle class="text-sm leading-5 font-medium">{label}</CardTitle>
                <CardDescription class="leading-[1.65]">{text}</CardDescription>
              </CardHeader>
            </CardLink>
          ))}
        </div>
      </div>
      <div class="grid grid-cols-1 gap-4 text-[0.9375rem] leading-7">
        <SectionHeading id="use-shadcncreate">Use Create</SectionHeading>
        <p>Build a preset, preview the colors and type, then generate a setup command for Preact.</p>
        <Button asChild size="sm" class="w-fit"><a href="/create">Open Create</a></Button>
        <p>Use the generated commands with a new or existing Vite project.</p>

        <SectionHeading id="use-the-cli">Use the CLI</SectionHeading>
        <p>Create a Vite project from the terminal.</p>
        <PackageManagerTabs commands={createCommands} />
        <p>Install dependencies in the new directory. Then run the installer.</p>
        <PackageManagerTabs commands={initCommands} />

        <SectionHeading id="existing-project">Existing Project</SectionHeading>
        <p>Use the Vite guide to add Tailwind, set import aliases and install components in an existing Preact project.</p>

        <SectionHeading id="choose-your-framework">Choose Your Framework</SectionHeading>
        <Card class="w-full max-w-sm rounded-[18px] border-0 bg-muted/55 py-8 shadow-none">
          <CardHeader class="flex items-center justify-between">
            <CardTitle>Vite + Preact</CardTitle>
            <Button asChild size="sm" variant="outline"><a href="/docs/installation/vite">Open guide</a></Button>
          </CardHeader>
        </Card>
        <Separator />
        <Button asChild variant="outline" size="sm" class="w-fit"><a href="/docs/components-json">Next: components.json</a></Button>
      </div>
    </ArticlePage>
  );
}

export function ViteInstallationPage() {
  return (
    <ArticlePage title="Vite" description="Install preact-shad in a Vite + Preact project."
      previous={{ href: "/docs/installation", label: "Installation" }} next={{ href: "/docs/components-json", label: "components.json" }}
      sections={[{ id: "new-project", label: "New Project" }, { id: "existing-project", label: "Existing Project" }, { id: "local-development", label: "Local Development" }]}>
      <div class="grid grid-cols-1 gap-4 text-[0.9375rem] leading-7">
        <SectionHeading id="new-project">New Project</SectionHeading>
        <Steps>
          <Step><strong>Create a Preact project.</strong><PackageManagerTabs commands={createCommands} /></Step>
          <Step><strong>Run the installer.</strong><p>Enter the new project directory and install its dependencies first.</p><PackageManagerTabs commands={initCommands} /></Step>
          <Step><strong>Add a component.</strong><PackageManagerTabs slug="button" /></Step>
        </Steps>
        <SectionHeading id="existing-project">Existing Project</SectionHeading>
        <p>Run init in the project directory. Check the generated Tailwind and import alias changes before you add a component.</p>
        <CodeBlock code={'import { Button } from "@/components/ui/button";\n\nexport function Example() {\n  return <Button>Save</Button>;\n}'} />
        <SectionHeading id="local-development">Local Development</SectionHeading>
        <p>To use the local CLI before publication, build it and run the entry point directly.</p>
        <CodeBlock mode="terminal" code={`pnpm --filter preact-shad build
node packages/cli/dist/index.js init --cwd examples/vite-preact`} />
      </div>
    </ArticlePage>
  );
}

export function ThemingPage() {
  return (
    <ArticlePage title="Theming" description="Use CSS variables to change colors, radius and style."
      sections={[
        { id: "token-convention", label: "Token Convention" }, { id: "theme-tokens", label: "Theme Tokens" },
        { id: "radius-scale", label: "Radius Scale" }, { id: "adding-new-tokens", label: "Adding New Tokens" },
        { id: "base-colors", label: "Base Colors" }, { id: "default-theme-css", label: "Default Theme CSS" },
      ]}>
      <Prose>
        <SectionHeading id="token-convention">Token Convention</SectionHeading>
        <p>Pair each surface token with a foreground token. Use <code>bg-primary</code> with <code>text-primary-foreground</code>.</p>
        <SectionHeading id="theme-tokens">Theme Tokens</SectionHeading>
        <p>The <code>@theme inline</code> rule gives Tailwind access to shared CSS variables. The same Button, Card and Input styles use those tokens.</p>
        <CodeBlock code={`@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
}`} />
        <SectionHeading id="radius-scale">Radius Scale</SectionHeading>
        <p>Set <code>--radius</code> once. The Tailwind radius values derive from it.</p>
        <SectionHeading id="adding-new-tokens">Adding New Tokens</SectionHeading>
        <p>Define a custom property in your base styles. Add its light and dark values when they differ. Map it in <code>@theme inline</code> if you need a Tailwind utility.</p>
        <SectionHeading id="base-colors">Base Colors</SectionHeading>
        <p>Choose Neutral, Stone, Zinc, Mauve, Olive, Mist or Taupe. Use the <a href="/create">Create editor</a> to preview colors and export an installable preset.</p>
        <SectionHeading id="default-theme-css">Default Theme CSS</SectionHeading>
        <p>The installer adds the default tokens to the CSS entry file. Use the <a href="/docs/dark-mode">theme signal</a> to switch the token set.</p>
      </Prose>
    </ArticlePage>
  );
}

export function CliPage() {
  return (
    <ArticlePage title="CLI" description="Use the preact-shad command to set up a project and add components." sections={[{ id: "init", label: "init" }, { id: "add", label: "add" }, { id: "apply", label: "apply" }, { id: "list", label: "list" }, { id: "search", label: "search" }, { id: "view", label: "view" }, { id: "info", label: "info" }, { id: "components-json", label: "components.json" }]}>
      <Prose>
        <SectionHeading id="init">init</SectionHeading>
        <CodeBlock code="preact-shad init [--css src/index.css] [--no-install] [--overwrite]" />
        <p>Writes the config, theme tokens, helpers and Vite setup.</p>
        <SectionHeading id="add">add</SectionHeading>
        <CodeBlock code="preact-shad add <components...> [--no-install] [--overwrite]" />
        <p>Resolves registry dependencies and copies the source files into your project.</p>
        <SectionHeading id="apply">apply</SectionHeading>
        <CodeBlock mode="terminal" code="preact-shad apply preset.json" />
        <p>Apply a preset exported from Create after you run init. The command updates the CSS entry file and the Vite document root.</p>
        <SectionHeading id="list">list</SectionHeading>
        <CodeBlock code="preact-shad list" />
        <SectionHeading id="search">search</SectionHeading>
        <CodeBlock mode="terminal" code="preact-shad search date picker" />
        <p>Search item names and descriptions without copying any files.</p>
        <SectionHeading id="view">view</SectionHeading>
        <CodeBlock mode="terminal" code="preact-shad view button dialog" />
        <p>Read the registry files and direct dependencies for the selected items.</p>
        <SectionHeading id="info">info</SectionHeading>
        <CodeBlock mode="terminal" code="preact-shad info" />
        <p>Print the current project directory and installer config.</p>
        <SectionHeading id="components-json">components.json</SectionHeading>
        <CodeBlock code={'{\n  "style": "vega",\n  "baseColor": "neutral",\n  "css": "src/index.css",\n  "cssVariables": true,\n  "aliases": {\n    "components": "@/components",\n    "ui": "@/components/ui",\n    "lib": "@/lib",\n    "utils": "@/lib/utils"\n  }\n}'} />
      </Prose>
    </ArticlePage>
  );
}

export function NotFoundPage() {
  return (
    <Page class="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <p class="text-sm font-medium text-muted-foreground">404</p>
      <h1 class="text-3xl font-bold tracking-tight">Page not found</h1>
      <p class="max-w-md text-muted-foreground">The page you are looking for does not exist or was moved.</p>
      <Button asChild><a href="/">Go home</a></Button>
    </Page>
  );
}

