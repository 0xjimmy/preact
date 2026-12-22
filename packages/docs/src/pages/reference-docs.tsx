import { useSignal } from "@preact/signals";
import { useLayoutEffect } from "preact/hooks";
import { Button, CodeBlock, theme, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@0xjimmy/preact-ui-components";
import { ArticlePage } from "../site/article";
import { Installation, Prose, SectionHeading } from "../site/page";

export function TypesPage() {
  return (
    <ArticlePage
      title="TypeScript"
      previous={{ href: "/components/theming", label: "Theming" }}
      next={{ href: "/components/gallery", label: "Component gallery" }}
      description="Find the TypeScript types for components, state and themes."
      sections={[
        { id: "component-props", label: "Component props" },
        { id: "reactive-values", label: "Reactive values" },
        { id: "theme", label: "Theme" },
      ]}
    >
      <Prose>
        <SectionHeading id="component-props">Component props</SectionHeading>
        <p>
          Import the props type when the source exports it. To get the props for another component, use Preact's <code>ComponentProps</code>.
        </p>
        <CodeBlock wrap code={'import type { ComponentProps } from "preact";\nimport { Button } from "@/components/ui/button";\n\ntype Props = ComponentProps<typeof Button>;'} />
        <SectionHeading id="reactive-values">Reactive values</SectionHeading>
        <p>
          A reactive prop accepts a value or a read-only signal of that type. Pass a writable signal only when the component needs to update it. Otherwise handle the component
          change event.
        </p>
        <CodeBlock
          wrap
          code={
            'import { useSignal } from "@preact/signals";\nimport { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";\n\nexport function Example() {\n  const tab = useSignal("overview");\n  return (\n    <Tabs value={tab}>\n      <TabsList><TabsTrigger value="overview">Overview</TabsTrigger></TabsList>\n    </Tabs>\n  );\n}'
          }
        />
        <SectionHeading id="theme">Theme</SectionHeading>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Export</TableHead>
              <TableHead>Use</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>ThemeConfig</TableCell>
              <TableCell>Configure the base color, radius and style.</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>ThemeScript</TableCell>
              <TableCell>Place the startup script in the head. It accepts an optional nonce.</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>ThemeMode</TableCell>
              <TableCell>Choose light, dark or system mode.</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Prose>
    </ArticlePage>
  );
}

export function DarkModeSection() {
  return (
    <section>
      <Prose>
        <SectionHeading id="dark-mode">Dark mode</SectionHeading>
        <p>
          Put <code>ThemeScript</code> first in the document head. It reads the saved mode before the browser loads CSS and the main module. If no mode is saved, it uses the system
          preference.
        </p>
        <CodeBlock
          wrap
          label="src/app.tsx"
          code={
            'import { ThemeScript } from "@0xjimmy/preact/ui";\nimport { html } from "@0xjimmy/preact/framework";\n\napp.get("/", (c) => html(c, <Home />, {\n  head: <ThemeScript />,\n  styles: [assets.style],\n  script: assets.client,\n}));'
          }
        />
        <p>
          For a request with a script nonce, pass the same nonce to <code>ThemeScript</code> and <code>html</code>. Omit the script for a page that requires zero JavaScript.
        </p>
        <p>
          Import the writable <code>theme</code> signal and assign <code>"system"</code>, <code>"light"</code>, or <code>"dark"</code> to its value. There is no provider or setter.
        </p>
        <CodeBlock wrap code={'import { theme } from "@0xjimmy/preact/ui";\n\ntheme.value = "dark";\ntheme.value = "system";'} />
        <ThemeChoices />
        <Installation slug="theme" />
        <p>The module applies the mode to the document and syncs other tabs through local storage. Selecting system removes the saved setting and follows the operating system.</p>
      </Prose>
    </section>
  );
}

function ThemeChoices() {
  // The static controls start on System. Match that markup until Preact attaches the buttons.
  const ready = useSignal(false);
  useLayoutEffect(() => {
    ready.value = true;
  }, []);
  const active = ready.value ? theme.value : "system";
  return (
    <div role="group" aria-label="Color mode" class="flex flex-wrap gap-2">
      {(["system", "light", "dark"] as const).map((mode) => (
        <Button
          key={mode}
          type="button"
          variant="outline"
          aria-pressed={active === mode}
          onClick={() => {
            theme.value = mode;
          }}
          class="capitalize aria-pressed:bg-muted"
        >
          {mode}
        </Button>
      ))}
    </div>
  );
}
