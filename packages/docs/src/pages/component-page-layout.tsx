import type { ComponentChildren } from "preact";
import {
  Button,
  ChevronLeft,
  ChevronRight,
  DocsArticle,
  DocsPageActions,
  DocsTableOfContents,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@0xjimmy/preact-ui-components";
import { createContext } from "preact";
import { useContext } from "preact/hooks";
import { Installation, PageHeader, Preview, SectionHeading } from "../site/page";

type Collection = { entries: readonly { title: string; slug: string }[]; path: string; prefix: string };
// Each catalog provides its own links. Detail modules can load without importing their parent registry.
export const CatalogLinks = createContext<Collection>({ entries: [], path: "/docs/components", prefix: "" });

export type ComponentPageLayoutProps = {
  collection?: Collection;
  slug: string;
  title: string;
  description: string;
  sections: readonly string[];
  sectionIdOverrides?: Readonly<Record<string, string>> | undefined;
  previewCode: string;
  preview: ComponentChildren;
  children: ComponentChildren;
};

export function ComponentPageLayout({ collection: links, slug, title, description, sections, sectionIdOverrides, previewCode, preview, children }: ComponentPageLayoutProps) {
  const catalog = useContext(CatalogLinks);
  const collection = links ?? catalog;
  return (
    <DocsArticle className="component-doc" outline={<OnThisPage sections={sections} sectionIdOverrides={sectionIdOverrides} />}>
      <div class="relative">
        <PageHeader title={title} description={description} />
        <ComponentPageActions collection={collection} slug={slug} />
      </div>
      <Preview code={previewCode} minHeight="min-h-72" className="mb-12">
        {preview}
      </Preview>
      <SectionHeading id="installation">Installation</SectionHeading>
      <div class="mt-6">
        <Installation slug={collection.prefix + slug} />
      </div>
      {children}
      <PagePagination collection={collection} slug={slug} />
    </DocsArticle>
  );
}

export function PagePagination({ slug, collection: links }: { slug: string; collection?: Collection }) {
  const catalog = useContext(CatalogLinks);
  const collection = links ?? catalog;
  const index = collection.entries.findIndex((doc) => doc.slug === slug);
  const previous = collection.entries[index - 1];
  const next = collection.entries[index + 1];
  return (
    <nav aria-label="Adjacent component pages" class="mt-12 flex items-center justify-between border-t pt-4">
      {previous !== undefined ? (
        <Button variant="secondary" size="sm" asChild>
          <a href={`${collection.path}/${previous.slug}`}>
            <ChevronLeft /> {previous.title}
          </a>
        </Button>
      ) : (
        <span />
      )}
      {next !== undefined ? (
        <Button variant="secondary" size="sm" asChild>
          <a href={`${collection.path}/${next.slug}`}>
            {next.title} <ChevronRight />
          </a>
        </Button>
      ) : (
        <span />
      )}
    </nav>
  );
}

export function ApiSection({ id, title, description, rows }: { id: string; title: string; description: string; rows: readonly (readonly [string, string, string])[] }) {
  const afterTitle = description.startsWith(`The ${title}`) ? description.slice(title.length + 4) : description;
  return (
    <section aria-labelledby={id} class="mt-6">
      <h3 id={id} class="mt-[16.875px] text-[16.875px] leading-[24.46875px] font-semibold tracking-tight">
        {title}
      </h3>
      <p class="max-w-full pt-2 text-base leading-6 text-muted-foreground md:max-w-[80%]">
        The <code class="rounded bg-muted px-1 py-0.5 text-[0.85em]">{title}</code>
        {afterTitle}
      </p>
      <div class="mt-3">
        <Table class="border-collapse text-[15px] leading-[22.5px]">
          <TableHeader>
            <TableRow>
              {["Prop", "Type", "Default"].map((heading) => (
                <TableHead key={heading} class="h-auto px-0 py-[9.75px] pe-4">
                  {heading}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row[0]}>
                {row.map((cell, index) => (
                  <TableCell class="px-0 py-[11.25px] pe-4 whitespace-normal" key={`${row[0]}-${index}`}>
                    {cell === "-" ? cell : <code class="rounded bg-muted px-1 py-0.5 text-[0.85em]">{cell}</code>}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}

export function OnThisPage({ sections, sectionIdOverrides }: Pick<ComponentPageLayoutProps, "sections" | "sectionIdOverrides">) {
  const api = sections.indexOf("API Reference");
  const items = sections.map((label, index) => ({ id: sectionIdOverrides?.[label] ?? label.toLowerCase().replaceAll(" ", "-"), label, nested: api >= 0 && index > api }));
  return (
    <DocsTableOfContents
      items={items}
      className="sticky top-20 hidden h-fit max-h-[calc(100dvh-6rem)] overflow-y-auto scrollbar-none min-[900px]:block xl:fixed xl:end-8 xl:top-24 xl:z-20 xl:w-60 xl:px-6"
    />
  );
}

function pageMarkdown() {
  return [...(document.querySelector("main article")?.querySelectorAll("h1, h2, h3, p, pre, li") ?? [])]
    .map((element) => {
      const content = element.textContent?.trim() ?? "";
      if (content.length === 0) return "";
      const level = element.tagName === "H1" ? "# " : element.tagName === "H2" ? "## " : element.tagName === "H3" ? "### " : "";
      return `${level}${content}`;
    })
    .filter(Boolean)
    .join("\n\n");
}

export function ComponentPageActions({ slug, collection: links }: { slug: string; collection?: Collection }) {
  const catalog = useContext(CatalogLinks);
  const collection = links ?? catalog;
  const index = collection.entries.findIndex((doc) => doc.slug === slug);
  function link(index: number) {
    const doc = collection.entries[index];
    if (doc === undefined) return undefined;
    return { href: `${collection.path}/${doc.slug}`, label: doc.title };
  }
  return (
    <DocsPageActions
      className="absolute end-0 top-0 hidden md:flex"
      previous={link(index - 1)}
      next={link(index + 1)}
      getText={() => document.querySelector<HTMLElement>("main article")?.innerText ?? ""}
      getMarkdown={pageMarkdown}
    />
  );
}
