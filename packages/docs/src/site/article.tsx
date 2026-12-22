import type { ComponentChildren } from "preact";
import { DocsArticle, DocsPageActions, DocsTableOfContents, type DocsPageLink, type DocsSection } from "@0xjimmy/preact-ui-components";
import { PageHeader } from "./page";

type ArticlePageProps = {
  title: string;
  description: string;
  sections?: readonly DocsSection[];
  previous?: DocsPageLink;
  next?: DocsPageLink;
  children: ComponentChildren;
};

function readArticle() {
  return document.querySelector<HTMLElement>("main article");
}
function readMarkdown() {
  return [...(readArticle()?.querySelectorAll("h1,h2,h3,p,pre,li") ?? [])].map((section) => {
    const title = /^H[1-3]$/.test(section.tagName) ? "#".repeat(Number(section.tagName[1])) + " " : "";
    return title + (section.textContent?.trim() ?? "");
  }).filter(Boolean).join("\n\n");
}

export function ArticlePage({ title, description, sections, previous, next, children }: ArticlePageProps) {
  return (
    <DocsArticle outline={sections === undefined ? undefined :
      <DocsTableOfContents items={sections} className="sticky top-24 hidden max-h-[calc(100dvh-6rem)] self-start overflow-y-auto px-4 scrollbar-none min-[900px]:block xl:fixed xl:end-10 xl:w-56" />}>
      <div class="relative">
        <PageHeader title={title} description={description} />
        <DocsPageActions className="absolute end-0 top-0 hidden md:flex" getText={() => readArticle()?.innerText ?? ""} getMarkdown={readMarkdown} previous={previous} next={next} />
      </div>
      {children}
    </DocsArticle>
  );
}
