import { ArrowRight, Button } from "@0xjimmy/preact/ui";
import { aiLinks, componentLinks } from "../site/catalog";
import { navigation, sections } from "../site/navigation";
import { Page, PageHeader } from "../site/page";

const overview = {
  "/framework": "Start a standalone Hono app, choose how to render each route and deploy it.",
  "/components": "Copy only the controls, styles and dependencies your app needs.",
  "/blocks": "Adapt complete layouts for dashboards, sidebars and sign-in forms.",
  "/charts": "Plot typed rows in SVG and compare line, area and bar charts.",
  "/typeset": "Set the type scale and spacing for articles, chat and Markdown.",
  "/create": "Preview a theme, export the CSS and save a preset for later.",
};

export function Directory() {
  return (
    <Page class="max-w-6xl pt-12">
      <PageHeader title="Documentation" description="Clone the standalone Preact and Hono starter, then copy only the UI components you need.">
        <div class="mt-3 flex flex-wrap gap-2">
          <Button asChild>
            <a href="/docs/setup">
              Project setup <ArrowRight aria-hidden="true" class="rtl:rotate-180" />
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href="/docs/structure">Project structure</a>
          </Button>
        </div>
      </PageHeader>
      <div class="grid gap-x-12 sm:grid-cols-2 xl:grid-cols-3">
        {navigation.map(([name, path]) => (
          <section key={path} class="border-t py-7">
            <h2 class="mb-2 text-xl font-semibold tracking-tight">
              <a class="inline-flex items-center gap-2 hover:underline underline-offset-4" href={path}>
                {name} <ArrowRight aria-hidden="true" class="size-4 rtl:rotate-180" />
              </a>
            </h2>
            <p class="max-w-md text-sm leading-6 text-muted-foreground">{overview[path]}</p>
            <ul class="mt-4 grid gap-2 text-sm">
              {sections[path].slice(1).map(([title, href]) => (
                <li key={href}>
                  <a class="inline-block py-0.5 hover:underline underline-offset-4" href={href}>
                    {title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Page>
  );
}

export function ComponentsIndex() {
  return (
    <Page class="max-w-6xl pt-12">
      <PageHeader title="Components" description="Open a component for its examples, source and API. The galleries show every preview together.">
        <div class="mt-3 flex flex-wrap gap-2">
          <Button asChild>
            <a href="/components/installation">Install the UI</a>
          </Button>
          <Button asChild variant="outline">
            <a href="/components/gallery">Preview gallery</a>
          </Button>
        </div>
      </PageHeader>
      {(
        [
          ["UI components", "/components/gallery", componentLinks],
          ["AI Elements", "/components/ai-elements", aiLinks],
        ] as const
      ).map(([title, path, links]) => (
        <section key={path} class="border-t py-6">
          <h2 class="mb-4 text-xl font-semibold tracking-tight">
            <a href={path} class="inline-flex items-center gap-2 hover:underline underline-offset-4">
              {title} <ArrowRight aria-hidden="true" class="size-4 rtl:rotate-180" />
            </a>
          </h2>
          <ul class="columns-2 gap-x-6 text-sm sm:columns-3 xl:columns-4">
            {links.map(([name, href]) => (
              <li key={href} class="break-inside-avoid">
                <a class="block w-fit py-1.5 text-muted-foreground hover:text-foreground hover:underline underline-offset-4 focus-visible:text-foreground" href={href}>
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Page>
  );
}
