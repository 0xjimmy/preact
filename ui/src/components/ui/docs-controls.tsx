import { useSignal } from "@preact/signals";
import { useEffect, useRef } from "preact/hooks";
import type { ComponentChildren, JSX } from "preact";
import { ChevronDown, ChevronLeft, ChevronRight, Terminal } from "../../lib/icons";
import { cn } from "../../lib/utils";
import { CodeBlock, CodeBlockCopyButton } from "./code-block";
import { CopyButton } from "./copy-button";
import { Button, buttonVariants } from "./button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

const PACKAGE_MANAGERS = [
  { name: "pnpm", install: "pnpm add" },
  { name: "npm", install: "npm install" },
  { name: "yarn", install: "yarn add" },
  { name: "bun", install: "bun add" },
] as const;

export function Steps({ children, class: classAttribute, className, ...props }: JSX.IntrinsicElements["ol"]) {
  return <ol data-slot="steps" class={`installation-steps ${classAttribute ?? ""} ${className ?? ""}`} {...props}>{children}</ol>;
}

export function Step({ children, class: classAttribute, className, ...props }: JSX.IntrinsicElements["li"]) {
  return <li data-slot="step" class={`installation-step ${classAttribute ?? ""} ${className ?? ""}`} {...props}>{children}</li>;
}

const installationTriggerClass = "h-9! flex-none rounded-none px-0! pb-2 text-sm font-medium";

export function installCommand(slug: string) {
  const origin = typeof window === "undefined" ? "http://localhost:5173" : window.location.origin;
  return `curl -fsSL ${origin}/r/${encodeURIComponent(slug)}.tar.gz | tar -xz --skip-old-files -C src`;
}

export function InstallationTabs({ slug, children, onManual }: { slug: string; children: ComponentChildren; onManual?: () => void }) {
  return (
    <Tabs defaultValue="command" onValueChange={(value) => { if (value === "manual") onManual?.(); }}>
      <TabsList variant="line" class="h-9 justify-start gap-4 px-0">
        <TabsTrigger value="command" class={installationTriggerClass}>Command</TabsTrigger>
        <TabsTrigger value="manual" class={installationTriggerClass}>Manual</TabsTrigger>
      </TabsList>
      <TabsContent value="command" class="pt-3"><CodeBlock mode="terminal" code={installCommand(slug)} /><a class="mt-2 inline-block text-sm underline" href={`/r/${slug}.tar.gz`} download>Download source</a></TabsContent>
      <TabsContent value="manual" class="pt-3">{children}</TabsContent>
    </Tabs>
  );
}

/** @deprecated Use InstallationTabs for the Command / Manual selector. */
export const CodeTabs = InstallationTabs;

export type PackageManagerName = typeof PACKAGE_MANAGERS[number]["name"];

export function PackageManagerTabs({ dependency, commands }: { dependency?: string; commands?: Partial<Record<PackageManagerName, string>> }) {
  const active = useSignal<PackageManagerName>("bun");
  const commandFor = (managerName: string) => {
    const manager = PACKAGE_MANAGERS.find(({ name }) => name === managerName) ?? PACKAGE_MANAGERS[0];
    return commands?.[manager.name] ?? `${manager.install} ${dependency ?? ""}`;
  };
  return (
    <Tabs class="min-w-0" value={active} onValueChange={(value) => { const selected = PACKAGE_MANAGERS.find(({ name }) => name === value); if (selected !== undefined) active.value = selected.name; }}>
      <div class="overflow-hidden rounded-2xl bg-muted/50">
        <TabsList class="h-11 w-full justify-start gap-0 overflow-x-auto rounded-none border-b border-border/60 bg-transparent ps-3 pe-2 py-1">
          <span class="me-2 grid size-4 shrink-0 place-items-center rounded-xs bg-muted-foreground text-background" aria-hidden="true"><Terminal class="size-3" /></span>
          {PACKAGE_MANAGERS.map(({ name }) => <TabsTrigger key={name} value={name} class="h-7! flex-none! rounded-lg border border-transparent bg-transparent px-2 text-sm data-[state=active]:border-input data-[state=active]:bg-background data-[state=active]:shadow-none">{name}</TabsTrigger>)}
          <CodeBlockCopyButton class="ms-auto shrink-0" value={commandFor(active.value)} />
        </TabsList>
        {PACKAGE_MANAGERS.map(({ name }) => (
          <TabsContent key={name} value={name} class="mt-0 p-0">
            <CodeBlock variant="plain" mode="terminal" copyable={false} code={commandFor(name)} class="rounded-none border-0 bg-transparent" codeClassName="px-4 py-3 text-sm text-muted-foreground" />
          </TabsContent>
        ))}
      </div>
    </Tabs>
  );
}

export function Preview({ code, children, minHeight = "min-h-40", className }: { code: string; children: ComponentChildren; minHeight?: string; className?: string }) {
  // Three 24px lines plus 28px of padding fit the 108px preview. Long lines can still scroll horizontally.
  const needsExpansion = code.replace(/\n$/, "").split("\n").length > 3;
  return (
    <div class={cn("overflow-hidden rounded-xl border", className)}>
      <div class={cn("flex items-center justify-center p-6", minHeight)}>{children}</div>
      <CodeBlock code={code} collapsible={needsExpansion} expandControl="footer" expandedHeight={360} lineNumbers className="rounded-none border-0 border-t bg-muted/30" codeClassName="px-8 pt-4 pe-16" />
    </div>
  );
}


export type DocsSection = { id: string; label: string; nested?: boolean };

export function DocsTableOfContents({ items, children, className }: { items: readonly DocsSection[]; children?: ComponentChildren; className?: string }) {
  const active = useSignal(items[0]?.id ?? "");
  const clicked = useRef<string | undefined>(undefined);
  const itemKey = items.map(({ id }) => id).join("|");
  useEffect(() => {
    const ids = itemKey.split("|").filter(Boolean);
    const syncHash = () => {
      const id = window.location.hash.slice(1);
      clicked.current = ids.includes(id) ? id : undefined;
    };
    const update = () => {
      if (clicked.current !== undefined) {
        active.value = clicked.current;
        return;
      }
      let next = ids[0] ?? "";
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      for (const id of ids) {
        const heading = document.getElementById(id);
        if (heading !== null && (atBottom || heading.getBoundingClientRect().top <= 120)) next = id;
      }
      active.value = next;
    };
    const onHash = () => { syncHash(); update(); };
    const onManualScroll = () => { clicked.current = undefined; };
    const onKeyDown = (event: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) onManualScroll();
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("hashchange", onHash);
    window.addEventListener("wheel", onManualScroll, { passive: true });
    window.addEventListener("touchmove", onManualScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    onHash();
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("wheel", onManualScroll);
      window.removeEventListener("touchmove", onManualScroll);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [active, itemKey]);

  return <nav aria-label="On this page" class={className}>
    <h2 class="mb-3 text-xs font-medium text-foreground">On This Page</h2>
    <ul class="flex flex-col gap-2 text-xs text-muted-foreground">
      {items.map(({ id, label, nested }) => <li key={id} class={nested ? "ms-2 border-s ps-3" : undefined}>
        <a aria-current={active.value === id ? "location" : undefined}
          class="transition-colors hover:text-foreground aria-[current=location]:font-medium aria-[current=location]:text-foreground" href={`#${id}`}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            clicked.current = id;
            active.value = id;
          }}>{label}</a>
      </li>)}
    </ul>
    {children}
  </nav>;
}

export type DocsPageLink = { href: string; label: string };
export type DocsPageActionsProps = {
  getText: () => string;
  getMarkdown: () => string;
  previous?: DocsPageLink | undefined;
  next?: DocsPageLink | undefined;
  className?: string | undefined;
};

export function DocsPageActions({ getText, getMarkdown, previous, next, className }: DocsPageActionsProps) {
  const open = useSignal(false);
  const markdown = useSignal("");
  function adjacent(link: DocsPageLink | undefined, direction: "Previous" | "Next") {
    const icon = direction === "Previous" ? <ChevronLeft class="rtl:rotate-180" /> : <ChevronRight class="rtl:rotate-180" />;
    return link === undefined ? <Button type="button" variant="secondary" size="icon-sm" aria-label={`${direction} page`} disabled>{icon}</Button>
      : <Button variant="secondary" size="icon-sm" asChild><a href={link.href} aria-label={`${direction}: ${link.label}`}>{icon}</a></Button>;
  }
  return <>
    <nav aria-label="Component page actions" class={cn("flex items-center gap-1", className)}>
      <div class="flex items-center">
        <CopyButton value={getText} label="Copy Page" variant="secondary" class="shadow-none" />
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="Copy page options" class={buttonVariants({ variant: "secondary", size: "icon-sm" })}><ChevronDown /></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => { markdown.value = getMarkdown(); open.value = true; }}>View as Markdown</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {adjacent(previous, "Previous")}
      {adjacent(next, "Next")}
    </nav>
    <Dialog open={open}>
      <DialogContent dialogClassName="max-w-3xl">
        <DialogTitle>View as Markdown</DialogTitle>
        <DialogDescription class="sr-only">Read or copy the Markdown source for this page.</DialogDescription>
        <CodeBlock code={markdown.value} class="rounded-none border-0 bg-transparent" codeClassName="max-h-[60vh] p-4" />
      </DialogContent>
    </Dialog>
  </>;
}

export function DocsArticle({ children, outline, className }: { children: ComponentChildren; outline?: ComponentChildren; className?: string }) {
  return <div data-slot="docs-article" class={cn(
    "mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 pt-12 pb-8 sm:px-6 lg:px-8 min-[900px]:grid-cols-[minmax(0,640px)_240px] min-[900px]:gap-9 xl:grid-cols-[640px_240px] xl:gap-36 xl:ps-[104px] xl:pe-14 2xl:ps-28",
    className,
  )}>
    <article class="min-w-0">{children}</article>
    {outline}
  </div>;
}
