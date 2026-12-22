import { Badge, Button, Card, CardAction, CardHeader, CardTitle, Empty, EmptyDescription, ExternalLink, PanelRight } from "@0xjimmy/preact-ui-components";
import { Sidebar, SidebarProvider, SidebarTrigger, useSidebar } from "@0xjimmy/preact-ui-components";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup, Tabs, TabsContent, TabsList, TabsTrigger } from "@0xjimmy/preact-ui-components";
import { useComputed, useSignal, type Signal } from "@preact/signals";
import { useEffect, useLayoutEffect, useRef } from "preact/hooks";
import { staticOnly } from "../../site/config";
import { Files, hasSignals, samples, type SamplePath } from "./files";
import { Network, Signals } from "./inspect";

function Tools({ title, path, preview, unavailable }: { title: string; path: Signal<SamplePath>; preview: Signal<Document | null>; unavailable: boolean }) {
  const current = path.value;
  const doc = preview.value;
  const choice = useSignal<string>();
  const signals = !unavailable && hasSignals(current);
  const tabs = unavailable ? ["Source", "Config"] : signals ? ["Network", "Signals", "Source", "Config"] : ["Network", "Source", "Config"];
  const tab = useComputed(() => {
    const selected = choice.value;
    if (selected && (selected !== "Signals" || hasSignals(path.value))) return selected;
    return unavailable ? "Source" : samples[path.value].tab;
  });
  const { open } = useSidebar();
  const active = tab.value;
  const waiting = (
    <p class="p-4 text-muted-foreground" role="status">
      Waiting for the preview…
    </p>
  );
  return (
    <Tabs value={tab} onValueChange={(name) => (choice.value = name)} class="h-full min-w-0 gap-0">
      <TabsList variant="line" aria-label={title} class="h-11 w-full shrink-0 justify-start gap-3 overflow-x-auto border-b px-2">
        {tabs.map((label) => (
          <TabsTrigger key={label} value={label} class="h-full flex-none rounded-none px-0 text-xs">
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {!unavailable && (
        <TabsContent value="Network" class="min-h-0 overflow-auto">
          {active === "Network" && (doc ? <Network doc={doc} open={open} /> : waiting)}
        </TabsContent>
      )}
      {signals && (
        <TabsContent value="Signals" class="min-h-0 overflow-auto">
          {active === "Signals" && (doc ? <Signals doc={doc} open={open} /> : waiting)}
        </TabsContent>
      )}
      {(["Source", "Config"] as const).map((name) => (
        <TabsContent key={name} value={name} class="min-h-0 overflow-auto">
          {active === name && <Files key={current} path={current} config={name === "Config"} />}
        </TabsContent>
      ))}
    </Tabs>
  );
}

type ExampleProps = { path: SamplePath; title: string; live?: boolean; defer?: boolean; compact?: boolean };

export function Example({ path, title, live = false, defer = false, compact }: ExampleProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const panes = useRef<HTMLDivElement>(null);
  const stacked = useSignal(false);
  const current = useSignal(path);
  const preview = useSignal<Document | null>(null);
  const open = useSignal(true);
  const hidden = useComputed(() => !open.value);
  const url = useComputed(() => "/examples" + current.value);
  const mode = useComputed(() => samples[current.value].mode);
  const unavailable = staticOnly && live;
  const ready = useSignal(!defer);
  const mounted = ready.value;
  const initial = "/examples" + path;

  // CSS chooses the layout before hydration. Use the same axis for pointer and keyboard resizing.
  useLayoutEffect(() => {
    const group = panes.current;
    if (!group) return;
    const sync = () => {
      stacked.value = getComputedStyle(group).flexDirection === "column";
    };
    const observer = new ResizeObserver(sync);
    observer.observe(group);
    sync();
    return () => observer.disconnect();
  }, []);

  // The browser may load a lazy frame several screens early. Keep a real link until this card is close.
  useEffect(() => {
    const group = panes.current;
    if (unavailable || mounted || !group) return;
    if (!("IntersectionObserver" in window)) {
      ready.value = true;
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) ready.value = true;
      },
      { rootMargin: "128px" },
    );
    observer.observe(group);
    return () => observer.disconnect();
  }, [mounted]);

  // A full load replaces the document. Enhanced navigation replaces its main region and title.
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const sync = () => {
      const doc = element.contentDocument;
      const page = doc?.location.pathname.replace(/\/$/, "");
      const route = page?.slice("/examples".length);
      if (!doc || !page?.startsWith("/examples") || route === undefined || !Object.hasOwn(samples, route)) {
        preview.value = null;
        return;
      }
      current.value = route as SamplePath;
      preview.value = doc;
    };
    const observer = new MutationObserver(sync);
    function load() {
      observer.disconnect();
      sync();
      const title = preview.peek()?.querySelector("title");
      if (title) observer.observe(title, { childList: true, characterData: true, subtree: true });
    }
    element.addEventListener("load", load);
    load();
    return () => {
      element.removeEventListener("load", load);
      observer.disconnect();
    };
  }, [mounted]);

  function reset() {
    preview.value = null;
    current.value = path;
    if (frame.current) frame.current.src = initial;
    else ready.value = true;
  }

  return (
    <Card data-endpoint={initial} class="my-1 min-w-0 gap-0 overflow-hidden py-0 text-sm shadow-none">
      <SidebarProvider open={open} class="flex-col">
        <CardHeader class="flex! items-center! justify-between gap-2 border-b px-3 py-2">
          <CardTitle class="flex min-w-0 items-center gap-2 font-normal">
            <Badge variant="secondary" class="rounded-md font-mono text-xs">
              GET
            </Badge>
            <code dir="ltr" class="truncate text-xs" title={url}>
              {url}
            </code>
            <span class="hidden truncate text-xs text-muted-foreground @lg:inline">{mode}</span>
          </CardTitle>
          <CardAction class="flex shrink-0 items-center gap-1 self-center">
            {!unavailable && (
              <>
                <Button type="button" size="sm" variant="ghost" class="px-2 text-xs" onClick={reset}>
                  Reset
                </Button>
                <Button asChild size="icon-sm" variant="ghost">
                  <a href={url} target="_blank" rel="noopener" title="Open example" aria-label={"Open " + title + " in a new tab"}>
                    <ExternalLink />
                  </a>
                </Button>
              </>
            )}
            <SidebarTrigger type="button" size="icon-sm" aria-label={"Toggle " + title + " tools"} title="Toggle tools" class="aria-expanded:bg-muted">
              <PanelRight class="endpoint-toggle rtl:-scale-x-100" aria-hidden="true" />
            </SidebarTrigger>
          </CardAction>
        </CardHeader>
        <ResizablePanelGroup ref={panes} orientation={stacked.value ? "vertical" : "horizontal"} class="endpoint-panes" data-compact={compact || undefined}>
          <ResizablePanel minSize={34} class="min-w-0">
            {unavailable ? (
              <Empty class="h-full">
                <EmptyDescription>
                  Run <code>bun dev</code> and open <code>{initial}</code> for this live example. Source and Config are available here.
                </EmptyDescription>
              </Empty>
            ) : !mounted ? (
              <a href={initial} class="grid size-full place-content-center underline underline-offset-4">
                Open {title}
              </a>
            ) : (
              <iframe ref={frame} title={title} loading="lazy" src={initial} class="block size-full bg-background [color-scheme:light] dark:[color-scheme:dark]" />
            )}
          </ResizablePanel>
          <ResizableHandle hidden={hidden} withHandle aria-label={"Resize " + title + " preview"} />
          <ResizablePanel minSize={35} defaultSize={stacked.value ? 44 : 54} class="min-w-0">
            <Sidebar aria-label={title + " tools"} class="h-full w-full border-0 bg-card text-card-foreground sm:w-full">
              <Tools title={title} path={current} preview={preview} unavailable={unavailable} />
            </Sidebar>
          </ResizablePanel>
        </ResizablePanelGroup>
      </SidebarProvider>
    </Card>
  );
}
