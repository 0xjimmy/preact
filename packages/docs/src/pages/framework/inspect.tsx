import { Badge, ChevronRight, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@0xjimmy/preact-ui-components";
import { useSignal } from "@preact/signals";
import { useEffect } from "preact/hooks";

type InspectorProps = { doc: Document; open: boolean };

function requests(win: Window, bypass: boolean) {
  const timings = [...win.performance.getEntriesByType("navigation"), ...win.performance.getEntriesByType("resource")] as PerformanceResourceTiming[];
  return timings
    .flatMap((entry, index) => {
      const url = URL.parse(entry.name);
      if (url?.origin !== location.origin || !(url.pathname === "/examples" || url.pathname.startsWith("/examples/"))) return [];
      if (!["navigation", "fetch", "xmlhttprequest"].includes(entry.initiatorType)) return [];
      const cache = bypass && entry.initiatorType === "navigation" ? "Bypass" : entry.serverTiming?.find((metric) => metric.name === "cache")?.description;
      const age = entry.serverTiming?.find((metric) => metric.name === "age")?.description;
      return [{ key: win.performance.timeOrigin + "-" + index, path: url.pathname, entry, cache, age }];
    })
    .slice(-80)
    .reverse();
}

const ms = (value: number) => Math.round(value) + " ms";

function RequestDetails({ entry, age }: { entry: PerformanceResourceTiming; age: string | undefined }) {
  const policy = entry.serverTiming?.find((metric) => metric.name === "policy")?.description;
  return (
    <dl class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 bg-muted/30 px-3 py-3 text-muted-foreground [&_dd]:text-end [&_dd]:wrap-anywhere [&_dd]:text-foreground">
      <dt>First byte</dt>
      <dd>{entry.responseStart ? ms(entry.responseStart - entry.startTime) : "—"}</dd>
      <dt>Download</dt>
      <dd>{entry.responseStart ? ms(entry.responseEnd - entry.responseStart) : "—"}</dd>
      <dt>Body size</dt>
      <dd>{entry.decodedBodySize} B</dd>
      {entry.nextHopProtocol && (
        <>
          <dt>Protocol</dt>
          <dd>{entry.nextHopProtocol}</dd>
        </>
      )}
      {policy && (
        <>
          <dt>CDN policy</dt>
          <dd>{policy}</dd>
        </>
      )}
      {age && (
        <>
          <dt>Cache age</dt>
          <dd>{age} s</dd>
        </>
      )}
    </dl>
  );
}

export function Network({ doc, open }: InspectorProps) {
  const rows = useSignal<ReturnType<typeof requests>>([]);
  // Read the iframe's existing timeline. Expanding a request must never issue another GET.
  useEffect(() => {
    const win = doc.defaultView;
    if (!open || !win) return;
    const update = () => {
      rows.value = requests(win, !!doc.querySelector("[data-cache-bypass]"));
    };
    const observer = new win.PerformanceObserver(update);
    observer.observe({ entryTypes: ["navigation", "resource"] });
    update();
    return () => observer.disconnect();
  }, [doc, open]);
  return (
    <section class="divide-y border-b text-xs tabular-nums" aria-label="Preview requests">
      {rows.value.map(({ key, path, entry, cache, age }) => (
        <details key={key} class="group">
          <summary class="grid cursor-pointer list-none grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-2 px-3 py-2.5 hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
            <ChevronRight aria-hidden="true" class="size-3.5 text-muted-foreground group-open:rotate-90 motion-safe:transition-transform rtl:-rotate-180" />
            <span>
              <code dir="ltr" class="block wrap-anywhere">
                {path}
              </code>
              <span class="text-muted-foreground">
                {entry.initiatorType}
                {cache && <strong class="font-medium text-foreground"> · {cache}</strong>}
                {age && " · " + age + " s"}
              </span>
            </span>
            <Badge variant="secondary" class="rounded-md font-mono text-xs">
              {entry.responseStatus || "—"}
            </Badge>
            <span class="text-end">
              {ms(entry.duration)}
              <span class="block text-muted-foreground">{entry.transferSize} B</span>
            </span>
          </summary>
          <RequestDetails entry={entry} age={age} />
        </details>
      ))}
    </section>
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
  return { values, results: results?.textContent };
}

export function Signals({ doc, open }: InspectorProps) {
  const state = useSignal<ReturnType<typeof snapshot>>();
  // The iframe owns the signals. Observe its public bindings only while this panel is open.
  useEffect(() => {
    if (!open) return;
    const update = () => {
      state.value = snapshot(doc);
    };
    const observer = new MutationObserver(update);
    observer.observe(doc, { subtree: true, characterData: true, childList: true, attributeFilter: ["data-active"] });
    update();
    return () => observer.disconnect();
  }, [doc, open]);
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
      ) : (
        <p role="status">
          {data.results != null ? (
            <>
              Client signal <code>results</code> · {data.results}
            </>
          ) : (
            "Waiting for the preview…"
          )}
        </p>
      )}
    </div>
  );
}
