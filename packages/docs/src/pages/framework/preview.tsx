import { useSignal } from "@preact/signals";
import { useRef } from "preact/hooks";
import { distribution } from "../../site/config";
import { Button, CodeBlock } from "@0xjimmy/preact-ui-components";

type Evidence = { html: string; report: string };

function activity(frame: HTMLIFrameElement | null) {
  const timing = frame?.contentWindow?.performance;
  if (!timing) return [];
  const entries = [...timing.getEntriesByType("navigation"), ...timing.getEntriesByType("resource")] as PerformanceResourceTiming[];
  return entries.map((entry) => `${entry.initiatorType} ${new URL(entry.name).pathname} · ${Math.round(entry.duration)} ms · ${entry.transferSize} B`);
}

export function Example({ path, title, live = false }: { path: string; title: string; live?: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const evidence = useSignal<Evidence>();
  const status = useSignal("");
  const url = "/examples" + path;
  async function inspect() {
    status.value = "Reading the response…";
    try {
      const requests = activity(frame.current);
      // A separate GET preserves the live example, including its focus and local state.
      const result = await fetch(url, { credentials: "omit", headers: { Accept: "text/html" } });
      if (!result.ok || !result.headers.get("Content-Type")?.includes("text/html")) throw new Error("Example unavailable");
      const html = await result.text();
      const headers = ["cache-control", "cdn-cache-control", "age", "cf-cache-status"].flatMap((key) => (result.headers.has(key) ? [key + " = " + result.headers.get(key)] : []));
      const report = [`GET ${url} · ${result.status} · ${new TextEncoder().encode(html).length} B`, ...headers, "", "Preview requests", ...requests].join("\n");
      evidence.value = { html, report };
      status.value = "";
    } catch {
      evidence.value = undefined;
      status.value = "Run the Bun preview to inspect this route.";
    }
  }
  if (distribution.staticOnly && live)
    return (
      <p class="rounded-lg border p-4 text-sm">
        Run <code>bun dev</code> and open <code>{url}</code> for this live example.
      </p>
    );
  return (
    <div class="my-3 min-w-0">
      <iframe ref={frame} title={title} loading="lazy" src={url} class="h-80 w-full rounded-lg border bg-background [color-scheme:light] dark:[color-scheme:dark]" />
      <div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <a href={url} class="text-sm font-medium underline underline-offset-4">
          Open example
        </a>
        <Button type="button" size="sm" variant="outline" onClick={inspect}>
          Inspect response
        </Button>
      </div>
      {live && <p class="mt-2 text-sm text-muted-foreground">This example needs the live Hono server.</p>}
      <p role="status" class="text-sm">
        {status}
      </p>
      {evidence.value && (
        <div class="mt-4 grid min-w-0 gap-3">
          <p class="text-sm">The headers and HTML come from a separate request. The preview reports its own resource timings. A cached resource can show zero transferred bytes.</p>
          <CodeBlock label="Response and timing" code={evidence.value.report} syntaxHighlighting={false} />
          <CodeBlock label="Original HTML" code={evidence.value.html} syntaxHighlighting={false} wrap collapsible />
        </div>
      )}
    </div>
  );
}
