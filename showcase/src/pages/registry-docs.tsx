import { useComputed, useSignal } from "@preact/signals";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, CodeBlock, Field, Input, Label } from "@preact-shad/ui";
import registry from "../../../ui/registry.json";
import { installCommand } from "@preact-shad/ui";
import { ArticlePage } from "../site/article";
import { Prose, SectionHeading } from "../site/page";


export function DirectoryPage() {
  const query = useSignal("");
  const matches = useComputed(() => {
    const search = query.value.trim().toLowerCase();
    return registry.filter((item) => `${item.name} ${item.description}`.toLowerCase().includes(search));
  });
  return (
    <ArticlePage title="Registry directory" description="Find source and styles that the Preact installer can copy.">
      <Field class="max-w-sm"><Label for="registry-search">Find a registry item</Label><Input id="registry-search" type="search" value={query} onInput={(event) => { query.value = event.currentTarget.value; }} /></Field>
      <ul class="mt-6 grid gap-3 sm:grid-cols-2" aria-label="Registry results">
        {matches.value.map((item) => <li key={item.name} ><Card class="gap-3">
          <CardHeader><CardTitle class="flex flex-wrap items-center gap-2">{item.name}<Badge variant="secondary">{item.file.endsWith(".css") ? "style" : "ui"}</Badge></CardTitle><CardDescription>{item.description}</CardDescription></CardHeader>
          <CardContent><CodeBlock mode="terminal" code={installCommand(item.name)} /></CardContent>
        </Card></li>)}
      </ul>
      {matches.value.length === 0 && <p role="status" class="mt-4 text-sm text-muted-foreground">No items found.</p>}
    </ArticlePage>
  );
}

export function RegistryDocsPage() {
  return (
    <ArticlePage title="Registry" description="Find the source for each download." sections={[{ id: "items", label: "Registry items" }, { id: "dependencies", label: "Dependencies" }]}>
      <Prose>
        <p>The registry lists the entry file for each item. Use the <a href="/docs/directory">directory</a> to find items.</p>
        <SectionHeading id="items">Registry items</SectionHeading>
        <p>Each path is relative to the source directory.</p>
        <CodeBlock label="registry.json" code={JSON.stringify(registry.find((item) => item.name === "button"), null, 2)} />
        <SectionHeading id="dependencies">Dependencies</SectionHeading>
        <p>The build follows local imports and re-exports. The source archive and Manual tab include the same files.</p>
      </Prose>
    </ArticlePage>
  );
}
