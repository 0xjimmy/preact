import { useSignal } from "@preact/signals";
import { useEffect, useId, useRef } from "preact/hooks";
import type { ComponentChildren } from "preact";
import { Fullscreen, Monitor, RotateCw, Smartphone, Tablet } from "lucide-preact";
import { FileTree, type FileTreeNode } from "../ai/file-tree";
import { Button } from "./button";
import { CodeBlock } from "./code-block";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./resizable";
import { Separator } from "./separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

const viewports = [
  { label: "Desktop", width: 100, Icon: Monitor },
  { label: "Tablet", width: 60, Icon: Tablet },
  { label: "Mobile", width: 30, Icon: Smartphone },
] as const;

export type BlockPreviewProps = {
  id?: string;
  title: string;
  src: string;
  height?: number;
  defer?: boolean;
  files: readonly FileTreeNode[];
  sources: Readonly<Record<string, string>>;
  initialFile: string;
  actions?: ComponentChildren;
};

export function BlockPreview({ defer, ...props }: BlockPreviewProps) {
  const { id, title, src, height = 930 } = props;
  const link = useRef<HTMLAnchorElement>(null);
  const ready = useSignal(false);
  const pending = defer && !ready.value;
  // Native lazy loading can start every nearby frame. Keep a real link until this frame is close.
  useEffect(() => {
    const target = link.current;
    if (!target) return;
    if (!("IntersectionObserver" in window)) {
      ready.value = true;
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && document.activeElement !== target) ready.value = true;
      },
      { rootMargin: "128px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [pending]);
  return (
    <article id={id} aria-label={title} data-slot="block-preview" class="min-w-0 scroll-mt-24">
      <div class="mb-2 flex items-center justify-between gap-3 px-2 lg:hidden">
        <span class="truncate text-sm font-medium" title={title}>
          {title}
        </span>
        {id !== undefined && (
          <a href={`#${id}`} class="shrink-0 font-mono text-xs text-muted-foreground">
            {id}
          </a>
        )}
      </div>
      {pending ? (
        <a
          ref={link}
          href={src}
          style={{ height }}
          class="mb-10 grid max-h-[65dvh] place-items-center rounded-xl border bg-background underline sm:max-h-none lg:mt-12 lg:mb-0"
          onBlur={() => {
            ready.value = true;
          }}
        >
          Open {title}
        </a>
      ) : (
        <BlockTabs {...props} />
      )}
    </article>
  );
}

function BlockTabs({ id, title, src, height = 930, files, sources, initialFile, actions }: BlockPreviewProps) {
  const tab = useSignal("preview");
  const previewId = useId();
  const spaceId = useId();
  const sizes = useSignal<Readonly<Record<string, number>>>({});
  const dragging = useSignal(false);
  const revision = useSignal(0);
  const selected = useSignal(initialFile);
  return (
    <Tabs value={tab} class="gap-2 lg:gap-4">
      <div class="order-last flex flex-wrap items-center gap-2 px-1 sm:px-2 lg:order-none">
        <TabsList class="h-8! rounded-lg p-1 [&>button]:px-2 [&>button]:text-xs" aria-label="Block view">
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="code">Code</TabsTrigger>
        </TabsList>
        <Separator orientation="vertical" class="mx-1 hidden h-4! lg:block" />
        {id === undefined ? (
          <span class="hidden text-sm font-medium lg:inline">{title}</span>
        ) : (
          <a href={`#${id}`} class="hidden text-sm font-medium underline-offset-2 hover:underline lg:inline">
            {title}
          </a>
        )}
        <div class="ms-auto flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Preview controls" class="hidden h-8 items-center gap-0.5 rounded-lg border p-[3px] sm:flex">
            {viewports.map(({ label, width, Icon }) => (
              <Button
                key={label}
                type="button"
                variant="ghost"
                size="icon-xs"
                title={label}
                aria-label={label}
                aria-pressed={Math.abs((sizes.value[previewId] ?? 100) - width) < 1}
                class="aria-pressed:bg-accent aria-pressed:text-accent-foreground"
                onClick={() => {
                  sizes.value = { [previewId]: width, [spaceId]: 100 - width };
                  tab.value = "preview";
                }}
              >
                <Icon aria-hidden="true" />
              </Button>
            ))}
            <Separator orientation="vertical" class="mx-0.5 h-4!" />
            <Button asChild variant="ghost" size="icon-xs">
              <a href={src} target="_blank" rel="noreferrer" title="Open in new tab" aria-label="Open in new tab">
                <Fullscreen aria-hidden="true" />
              </a>
            </Button>
            <Separator orientation="vertical" class="mx-0.5 h-4!" />
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              title="Refresh preview"
              aria-label="Refresh preview"
              onClick={() => {
                revision.value += 1;
                tab.value = "preview";
              }}
            >
              <RotateCw aria-hidden="true" />
            </Button>
          </div>
          {actions}
        </div>
      </div>
      <TabsContent value="preview">
        <ResizablePanelGroup
          sizes={sizes}
          data-dragging={dragging.value || undefined}
          class="group/preview rounded-xl bg-muted/30 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[20px_20px]"
        >
          <ResizablePanel
            id={previewId}
            defaultSize={100}
            minSize={30}
            class="rounded-xl motion-safe:transition-[flex-basis] motion-safe:duration-300 group-data-[dragging]/preview:transition-none"
          >
            <iframe
              key={`${src}:${revision.value}`}
              src={src}
              title={title}
              height={height}
              loading="lazy"
              class="block w-full rounded-xl border bg-background max-sm:max-h-[65dvh]"
            />
          </ResizablePanel>
          <ResizableHandle
            aria-label="Resize preview"
            withHandle
            class="hidden w-3 bg-transparent sm:flex [&>span]:h-8 [&>span]:w-1.5 [&>span]:rounded-full"
            onPointerDown={() => {
              dragging.value = true;
            }}
            onPointerCancel={() => {
              dragging.value = false;
            }}
            onLostPointerCapture={() => {
              dragging.value = false;
            }}
            onPointerUp={() => {
              dragging.value = false;
            }}
          />
          <ResizablePanel id={spaceId} defaultSize={0} class="motion-safe:transition-[flex-basis] motion-safe:duration-300 group-data-[dragging]/preview:transition-none" />
        </ResizablePanelGroup>
      </TabsContent>
      <TabsContent value="code">
        <div class="grid min-w-0 gap-3 rounded-xl border p-3 md:grid-cols-[minmax(8rem,16rem)_minmax(0,1fr)]">
          <FileTree nodes={files} selectedPath={selected} />
          <CodeBlock label={selected.value} code={sources[selected.value] ?? ""} lineNumbers />
        </div>
      </TabsContent>
    </Tabs>
  );
}
