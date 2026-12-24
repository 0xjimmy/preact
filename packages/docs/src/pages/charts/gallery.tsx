import { ArrowLeft, ArrowRight, Button, CodeBlock, NativeSelect } from "@0xjimmy/preact-ui-components";
import { useSignal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import { useId } from "preact/hooks";
import { ChartReference } from "./reference";
import { ChartSettings, GallerySurface } from "./editor";
import { Page, PageHeader } from "../../site/page";
import { families, type ChartExample, type FamilySlug } from "./contract";

export function installedExample(code: string, slug: FamilySlug) {
  return code
    .replace("import { ChartSurface, ", 'import { ChartSurface } from "@/components/ui/charts/options";\nimport { ')
    .replace("@0xjimmy/preact-ui-components", `@/components/ui/charts/${slug}`);
}

export const descriptions: Record<FamilySlug, string> = {
  trends: "Follow changes over time with lines, steps, areas and forecasts.",
  comparison: "Compare totals, ranks and pairs across groups.",
  targets: "Track gains, losses and progress toward a goal.",
  composition: "Show how individual parts contribute to a whole.",
  distributions: "Inspect the spread, centre and outliers of a sample.",
  relationships: "See how two or more measurements vary together.",
  "time-grids": "Find repeating patterns and compare schedules.",
  flows: "Trace paths, branches and transfers between groups.",
  geography: "Plot locations, routes and direction on a map or compass.",
  markets: "Inspect prices, volume and orders on linked scales.",
  interaction: "Select a range, follow a stream or adjust a threshold.",
  spatial: "Explore depth, contours, waves and polar coordinates.",
  sparklines: "Fit trends and status changes into a table cell or card.",
};

function Readings({ example, slug }: { example: ChartExample; slug: FamilySlug | undefined }) {
  const panel = useSignal<"Data" | "Code" | null>(null);
  const id = useId();
  const { columns, rows } = example.data;
  return (
    <footer class="mt-auto border-t">
      <div class="flex items-center gap-1 p-2">
        {(["Data", "Code"] as const).map((name) => (
          <Button
            key={name}
            type="button"
            variant={panel.value === name ? "secondary" : "ghost"}
            size="sm"
            aria-controls={id}
            aria-expanded={panel.value === name}
            onClick={() => {
              panel.value = panel.peek() === name ? null : name;
            }}
          >
            {name}
          </Button>
        ))}
      </div>
      <div id={id} hidden={!panel.value} class="px-3 pb-3">
        {panel.value === "Data" && (
          <div class="max-h-72 overflow-auto rounded-md border" tabIndex={0} role="region" aria-label={example.title + " data"}>
            <table class="w-full text-start text-sm tabular-nums">
              <caption class="sr-only">{example.title} sample values. A dash indicates a missing value.</caption>
              <thead class="sticky top-0 bg-muted">
                <tr>
                  {columns.map((column, i) => (
                    <th key={i} scope="col" class="px-3 py-2 text-start font-medium">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} class="border-t">
                    {row.map((value, j) => (
                      <td key={j} class="px-3 py-2">
                        {value ?? "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {panel.value === "Code" && (
          <CodeBlock label={example.id + ".tsx"} code={slug ? installedExample(example.code, slug) : example.code} showWrapToggle codeClassName="max-h-80 overflow-auto" />
        )}
      </div>
    </footer>
  );
}

export function ExampleCard({ example, slug }: { example: ChartExample; slug?: FamilySlug }) {
  const version = useSignal(0);
  const Plot = example.render;
  return (
    <article id={example.id} data-chart-example={example.id} class="flex min-w-0 scroll-mt-20 flex-col rounded-xl border bg-card text-card-foreground shadow-xs">
      <header class="p-4 pb-0 sm:p-6 sm:pb-0">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-lg font-semibold tracking-tight">
            <a class="hover:underline underline-offset-4" href={"#" + example.id}>
              {example.title}
            </a>
          </h2>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            class="-me-2 text-muted-foreground"
            aria-label={"Reset " + example.title}
            onClick={() => {
              version.value++;
            }}
          >
            Reset
          </Button>
        </div>
        <p class="mt-1 text-sm leading-5 text-pretty text-muted-foreground">{example.description}</p>
      </header>
      <div class="my-auto min-w-0 p-4 sm:p-6">
        <GallerySurface key={version.value}>
          <Plot />
        </GallerySurface>
      </div>
      <Readings example={example} slug={slug} />
    </article>
  );
}

export function Gallery({ slug, children }: { slug?: FamilySlug; children: ComponentChildren }) {
  const index = families.findIndex(([id]) => id === slug);
  return (
    <Page class="max-w-6xl pb-16">
      {slug && (
        <nav aria-label="Chart families" class="mb-5 flex flex-wrap items-center gap-2">
          <a href="/charts" class="me-auto inline-flex items-center gap-1.5 text-sm font-medium hover:underline underline-offset-4">
            <ArrowLeft aria-hidden="true" class="size-4 rtl:rotate-180" /> All charts
          </a>
          <NativeSelect
            aria-label="Chart family"
            value={slug}
            class="max-w-52"
            onChange={(event) => {
              location.href = "/charts/" + event.currentTarget.value;
            }}
          >
            {families.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </NativeSelect>
        </nav>
      )}
      <div class="flex flex-wrap items-center justify-between gap-x-4">
        <PageHeader
          title={slug ? families[index]![1] : "Charts"}
          description={slug ? descriptions[slug] : "Hover over a chart to inspect its values. Open a family to see all six examples, their data and code."}
        />
        {slug && <CodeBlock mode="terminal" size="sm" class="mb-6 w-full md:w-fit" codeClassName="pe-12" wrap code={`bun run add chart-${slug}`} />}
      </div>
      <ChartSettings slug={slug}>{children}</ChartSettings>
      {slug && (
        <nav aria-label="Adjacent families" class="mt-8 flex justify-between gap-4 border-t pt-5 text-sm font-medium">
          {families.slice(index - 1, index).map(([id, name]) => (
            <a key={id} href={"/charts/" + id} class="inline-flex items-center gap-2 hover:underline underline-offset-4">
              <ArrowLeft class="size-4 rtl:rotate-180" aria-hidden="true" />
              {name}
            </a>
          ))}
          {families.slice(index + 1, index + 2).map(([id, name]) => (
            <a key={id} href={"/charts/" + id} class="ms-auto inline-flex items-center gap-2 text-end hover:underline underline-offset-4">
              {name}
              <ArrowRight class="size-4 rtl:rotate-180" aria-hidden="true" />
            </a>
          ))}
        </nav>
      )}
    </Page>
  );
}

export function ChartFamilyPage({ slug, examples }: { slug: FamilySlug; examples: readonly ChartExample[] }) {
  return (
    <Gallery slug={slug}>
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        <a href="#reference" class="font-medium text-foreground underline underline-offset-4">
          API reference
        </a>
        {["trends", "markets", "interaction"].includes(slug) && <span>Drag an axis to scale it. Focus a plot and scroll or pinch to zoom. Press 0 to reset.</span>}
      </div>
      <div class="grid gap-5 has-[footer_button[aria-expanded=true]]:items-start md:grid-cols-2">
        {examples.map((example) => (
          <ExampleCard key={example.id} example={example} slug={slug} />
        ))}
      </div>
      <section id="reference" aria-label="Chart API" class="scroll-mt-20 space-y-2">
        <ChartReference slug={slug} />
        <details class="rounded-xl border bg-card text-sm">
          <summary class="cursor-pointer px-4 py-3 font-medium">
            Shared settings <code class="ms-2 text-xs text-muted-foreground">ChartSurface</code>
          </summary>
          <div class="grid gap-4 border-t p-4 md:grid-cols-2">
            <div class="space-y-2 text-muted-foreground">
              <p>
                Wrap a chart to share settings across its controls. Pass a value or a signal to each switch. Set <code>motion</code> to false to skip transitions.
              </p>
              <p>
                <code>hover</code> previews a mark. Set <code>tooltip</code> to <code>"fixed"</code> for a corner reading or false to hide it. Return plain text from{" "}
                <code>formatTooltip</code>.
              </p>
              {["trends", "markets", "interaction", "sparklines"].includes(slug) && (
                <p>
                  Set <code>guide</code> to auto, always or off. Auto hides the cursor after inspection.
                </p>
              )}
              {["trends", "markets", "interaction"].includes(slug) && (
                <p>
                  <code>zoom</code> enables pinch and wheel zoom. Enable <code>axisScale</code> for independent axes. Drag or use the arrow keys. Double-click or press 0 to reset.
                </p>
              )}
              {["flows", "composition", "geography", "time-grids", "comparison", "distributions", "relationships"].includes(slug) && (
                <p>
                  <code>selection</code> allows a pinned reading. Move away to restore it. Press Escape to clear it.
                </p>
              )}
              {slug === "time-grids" && (
                <p>
                  Choose cell, row, column or cross for <code>highlight</code>. Set <code>outline</code> to false to hide the cell border.
                </p>
              )}
            </div>
            <CodeBlock
              label="inspection.tsx"
              code={`import { ChartSurface } from "@/components/ui/charts/options";
import type { ComponentChildren } from "preact";

export function Inspect({ children }: { children: ComponentChildren }) {
  return (
    <ChartSurface
      tooltip="fixed"
      formatTooltip={({ label, fields }) =>
        [label, ...fields].join("\\n")
      }
    >
      {children}
    </ChartSurface>
  );
}`}
              wrap
            />
          </div>
        </details>
      </section>
    </Gallery>
  );
}
