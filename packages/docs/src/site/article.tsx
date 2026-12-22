import type { ComponentChildren } from "preact";
import { DocsArticle, DocsPageActions, DocsTableOfContents, type DocsPageLink, type DocsSection } from "@0xjimmy/preact-ui-components";
import { PageHeader } from "./page";

export const outlineClass = "sticky top-24 hidden max-h-[calc(100dvh-7rem)] self-start overflow-y-auto scrollbar-none xl:block";

type ArticlePageProps = { title: string; description: string; sections?: readonly DocsSection[]; previous?: DocsPageLink; next?: DocsPageLink; children: ComponentChildren };

function readArticle() {
  return document.querySelector<HTMLElement>("main article");
}
export function readMarkdown() {
  return [...(readArticle()?.querySelectorAll("h1,h2,h3,p,pre,li,dt,dd,table") ?? [])]
    .filter((section) => !section.closest("dialog,nav,[data-endpoint]") && !section.parentElement?.closest("li,table"))
    .map((section) => {
      if (section instanceof HTMLTableElement) {
        const rows = [...section.rows].map((row) => [...row.cells].map((cell) => (cell.textContent ?? "").trim().replaceAll("|", "\\|")));
        if (!rows[0]) return "";
        rows.splice(
          1,
          0,
          rows[0].map(() => "---"),
        );
        return rows.map((cells) => "| " + cells.join(" | ") + " |").join("\n");
      }
      if (section.tagName === "LI") return "- " + section.textContent?.trim();
      const title = /^H[1-3]$/.test(section.tagName) ? "#".repeat(Number(section.tagName[1])) + " " : "";
      if (section.tagName === "PRE") {
        const lines = section.querySelectorAll('[data-slot="code-block-line-content"], [data-slot="code-block-code"] > span.block:not([data-slot])');
        const code = lines.length ? [...lines].map((line) => line.textContent?.replace(/\n$/, "")).join("\n") : section.textContent;
        return "```\n" + code + "\n```";
      }
      if (section.tagName === "DT") return "`" + section.textContent + "`";
      return title + (section.textContent?.trim() ?? "");
    })
    .filter(Boolean)
    .join("\n\n");
}

export function ArticlePage({ title, description, sections, previous, next, children }: ArticlePageProps) {
  return (
    <DocsArticle className="site-article" outline={sections === undefined ? undefined : <DocsTableOfContents items={sections} className={outlineClass} />}>
      <div class="relative">
        <PageHeader title={title} description={description} />
        <DocsPageActions
          className="absolute end-0 top-0 hidden md:flex"
          getText={() => readArticle()?.innerText ?? ""}
          getMarkdown={readMarkdown}
          previous={previous}
          next={next}
        />
      </div>
      {children}
    </DocsArticle>
  );
}
