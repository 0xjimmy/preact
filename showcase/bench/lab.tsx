import "../src/index.css";
import { Fragment, options, render, type VNode } from "preact";
import { controlledFixture, controlledTabs, fixtures, hints, type Name } from "./fixtures";

const $ = (id: string) => document.getElementById(id)!;
const stage = $("stage");
const params = new URLSearchParams(location.search);
const manual = !params.has("auto");
const instrument = !params.has("clean");
const select = $("fixture") as HTMLSelectElement;
for (const key of Object.keys(hints)) select.add(new Option(key, key));
select.value = params.get("name") ?? "accordion";
if (!select.value) throw Error("Unknown component");
const name = select.value as Name;
$("hint").textContent = hints[name];
select.onchange = () => { location.search = "?name=" + select.value; };
$("theme").onclick = () => document.documentElement.classList.toggle("dark");
$("direction").onclick = () => { stage.dir = stage.dir === "rtl" ? "ltr" : "rtl"; };

type InternalNode = VNode & { __e?: Node };
type Row = { start?: number; elapsed?: number; label: string; target: Element | null };
let renders: Row[] = [];
let changes: Row[] = [];
let action = "";
const properties = new Map<HTMLInputElement, boolean | string>();
function element(node?: Node) {
  return node instanceof Element ? node : node?.parentElement ?? null;
}
function path(el: Element | null) {
  const parts = [];
  for (let node = el; node && node !== stage; node = node.parentElement) {
    const slot = node.getAttribute("data-slot") || node.localName;
    const title = node.getAttribute("data-case");
    if (title) { parts.unshift(slot + "(" + title + ")"); continue; }
    const siblings = Array.from(node.parentElement?.children ?? []);
    parts.unshift(slot + (siblings.length > 1 ? '[' + (siblings.indexOf(node) + 1) + ']' : ''));
  }
  return parts.join(" / ") || "stage";
}

function mutations(records: MutationRecord[]) {
  for (const r of records) {
    const target = element(r.target);
    const detail = r.attributeName ? r.attributeName + " → " + ((target?.hasAttribute(r.attributeName) ? target.getAttribute(r.attributeName) || "present" : "removed"))
      : r.type === "characterData" ? "text → " + r.target.textContent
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
  hooks.__r = node => {
    before?.(node);
    if (typeof node.type !== "function" || node.type === Fragment) return;
    if ("Provider" in node.type && node.type.Provider === node.type) return;
    const row = { start: performance.now(), label: node.type.displayName || node.type.name || "anonymous", target: null };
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
  for (const input of stage.querySelectorAll("input")) {
    const property = input.type === "range" ? "value" : "checked";
    if (properties.has(input) && properties.get(input) !== input[property])
      changes.push({ label: path(input) + " · ." + property + " → " + input[property], target: input });
    properties.set(input, input[property]);
  }
  for (const row of renders) if (!row.label.includes(" → ")) row.label += " → " + path(row.target);
  return { action, renders: renders.map(r => r.label), inclusiveMs: renders.map(r => r.elapsed), changes: changes.map(r => r.label) };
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
      ["render", "Preact renders", renders, "#9366fd"], ["change", "DOM updates", changes, "#10bf93"],
    ] as const) {
      $(id + "s").textContent = label + " · " + rows.length;
      $(id + "-list").replaceChildren(...rows.map(({label, target, elapsed}) => {
        const li = document.createElement("li");
        const button = document.createElement("button");
        button.textContent = label + (elapsed === undefined ? "" : " · " + elapsed.toFixed(2) + " ms");
        button.onclick = () => highlight(target, color);
        li.append(button);
        return li;
      }));
    }
  });
}
function begin(label: string) {
  if (manual && action) {
    const previous = snapshot();
    $("history").textContent = [previous.action, ...previous.renders, ...previous.changes, "", $("history").textContent].join("\n").slice(0, 8000);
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
  render(Array.from({length: count}, (_, i) => <article key={i}>{fixtures[name]()}</article>), stage);
  if (instrument) snapshot();
}
if (manual) {
  if (name === "slider") {
    stage.addEventListener("input", e => begin("Input · " + path(element(e.target as Node))), true);
  } else stage.addEventListener("click", e => begin("Click · " + path(element(e.target as Node))), true);
  stage.addEventListener("keydown", e => { if (e.key === "Escape" || e.key.startsWith("Arrow")) begin(e.key); }, true);
  $("reset").onclick = () => mount();
  $("clear").onclick = () => { begin("Trace cleared"); $("history").textContent = ""; };
}
const lab = {
  mount, begin, snapshot,
  binding: (mode: string) => render(controlledFixture(name, mode), stage),
  control: (mode: string, initial?: string) => render(controlledTabs(mode, initial), stage),
  unmount: () => render(null, stage),
};
declare global { interface Window { lab: typeof lab } }
window.lab = lab;
mount();
