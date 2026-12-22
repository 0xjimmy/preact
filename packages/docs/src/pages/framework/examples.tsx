import { ArrowRight, Button } from "@0xjimmy/preact/ui";
import { staticOnly } from "../../site/config";
import { Page, PageHeader } from "../../site/page";
import type { SamplePath } from "./files";

// Index the examples without mounting a preview or importing its source into this entry.
const examples = [
  ["Starter and native form", "", "/getting-started#start", "Build a page with one counter and an HTML form."],
  ["Static HTML", "/about", "/rendering#static", "Read a page with no scripts."],
  ["Responsive image", "/article", "/build#assets", "Resize the page and open the native disclosure."],
  ["Server rendering", "/live", "/routing#request", "Read a new timestamp on every request.", true],
  ["Ordered streaming", "/stream", "/rendering#ordered", "Receive sections in order without browser JavaScript.", true],
  ["Progressive streaming", "/progressive", "/rendering#progressive", "Replace each placeholder when its data arrives.", true],
  ["Deferred fragments", "/deferred", "/rendering#partial", "Request public and protected data from a static page.", true],
  ["Hydrated search", "/search", "/routing#search", "Attach a typed Hono client to the rendered form.", true],
  ["Browser-only search", "/client", "/rendering#client", "Mount the same search in an empty root.", true],
  ["Island activation", "/islands", "/islands#activation", "Compare triggers and edit the draft before activation."],
  ["Prefetch and navigation", "/articles/one", "/islands#links", "Keep a note while you move between articles."],
  ["Page cache and ISR", "/cached/one", "/cache#fresh", "Compare a miss, a hit and a stale response.", true],
  ["Data cache", "/data", "/cache#data", "Reuse a public value inside fresh HTML.", true],
] as const satisfies readonly (readonly [title: string, path: SamplePath, guide: string, description: string, live?: boolean])[];

export function ExampleIndex() {
  return (
    <Page class="max-w-5xl pt-12">
      <PageHeader title="Framework" description="Use Hono routes to return Preact pages. Open a guide for the source and configuration, or run the example directly.">
        <div class="mt-3 flex flex-wrap gap-2">
          <Button asChild>
            <a href="/framework/getting-started">
              Get started <ArrowRight class="rtl:rotate-180" aria-hidden="true" />
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href="/framework/api">API reference</a>
          </Button>
          <Button asChild variant="outline">
            <a href="/framework/deployment">Deploy</a>
          </Button>
        </div>
      </PageHeader>
      <h2 class="mt-4 mb-3 text-xl font-semibold tracking-tight">Examples</h2>
      {staticOnly && <p class="mb-4 text-sm text-muted-foreground">This site uses static files. For live routes, open the guide to read the source and configuration.</p>}
      <ul class="divide-y border-y">
        {examples.map(([name, path, guide, description, live]) => (
          <li key={path} class="flex flex-col items-start gap-x-6 gap-y-2 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div class="grid gap-1">
              <a class="w-fit font-medium underline-offset-4 hover:underline" href={"/framework" + guide}>
                {name}
              </a>
              <p class="text-sm text-muted-foreground">{description}</p>
            </div>
            {staticOnly && live ? (
              <span class="shrink-0 text-xs text-muted-foreground">Requires a server</span>
            ) : (
              <a class="max-w-full shrink-0 break-all rounded-md bg-muted px-2.5 py-1.5 font-mono text-xs underline-offset-4 hover:underline" href={"/examples" + path}>
                /examples{path}
              </a>
            )}
          </li>
        ))}
      </ul>
    </Page>
  );
}
