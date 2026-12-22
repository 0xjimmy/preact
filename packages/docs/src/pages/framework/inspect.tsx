import { Badge, Button, CodeBlock, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@0xjimmy/preact-ui-components";
import { useSignal } from "@preact/signals";
import { useEffect } from "preact/hooks";

function requests(win: Window) {
  const timings = [...win.performance.getEntriesByType("navigation"), ...win.performance.getEntriesByType("resource")] as PerformanceResourceTiming[];
  return timings
    .slice(-80)
    .reverse()
    .flatMap((entry) => {
      const url = URL.parse(entry.name);
      if (url?.origin !== location.origin) return [];
      return [{ path: url.pathname, type: entry.initiatorType, status: entry.responseStatus, ms: Math.round(entry.duration), bytes: entry.transferSize }];
    });
}

export function Network({ url, doc }: { url: string; doc: Document }) {
  const rows = useSignal<ReturnType<typeof requests>>([]);
  // Observe the preview's resource timeline. Link prefetch and navigation appear as real fetches.
  useEffect(() => {
    const win = doc.defaultView;
    if (!win) return;
    const update = () => {
      rows.value = requests(win);
    };
    const observer = new win.PerformanceObserver(update);
    observer.observe({ entryTypes: ["navigation", "resource"] });
    update();
    return () => observer.disconnect();
  }, [doc]);
  return (
    <div class="grid min-w-0 grid-cols-1 gap-3 p-3">
      <ResponseDetails key={url} url={url} />
      <Table class="text-xs tabular-nums" aria-label="Preview requests">
        <TableHeader>
          <TableRow>
            <TableHead class="ps-0">Request</TableHead>
            <TableHead>Status</TableHead>
            <TableHead class="pe-0 text-end">Time / size</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.value.map(({ path, type, status, ms, bytes }, index) => (
            <TableRow key={rows.value.length - index}>
              <TableCell class="ps-0 whitespace-normal">
                <code dir="ltr" class="block wrap-anywhere">
                  {path}
                </code>
                <span class="text-muted-foreground">{type}</span>
              </TableCell>
              <TableCell>{status || "—"}</TableCell>
              <TableCell class="pe-0 text-end">
                {ms} ms<span class="block text-muted-foreground">{bytes} B</span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

async function inspect(url: string, signal: AbortSignal) {
  const start = performance.now();
  const result = await fetch(url, { signal, credentials: "omit", mode: "same-origin", headers: { Accept: "text/html" } });
  if (!result.headers.get("Content-Type")?.includes("text/html")) throw new Error("Expected HTML");
  const html = await result.text();
  const headers = ["content-type", "cache-control", "cdn-cache-control", "age", "cf-cache-status", "server-timing"].flatMap((key) =>
    result.headers.has(key) ? [key + ": " + result.headers.get(key)] : [],
  );
  return { html, headers, status: result.status, ms: Math.round(performance.now() - start), bytes: new TextEncoder().encode(html).length };
}

function ResponseDetails({ url }: { url: string }) {
  const evidence = useSignal<Awaited<ReturnType<typeof inspect>> | null>();
  const request = useSignal(0);
  const version = request.value;
  // Original HTML needs a separate GET. Only the reader can start it.
  useEffect(() => {
    if (!version) return;
    const controller = new AbortController();
    inspect(url, controller.signal).then(
      (response) => {
        if (!controller.signal.aborted) evidence.value = response;
      },
      () => {
        if (!controller.signal.aborted) evidence.value = null;
      },
    );
    return () => controller.abort();
  }, [url, version]);
  const data = evidence.value;
  const busy = version > 0 && data === undefined;
  return (
    <>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs tabular-nums" role="status">
          {data ? (
            <>
              <Badge variant="secondary">{data.status}</Badge> {data.ms} ms · {data.bytes} B
            </>
          ) : busy ? (
            "Reading the response…"
          ) : data === null ? (
            "Response unavailable"
          ) : (
            "Preview requests"
          )}
        </span>
        <Button
          type="button"
          size="sm"
          variant="outline"
          class="text-xs"
          disabled={busy}
          onClick={() => {
            evidence.value = undefined;
            request.value++;
          }}
        >
          {version ? "Run again" : "Inspect response"}
        </Button>
      </div>
      {data && (
        <>
          <p class="text-xs text-muted-foreground">Separate GET {url} without cookies or query parameters.</p>
          <CodeBlock code={data.headers.join("\n")} label="Response headers" syntaxHighlighting={false} wrap />
          <CodeBlock label="Original HTML" code={data.html} syntaxHighlighting={false} wrap showWrapToggle codeClassName="max-h-56" />
        </>
      )}
    </>
  );
}

function snapshot(doc: Document) {
  // Read only the outputs bound to demo signals and their public server props.
  const values = Array.from(doc.querySelectorAll<HTMLElement>('[data-island="counter"],[data-island="editor"]'), (root) => {
    const { island, props, active, when } = root.dataset;
    const { initial, id } = JSON.parse(props!) as { initial: number | string; id?: string };
    const output = root.querySelector("output");
    return {
      name: island === "counter" ? id + ".count" : "editor.text",
      initial,
      value: output?.textContent,
      state: active === "true" ? "Active" : active === "error" ? "Failed" : "Waiting",
      when,
    };
  });
  const results = doc.querySelector('#search [role="status"]');
  const time = doc.querySelector("time")?.dateTime;
  return { values, results: results?.textContent, time, scripted: !!doc.querySelector("script") };
}

export function Signals({ doc }: { doc: Document }) {
  const state = useSignal<ReturnType<typeof snapshot>>();
  // The iframe owns the signals. Observe its public bindings only while this panel is open.
  useEffect(() => {
    const update = () => {
      state.value = snapshot(doc);
    };
    const observer = new MutationObserver(update);
    observer.observe(doc, { subtree: true, characterData: true, childList: true, attributeFilter: ["data-active"] });
    update();
    return () => observer.disconnect();
  }, [doc]);
  const data = state.value;
  if (!data)
    return (
      <p role="status" class="p-4">
        Waiting for the preview…
      </p>
    );
  return (
    <div class="grid min-w-0 grid-cols-1 gap-3 p-3 text-sm">
      {data.values.length ? (
        <>
          <p class="text-muted-foreground">Compare the initial server value with the live client value.</p>
          <Table aria-label="Island signals" class="text-xs tabular-nums [&_th]:px-1 [&_td]:px-1 [&_td]:whitespace-normal [&_td]:wrap-anywhere">
            <TableHeader>
              <TableRow>
                <TableHead>Signal</TableHead>
                <TableHead>Server</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Activation</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.values.map(({ name, initial, value, state, when }) => (
                <TableRow key={name}>
                  <TableCell class="font-mono text-xs">{name}</TableCell>
                  <TableCell>{initial}</TableCell>
                  <TableCell>{state === "Active" ? value : "—"}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{state}</Badge>
                    <span class="block text-muted-foreground">{when}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>
      ) : data.results != null ? (
        <p>
          Client signal <code>results</code> · {data.results}
        </p>
      ) : (
        <p>{data.scripted ? "This example does not expose any client signals." : "This page has no client signals. It runs without JavaScript."}</p>
      )}
      {data.time && (
        <p>
          Server time at render · <time dateTime={data.time}>{data.time}</time>
        </p>
      )}
    </div>
  );
}
