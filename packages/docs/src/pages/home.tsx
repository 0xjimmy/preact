import { ArrowRight, Button, CodeBlock } from "@0xjimmy/preact/ui";
import { createProject } from "../site/commands";

const route = `import { Hono } from "hono";
import { page } from "../lib/preact/server";

export default new Hono().get("/",
  page({ prerender: true }, () => (
    <main>Hello from Preact</main>
  )),
);`;

const topics = [
  ["Prerender with 0 KB JS", "/framework/rendering#static", "page({ prerender: true })"],
  ["Live SSR and streaming", "/framework/rendering#ordered", "stream() · progressive()"],
  ["Selective islands and prefetch", "/framework/islands", "island() · prefetchLinks()"],
  ["Edge ISR and SWR cache", "/framework/cache", "createCache()"],
  ["Tree-shaking builds", "/framework/build", 'splitting: [["starter", "interactive"]]'],
  ["Copy-only Tailwind v4 UI", "/docs/setup", "bun run add styles button"],
] as const;

export function HomePage() {
  return (
    <div class="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
      <section class="grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-2 lg:gap-12 lg:py-20">
        <div class="flex min-w-0 flex-col items-start gap-5">
          <p class="font-mono text-sm text-muted-foreground">preact · hono · bun</p>
          <h1 class="text-4xl leading-[1.07] font-semibold tracking-tighter sm:text-5xl xl:text-6xl">Preact and Hono</h1>
          <p class="max-w-lg text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
            Write typed routes with Hono and render HTML with Preact 11. Own the local server glue and copy only the UI components you need.
          </p>
          <div class="flex flex-wrap gap-2">
            <Button asChild>
              <a href="/docs/setup">
                Get started <ArrowRight class="rtl:rotate-180" aria-hidden="true" />
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href="/framework/examples">View examples</a>
            </Button>
          </div>
        </div>
        <div class="grid min-w-0 gap-3">
          <CodeBlock wrap label="src/app.tsx" code={route} />
          <CodeBlock wrap mode="terminal" label="Create a standalone app" code={createProject} />
        </div>
      </section>
      <h2 class="pb-3 text-xl font-semibold tracking-tight">TL;DR</h2>
      <nav class="grid border-y sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3" aria-label="Framework guides">
        {topics.map(([label, href, description]) => (
          <a key={href} class="group flex flex-col gap-1 border-b py-5 last:border-b-0 sm:border-0" href={href}>
            <span class="flex items-center gap-2 font-medium group-hover:underline group-hover:underline-offset-4">
              {label} <ArrowRight class="size-4 rtl:rotate-180" aria-hidden="true" />
            </span>
            <code class="text-sm wrap-anywhere text-muted-foreground">{description}</code>
          </a>
        ))}
      </nav>
      <section class="flex flex-wrap items-end justify-between gap-5 pt-12 pb-6 lg:pt-16">
        <div class="grid gap-2">
          <h2 class="text-3xl font-semibold tracking-tight">UI components</h2>
          <p class="max-w-xl leading-relaxed text-muted-foreground">
            Copy only the controls you need into <code class="text-sm text-foreground">src/components/ui</code> with one script. Try the controls in the gallery.
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <Button asChild>
            <a href="/components/gallery">Open gallery</a>
          </Button>
          <Button asChild variant="outline">
            <a href="/blocks">View blocks</a>
          </Button>
        </div>
      </section>
    </div>
  );
}
