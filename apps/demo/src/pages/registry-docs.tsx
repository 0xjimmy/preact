import { computed, useComputed, useSignal } from "@preact/signals";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, CodeBlock, Field, Input, Label } from "@preact-shad/ui";
import { registry } from "@preact-shad/ui/registry";
import { ArticlePage } from "../site/article";
import { Prose, SectionHeading } from "../site/page";

const publicItems = computed(() => registry.filter((item) => item.type !== "lib"));

export function DirectoryPage() {
  const query = useSignal("");
  const matches = useComputed(() => {
    const search = query.value.trim().toLowerCase();
    return publicItems.value.filter((item) => `${item.name} ${item.description}`.toLowerCase().includes(search));
  });
  return (
    <ArticlePage title="Registry directory" description="Find source and styles that the Preact installer can copy.">
      <Field class="max-w-sm"><Label for="registry-search">Find a registry item</Label><Input id="registry-search" type="search" value={query} onInput={(event) => { query.value = event.currentTarget.value; }} /></Field>
      <ul class="mt-6 grid gap-3 sm:grid-cols-2" aria-label="Registry results">
        {matches.value.map((item) => <li key={item.name} ><Card class="gap-3">
          <CardHeader><CardTitle class="flex flex-wrap items-center gap-2">{item.name}<Badge variant="secondary">{item.type}</Badge></CardTitle><CardDescription>{item.description}</CardDescription></CardHeader>
          <CardContent><CodeBlock mode="terminal" code={`preact-shad add ${item.name}`} /></CardContent>
        </Card></li>)}
      </ul>
      {matches.value.length === 0 && <p role="status" class="mt-4 text-sm text-muted-foreground">No items found.</p>}
    </ArticlePage>
  );
}

export function RegistryDocsPage() {
  return (
    <ArticlePage title="Registry" description="Understand how the CLI finds and copies Preact source." sections={[{ id: "items", label: "Registry items" }, { id: "dependencies", label: "Dependencies" }]}>
      <Prose>
        <p>The registry records the files and dependencies for each installer item. Use the <a href="/docs/directory">directory</a> to find items.</p>
        <SectionHeading id="items">Registry items</SectionHeading>
        <p>An item has a name, type, description and list of files. Each file has a path in the source package and a target in the destination project.</p>
        <CodeBlock label="registry.json" code={JSON.stringify({ items: registry.filter((item) => item.name === "button") }, null, 2)} />
        <SectionHeading id="dependencies">Dependencies</SectionHeading>
        <p>List other registry items in <code>registryDependencies</code>. List packages in <code>dependencies</code>. The CLI resolves and copies registry dependencies before the requested item.</p>
        <p>The current CLI uses the packaged registry. It does not install from a third-party registry URL.</p>
      </Prose>
    </ArticlePage>
  );
}
