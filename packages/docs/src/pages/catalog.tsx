import { Button, Catalog, type CatalogEntry } from "@0xjimmy/preact-ui-components";
import { Page, PageHeader } from "../site/page";

export function CatalogPage({ entries, family }: { entries: readonly CatalogEntry[]; family: "components" | "ai-elements" }) {
  const ai = family === "ai-elements";
  const title = ai ? "AI Elements" : "Component gallery";
  return (
    <Page class="max-w-[92rem] pt-12">
      <PageHeader
        title={title}
        description={
          ai
            ? "Conversation, reasoning and tools built with Preact. Try the examples with local data."
            : "Try the components, then open a title for usage, source files and installation."
        }
      >
        <div class="mt-2 flex flex-wrap gap-2">
          <Button asChild size="sm" variant="outline">
            <a href="/components/installation">Installation</a>
          </Button>
          <Button asChild size="sm" variant="outline">
            <a href="/components">Component index</a>
          </Button>
          <Button asChild size="sm" variant="outline">
            <a href={ai ? "/components/gallery" : "/components/ai-elements"}>{ai ? "UI components" : "AI Elements"}</a>
          </Button>
        </div>
      </PageHeader>
      <Catalog key={family} entries={entries} path={ai ? "/components/ai-elements" : "/components"} label={title} />
      {!ai && (
        <nav aria-label="CSS utilities" class="mt-8 flex flex-wrap gap-4 border-t pt-5 text-sm">
          <h2 class="font-medium">CSS utilities</h2>
          <a href="/components/utils/scroll-fade" class="underline underline-offset-4">
            Scroll Fade
          </a>
          <a href="/components/utils/shimmer" class="underline underline-offset-4">
            Shimmer
          </a>
        </nav>
      )}
    </Page>
  );
}
