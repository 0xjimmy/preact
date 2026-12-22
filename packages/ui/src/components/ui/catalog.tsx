import { useSignal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import { useEffect, useRef } from "preact/hooks";
import { RotateCcw } from "lucide-preact";
import { Button } from "./button";
import { ChevronRight, Search } from "../../lib/icons";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "./input-group";

export type CatalogEntry = {
  slug: string;
  title: string;
  description: string;
  preview: () => ComponentChildren;
  mini?: () => ComponentChildren;
};

function CatalogCard({ entry, path, eager }: { entry: CatalogEntry; path: string; eager: boolean }) {
  const revision = useSignal(0);
  const host = useRef<HTMLDivElement>(null);
  const ready = useSignal(eager);
  useEffect(() => {
    if (ready.peek() || !host.current) return;
    if (typeof IntersectionObserver === "undefined") {
      ready.value = true;
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(item => item.isIntersecting)) {
        ready.value = true;
        observer.disconnect();
      }
    }, { rootMargin: "320px" });
    observer.observe(host.current);
    return () => observer.disconnect();
  }, [ready]);
  const Example = entry.mini ?? entry.preview;
  return (
    <Card class="h-full min-w-0 gap-4 py-4 shadow-none">
      <CardHeader class="gap-2 px-5">
        <CardTitle class="grid min-h-8 grid-cols-[minmax(0,1fr)_1.5rem] items-center gap-2">
          <h2 class="min-w-0">
            <a class="group flex items-center gap-2 rounded-sm focus-visible:outline-ring" href={`${path}/${entry.slug}`}>
              {entry.title}
              <ChevronRight aria-hidden="true" class="size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
            </a>
          </h2>
          {ready.value && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              class="-me-2 text-muted-foreground"
              aria-label={`Restart ${entry.title} preview`}
              title="Restart preview"
              onClick={() => {
                revision.value++;
              }}
            >
              <RotateCcw aria-hidden="true" />
            </Button>
          )}
        </CardTitle>
        <CardDescription>{entry.description}</CardDescription>
      </CardHeader>
      <CardContent class="flex min-w-0 flex-1 px-2 @min-[22rem]/catalog:px-5">
        <div ref={host} data-slot="catalog-preview" class="flex min-h-56 w-full min-w-0 flex-col items-center justify-center gap-3 py-2 text-sm">
          {ready.value && <Example key={revision.value} />}
        </div>
      </CardContent>
    </Card>
  );
}

export function Catalog({ entries, path, label }: { entries: readonly CatalogEntry[]; path: string; label: string }) {
  const query = useSignal("");
  const term = query.value.trim().toLowerCase();
  const matches = entries.filter(entry => entry.title.toLowerCase().includes(term) || entry.slug.includes(term));
  return (
    <section aria-label={label} data-slot="catalog" class="@container/catalog min-w-0">
      <div class="mb-6 flex items-center gap-4">
        <InputGroup class="max-w-sm">
          <InputGroupInput type="search" aria-label={`Filter ${label}`} placeholder={`Filter ${label}…`} value={query} onInput={event => { query.value = event.currentTarget.value; }} />
          <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
        </InputGroup>
        <span role="status" class="ms-auto shrink-0 text-sm tabular-nums text-muted-foreground">{matches.length} of {entries.length}</span>
      </div>
      {matches.length === 0 && <p class="text-sm text-muted-foreground">No matches. Try another name.</p>}
      <ul class="grid grid-cols-1 gap-5 @min-[42rem]/catalog:grid-cols-2">
        {matches.map((entry, index) => (
          <li key={entry.slug} class="min-h-90 min-w-0 [content-visibility:auto] [contain-intrinsic-block-size:auto_none]">
            <CatalogCard entry={entry} path={path} eager={index < 4} />
          </li>
        ))}
      </ul>
    </section>
  );
}
