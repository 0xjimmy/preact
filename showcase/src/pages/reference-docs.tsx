import { installCommand, Button, CodeBlock, theme, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@preact-shad/ui";
import { ArticlePage } from "../site/article";
import { Prose, SectionHeading } from "../site/page";

export function TypesPage() {
  return (
    <ArticlePage title="Types" description="Find the TypeScript types for components, state and themes." sections={[{ id: "component-props", label: "Component props" }, { id: "reactive-values", label: "Reactive values" }]}>
      <Prose>
        <SectionHeading id="component-props">Component props</SectionHeading>
        <p>Import the props type when the source exports it. To get the props for another component, use Preact's <code>ComponentProps</code>.</p>
        <CodeBlock code={'import type { ComponentProps } from "preact";\nimport { Button } from "@/components/ui/button";\n\ntype Props = ComponentProps<typeof Button>;'} />
        <SectionHeading id="reactive-values">Reactive values</SectionHeading>
        <p>A reactive prop accepts a value or a read-only signal of that type. Pass a writable signal only when the component needs to update it. Otherwise handle the component change event.</p>
        <CodeBlock code={'import { useSignal } from "@preact/signals";\nimport { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";\n\nexport function Example() {\n  const tab = useSignal("overview");\n  return (\n    <Tabs value={tab} onValueChange={(value) => { tab.value = value; }}>\n      <TabsList><TabsTrigger value="overview">Overview</TabsTrigger></TabsList>\n    </Tabs>\n  );\n}'} />
        <SectionHeading id="theme-and-registry">Theme</SectionHeading>
        <Table>
          <TableHeader><TableRow><TableHead>Type</TableHead><TableHead>Use</TableHead></TableRow></TableHeader>
          <TableBody>
            <TableRow><TableCell>ThemeConfig</TableCell><TableCell>Configure the base color, radius and style.</TableCell></TableRow>
            <TableRow><TableCell>ThemeMode</TableCell><TableCell>Choose light, dark or system mode.</TableCell></TableRow>
          </TableBody>
        </Table>
      </Prose>
    </ArticlePage>
  );
}

export function DarkModePage() {
  return (
    <ArticlePage title="Dark mode" description="Follow the system color mode or save a light or dark preference.">
      <Prose>
        <p>Import the writable <code>theme</code> signal and assign <code>"system"</code>, <code>"light"</code>, or <code>"dark"</code> to its value. There is no provider or setter.</p>
        <CodeBlock code={'import { theme } from "@/components/theme";\n\ntheme.value = "dark";\ntheme.value = "system";'} />
        <div role="group" aria-label="Color mode" class="flex flex-wrap gap-2">
          {(["system", "light", "dark"] as const).map((mode) => (
            <Button key={mode} type="button" variant="outline" aria-pressed={theme.value === mode}
              onClick={() => { theme.value = mode; }} class="capitalize">{mode}</Button>
          ))}
        </div>
        <CodeBlock mode="terminal" code={installCommand("theme")} />
        <p>The module applies the mode to the document and syncs other tabs through local storage. Selecting system removes the saved setting and follows the operating system.</p>
      </Prose>
    </ArticlePage>
  );
}

export function RtlPage() {
  return (
    <ArticlePage title="Right-to-left support" description="Set the reading direction and use CSS properties that follow it.">
      <Prose>
        <p>Set <code>dir="rtl"</code> on the document or on a region. Use <a href="/docs/components/base/direction">Direction</a> when a descendant component must read the direction in JavaScript.</p>
        <CodeBlock code={'<main dir="rtl" lang="ar">\n  <p class="text-start">مرحبا</p>\n</main>'} />
        <p>Use logical spacing, alignment and borders. Keep source code left-to-right. Check keyboard order, focus return, menu placement and the order of inline actions in both directions.</p>
      </Prose>
    </ArticlePage>
  );
}

export function ComponentsJsonPage() {
  return (
    <ArticlePage title="Configuration" description="Use your existing Tailwind and TypeScript configuration.">
      <Prose>
        <p>Follow the <a href="/docs/installation/vite">setup guide</a>. The theme lives in your CSS. No installer configuration file is required.</p>
        <CodeBlock label="src/index.css" code={'@import "tailwindcss";\n@import "./styles/globals.css";\n\n:root { --radius: 0.5rem; }'} />
        <p>Copy custom properties after the imports. For a preset, copy the HTML attributes and CSS from Create. Keep local overrides separate from the downloaded files.</p>
        <p>Copied files use relative imports. In examples, replace <code>@/</code> with the relative path to <code>src/</code> if you have no alias.</p>
      </Prose>
    </ArticlePage>
  );
}

export function PackageImportsPage() {
  return (
    <ArticlePage title="Package imports" description="Import copied source from your project.">
      <Prose>
        <p>Your app imports the local file, so you can change the component without waiting for a package release.</p>
        <CodeBlock code={'import { Button } from "@/components/ui/button";'} />
        <p>The examples use <code>@</code> as an optional alias for <code>src</code>. For a monorepo, expose the copied files from your own shared package.</p>
      </Prose>
    </ArticlePage>
  );
}

export function MonorepoPage() {
  return (
    <ArticlePage title="Monorepo" description="Install components in the workspace package that owns the UI.">
      <Prose>
        <p>Run the command from the package that owns the UI.</p>
        <CodeBlock mode="terminal" code={installCommand("button")} />
        <p>Export the copied components from the UI package. Configure Tailwind in each app to scan the UI source if the app builds the shared styles.</p>
      </Prose>
    </ArticlePage>
  );
}

export function JavaScriptPage() {
  return (
    <ArticlePage title="JavaScript" description="Use typed component source in a Preact project.">
      <Prose>
        <p>The downloads contain TypeScript and TSX source. Use a build tool that reads TSX, such as Vite. Your own Preact files can use JSX.</p>
        <CodeBlock label="App.jsx" code={'import { Button } from "@/components/ui/button";\n\nexport function App() {\n  return <Button>Save</Button>;\n}'} />
      </Prose>
    </ArticlePage>
  );
}

export function ChangelogPage() {
  return (
    <ArticlePage title="Changelog" description="Changes to the Preact catalog and docs." sections={[{ id: "catalog-preview", label: "Catalog preview" }, { id: "editors", label: "Editors" }]}>
      <Prose>
        <SectionHeading id="catalog-preview">Catalog preview</SectionHeading>
        <p>The component catalog and AI Elements have Preact demos and copied source. The AI examples use local fixture data. They do not call a provider.</p>
        <p><a href="/docs/components">View components</a> or <a href="/docs/ai-elements">view AI Elements</a>.</p>
        <SectionHeading id="editors">Editors</SectionHeading>
        <p>Use <a href="/create">Create</a> to export a theme preset. Use <a href="/typeset">Typeset</a> to preview and export typography styles.</p>
      </Prose>
    </ArticlePage>
  );
}

export function SkillsPage() {
  return (
    <ArticlePage title="Skills" description="Give your coding agent the context it needs to work with these Preact components." sections={[{ id: "find-components", label: "Find components" }, { id: "verify", label: "Verify" }]}>
      <Prose>
        <p>Point the agent at your CSS entry file and the component source. The source in your project is the reference for its types and behavior.</p>
        <SectionHeading id="find-components">Find components</SectionHeading>
        <p>Search the <a href="/docs/directory">directory</a> and open the Manual tab on a component page to inspect its files.</p>
        <p>Ask for semantic HTML, Tailwind tokens and the Preact Signals API. Check copied code for dependencies on another framework before you add it.</p>
        <SectionHeading id="verify">Verify</SectionHeading>
        <p>Run your typecheck. Then open the example and check the controls with a pointer and keyboard.</p>
      </Prose>
    </ArticlePage>
  );
}
