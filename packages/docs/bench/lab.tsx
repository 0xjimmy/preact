import { scenarios } from "./actions";
import registry from "../../ui/registry.json";
import { previews } from "./previews";
import "../src/index.css";
import { Button, NativeSelect, NativeSelectOption } from "@0xjimmy/preact-ui-components";
import { Fragment, options, render, type VNode } from "preact";
import * as examples from "./fixtures";
import type { Name } from "./fixtures";

let { controlledFixture, controlledTabs, fixtures, hints } = examples;

const $ = (id: string) => document.getElementById(id)!;
const params = new URLSearchParams(location.search);
const manual = !params.has("auto");
const instrument = !params.has("clean");
const items = new Map(registry.map((item) => [item.name, item]));
function currentName() {
  const key = new URLSearchParams(location.search).get("name") ?? "accordion";
  if (!items.has(key)) throw Error("Unknown fixture " + key);
  return key;
}
function customFixture(key: string): key is Name {
  return Object.hasOwn(fixtures, key);
}
function hint(key: string) {
  return customFixture(key) ? hints[key] : title(scenarios.get(key)!) + " · " + items.get(key)!.description;
}
let name = currentName();
const title = (key: string) =>
  key
    .split(/[- ]/)
    .map((word) => word[0]!.toUpperCase() + word.slice(1))
    .join(" ");

type Report = {
  revision: string;
  complete: boolean;
  failures?: string[];
  passed: boolean;
  axe: boolean;
  attached: boolean;
  reports: {
    name: string;
    kind?: string;
    traces: { action: string }[];
    counts: { renders: number; updates: number; violations: number };
    perf: { taskMs: number };
    images: Record<string, string>;
  }[];
};

// Mount the inspector before the render hooks. Only fixture work belongs in the trace.
function Inspector() {
  return (
    <main class="mx-auto max-w-[66rem] px-4 py-[3vw] font-[system-ui] text-[15px] leading-[1.6] [&>header]:my-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-4 [&_h2]:text-base [&_h2]:font-semibold">
      <header>
        <h1 class="text-[1.6rem] font-semibold">Component inspector</h1>
        <a href="/docs/components">Documentation</a>
      </header>
      <nav
        aria-label="Inspector"
        class="my-4 flex flex-wrap items-center gap-2 sm:gap-4 [&_[data-slot=native-select]]:w-full sm:[&_[data-slot=native-select]]:w-48"
      >
        <NativeSelect
          id="fixture"
          aria-label="Component"
          value={name}
          onChange={(event) => {
            const url = new URL(location.href);
            url.searchParams.set("name", event.currentTarget.value);
            history.pushState(null, "", url);
            switchFixture();
          }}
        >
          {[...items.keys()].sort().map((key) => (
            <NativeSelectOption key={key} value={key}>
              {title(key)}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <Button variant="outline" onClick={() => mount()}>
          Remount
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            begin("Trace cleared");
            $("history").textContent = "";
          }}
        >
          Clear trace
        </Button>
        <Button variant="outline" onClick={() => document.documentElement.classList.toggle("dark")}>
          Toggle theme
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            stage.dir = stage.dir === "rtl" ? "ltr" : "rtl";
          }}
        >
          Toggle RTL
        </Button>
      </nav>
      <section
        aria-label="Live component"
        id="stage"
        class="grid grid-cols-1 [&.wide>article]:w-full min-h-60 place-items-center rounded-[.65rem] border p-4 sm:p-8 [&>article]:w-[min(100%,26rem)] [&>article]:min-w-0"
      />
      <p id="hint" class="text-muted-foreground">
        {hint(name)}
      </p>
      <header>
        <h2 id="action">Trace</h2>
        <small class="text-muted-foreground">Click an update to locate the element</small>
      </header>
      <div
        id="trace"
        class="mb-4 grid gap-4 sm:grid-cols-2 [&>section]:min-h-40 [&>section]:min-w-0 [&>section]:rounded-lg [&>section]:border [&>section]:p-4 [&_button]:w-full [&_button]:cursor-pointer [&_button]:p-1 [&_button]:text-start [&_button]:font-mono [&_button]:text-xs [&_button]:wrap-anywhere [&_button:hover]:bg-muted"
      >
        <section>
          <h2 id="renders" class="text-violet-700 dark:text-violet-300">
            Renders
          </h2>
          <ol id="render-list" />
        </section>
        <section>
          <h2 id="changes" class="text-emerald-700 dark:text-emerald-300">
            DOM changes
          </h2>
          <ol id="change-list" />
        </section>
      </div>
      <details>
        <summary>Previous interactions</summary>
        <pre id="history" class="text-xs whitespace-pre-wrap wrap-anywhere" />
      </details>
      {manual && (
        <details
          class="mt-4"
          onToggle={async (event) => {
            if (!event.currentTarget.open) return;
            const response = await fetch("/bench/results/page.json");
            const target = $("page-report");
            if (!response.ok) return render(<p>Run bun bench --page to measure a showcase page.</p>, target);
            const { route, values, delta, unnamedControls } = await response.json();
            render(
              <>
                <a class="underline" href="/bench/results/page.json">
                  {route} · {unnamedControls.length} unnamed controls
                </a>
                <dl class="grid grid-cols-[1fr_auto] gap-x-4 text-sm tabular-nums">
                  {Object.entries(values as Record<string, number | null>).map(([metric, value]) => (
                    <Fragment key={metric}>
                      <dt>{metric}</dt>
                      <dd>
                        {value?.toLocaleString() ?? "—"}
                        {delta?.[metric] != null && " (Δ " + delta[metric].toLocaleString() + ")"}
                      </dd>
                    </Fragment>
                  ))}
                </dl>
              </>,
              target,
            );
          }}
        >
          <summary class="cursor-pointer">Latest page metrics</summary>
          <div id="page-report" />
        </details>
      )}
      {manual && (
        <details
          class="mt-4"
          onToggle={async (event) => {
            if (!event.currentTarget.open) return;
            const target = $("report");
            const response = await fetch("/bench/results/report.json");
            if (!response.ok) return render(<p>Run bun bench to generate a report.</p>, target);
            const report: Report = await response.json();
            render(
              <>
                <p>
                  {report.revision} · {report.complete ? (report.passed ? "Passed" : "Failed") : "Incomplete"} ·{" "}
                  {report.axe ? "axe" : "Accessible names"} ·{" "}
                  {report.attached ? "Attached browser" : "Isolated browser"}
                </p>
                {!!report.failures?.length && <p>Failed checks · {report.failures.join(", ")}</p>}
                {report.reports.map(({ name, kind, traces, counts, perf, images }) => (
                  <div key={name} class="border-t py-2">
                    <a class="font-medium underline" href={"/bench/results/" + name + ".json"}>
                      {title(name)}
                    </a>
                    <p>
                      {kind === "presentation" ? "Presentation" : kind === "mount" ? "Mount" : "Interaction"} ·{" "}
                      {traces[0]?.action} · {counts.renders} renders · {counts.updates} DOM updates ·{" "}
                      {counts.violations} findings · {perf.taskMs.toFixed(2)} ms/
                      {kind === "mount" ? "mount" : scenarios.has(name) ? "scenario" : "action"}
                    </p>
                    <div class="flex flex-wrap gap-3 text-xs">
                      {Object.keys(images).map((state) => (
                        <a key={state} class="underline" href={"/bench/results/" + name + "-" + state + ".png"}>
                          {state}
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </>,
              target,
            );
          }}
        >
          <summary class="cursor-pointer">Latest benchmark report</summary>
          <div id="report" />
        </details>
      )}
    </main>
  );
}
render(<Inspector />, $("app"));
const stage = $("stage");
function switchFixture() {
  name = currentName();
  ($("fixture") as HTMLSelectElement).value = name;
  $("hint").textContent = hint(name);
  $("history").textContent = "";
  action = "";
  mount();
}

type InternalNode = VNode & { __e?: Node };
type Row = { start?: number; elapsed?: number; label: string; target: Element | null };
let renders: Row[] = [];
let changes: Row[] = [];
let action = "";
type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const properties = new Map<Field, boolean | string>();
function element(node?: Node) {
  return node instanceof Element ? node : (node?.parentElement ?? null);
}
function path(el: Element | null) {
  const parts = [];
  for (let node = el; node && node !== stage; node = node.parentElement) {
    const slot = node.getAttribute("data-slot") || node.localName;
    const title = node.getAttribute("data-case");
    if (title) {
      parts.unshift(slot + "(" + title + ")");
      continue;
    }
    const siblings = Array.from(node.parentElement?.children ?? []);
    parts.unshift(slot + (siblings.length > 1 ? "[" + (siblings.indexOf(node) + 1) + "]" : ""));
  }
  return parts.join(" / ") || "stage";
}

function mutations(records: MutationRecord[]) {
  for (const r of records) {
    const target = element(r.target);
    const detail = r.attributeName
      ? r.attributeName +
        " → " +
        (target?.hasAttribute(r.attributeName) ? target.getAttribute(r.attributeName) || "present" : "removed")
      : r.type === "characterData"
        ? "text → " + r.target.textContent
        : "children +" + r.addedNodes.length + " −" + r.removedNodes.length;
    changes.push({ target, label: path(target) + " · " + detail });
  }
  refresh();
}
const observer = new MutationObserver(mutations);
if (instrument) {
  // Preact 10 calls __r before execution. diffed alone also fires for skipped updates.
  const hooks = options as typeof options & { __r?: (node: InternalNode) => void };
  const before = hooks.__r;
  const after = hooks.diffed;
  const pending = new WeakMap<VNode, Row>();
  hooks.__r = (node) => {
    before?.(node);
    if (typeof node.type !== "function" || node.type === Fragment) return;
    if ("Provider" in node.type && node.type.Provider === node.type) return;
    const row = {
      start: performance.now(),
      label: node.type.displayName || node.type.name || "anonymous",
      target: null,
    };
    pending.set(node, row);
    renders.push(row);
  };
  hooks.diffed = (node: InternalNode) => {
    after?.(node);
    const row = pending.get(node);
    if (row) {
      row.elapsed = performance.now() - row.start!;
      row.target = element(node.__e);

      pending.delete(node);
      refresh();
    }
  };
  observer.observe(stage, { subtree: true, childList: true, attributes: true, characterData: true });
}
function snapshot() {
  const records = observer.takeRecords();
  if (records.length) mutations(records);
  // Native value changes do not produce MutationObserver records.
  for (const field of stage.querySelectorAll<Field>("input,textarea,select")) {
    if (field.type === "password" || field.type === "file") continue;
    const checked = field instanceof HTMLInputElement && (field.type === "checkbox" || field.type === "radio");
    const value = checked ? field.checked : field.value;
    if (properties.has(field) && properties.get(field) !== value) {
      const detail = checked ? ".checked → " + value : field.type === "range" ? ".value → " + value : ".value changed";
      changes.push({ label: path(field) + " · " + detail, target: field });
    }
    properties.set(field, value);
  }
  for (const row of renders) if (!row.label.includes(" → ")) row.label += " → " + path(row.target);
  return {
    action,
    renders: renders.map((r) => r.label),
    inclusiveMs: renders.map((r) => r.elapsed),
    changes: changes.map((r) => r.label),
  };
}
function highlight(target: Element | null, color: string) {
  if (!target?.isConnected || target === stage) return;
  target.animate([{ outline: "3px solid " + color }, { outline: "3px solid transparent" }], 650);
}
let frame = 0;
function refresh() {
  if (!manual || frame) return;
  frame = requestAnimationFrame(() => {
    snapshot();
    frame = 0;
    $("action").textContent = action;
    for (const [id, label, rows, color] of [
      ["render", "Preact renders", renders, "#9366fd"],
      ["change", "DOM updates", changes, "#10bf93"],
    ] as const) {
      $(id + "s").textContent = label + " · " + rows.length;
      $(id + "-list").replaceChildren(
        ...rows.map(({ label, target, elapsed }) => {
          const li = document.createElement("li");
          const button = document.createElement("button");
          button.textContent = label + (elapsed === undefined ? "" : " · " + elapsed.toFixed(2) + " ms");
          button.onclick = () => highlight(target, color);
          li.append(button);
          return li;
        }),
      );
    }
  });
}
function begin(label: string) {
  if (manual && action) {
    const previous = snapshot();
    $("history").textContent = [previous.action, ...previous.renders, ...previous.changes, "", $("history").textContent]
      .join("\n")
      .slice(0, 8000);
  }
  observer.takeRecords();
  renders = [];
  changes = [];
  action = label;
  refresh();
}
function mount(count = 1) {
  render(null, stage);
  properties.clear();
  if (instrument) begin("Mount");
  const Preview = customFixture(name) ? fixtures[name] : previews.get(name);
  if (!Preview) throw Error("Missing bench preview " + name);
  stage.classList.toggle("wide", !customFixture(name));
  render(
    Array.from({ length: count }, (_, i) => <article key={i}>{customFixture(name) ? Preview() : <Preview />}</article>),
    stage,
  );
  if (instrument) snapshot();
}
if (manual) {
  window.addEventListener("popstate", switchFixture);
  if (import.meta.hot)
    import.meta.hot.accept("./fixtures", (next) => {
      if (!next) return;
      ({ controlledFixture, controlledTabs, fixtures, hints } = next);
      switchFixture();
    });
  stage.addEventListener("beforeinput", (event) => begin("Edit · " + path(element(event.target as Node))), true);
  stage.addEventListener(
    "input",
    (e) => {
      if (name === "slider") begin("Input · " + path(element(e.target as Node)));
      else refresh();
    },
    true,
  );
  stage.addEventListener(
    "click",
    (e) => {
      if (name !== "slider") begin("Click · " + path(element(e.target as Node)));
    },
    true,
  );
  stage.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" || e.key.startsWith("Arrow")) begin(e.key);
    },
    true,
  );
}
const lab = {
  name: () => name,
  mount,
  begin,
  snapshot,
  binding: (mode: string) => customFixture(name) && render(controlledFixture(name, mode), stage),
  control: (mode: string, initial?: string) => render(controlledTabs(mode, initial), stage),
  unmount: () => render(null, stage),
};
declare global {
  interface Window {
    lab: typeof lab;
  }
}
window.lab = lab;
mount();
