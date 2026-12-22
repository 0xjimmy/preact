import limits from "./component-limits.json";
import ts from "typescript";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const tracked = [
  "read",
  "write",
  "setter",
  "batch",
  "computed",
  "signal",
  "useState",
  "useReducer",
  "useEffect",
  "useLayoutEffect",
  "useSignalEffect",
  "effect",
  "createContext",
  "useContext",
  "useSignal",
  "useComputed",
  "useRef",
  "useControllable",
  "subscribe",
  "setTimeout",
];
const inventory: {
  path: string;
  lines: number;
  bytes: number;
  elements: number;
  tags: string[];
  divs: number;
  handlers: number;
  calls: Record<string, number[]>;
  imports: string[];
}[] = [];
let failures = 0;
for (const file of readdirSync("packages/ui/src", { recursive: true, encoding: "utf8" }).sort()) {
  if (!/\.tsx?$/.test(file)) continue;
  const path = join("packages/ui/src", file);
  const code = readFileSync(path, "utf8");
  const source = ts.createSourceFile(path, code, ts.ScriptTarget.Latest, true);
  const calls: Record<string, number[]> = {};
  const aliases = new Map<string, string>();
  const imports: string[] = [];
  const tags: string[] = [];
  let elements = 0,
    divs = 0,
    handlers = 0;
  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) imports.push(node.moduleSpecifier.getText(source).slice(1, -1));
    if (ts.isImportSpecifier(node)) aliases.set(node.name.text, node.propertyName?.text ?? node.name.text);
    if (ts.isCallExpression(node)) {
      const raw = ts.isPropertyAccessExpression(node.expression)
        ? node.expression.name.text
        : node.expression.getText(source);
      const name = aliases.get(raw) ?? raw;
      if (tracked.includes(name))
        (calls[name] ??= []).push(source.getLineAndCharacterOfPosition(node.getStart()).line + 1);
      if (name === "useState" || name === "useReducer") failures++;
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(source);
      tags.push(tag);
      if (/^[a-z]/.test(tag)) elements++;
      if (tag === "div") divs++;
    }
    if (ts.isJsxAttribute(node) && /^on[A-Z]/.test(node.name.getText(source))) handlers++;
    ts.forEachChild(node, visit);
  }
  visit(source);
  inventory.push({
    path,
    lines: code.trimEnd().split("\n").length,
    bytes: Buffer.byteLength(code),
    elements,
    tags,
    divs,
    handlers,
    calls,
    imports,
  });
}
// File limits cover the pilot implementations. Other modules still get the global hook checks.
for (const [name, budget] of Object.entries(limits)) {
  const path = "packages/ui/src/components/ui/" + name + ".tsx";
  const row = inventory.find((row) => row.path === path);
  if (!row) throw Error("Missing component under review " + path);
  if (
    (name === "checkbox" || name === "switch") &&
    (row.tags.join() !== "input" ||
      row.imports.some((id) => id.startsWith(".") && !["../../lib/utils", "../../lib/writable-signal"].includes(id)))
  ) {
    console.error(path, "Keep the native input in this file. Review wrapper or helper dependencies.");
    failures++;
  }
  const counts: Record<string, number> = { elements: row.elements, handlers: row.handlers };
  for (const key of tracked) {
    if (key in budget || (key !== "useContext" && key !== "batch")) counts[key] = row.calls[key]?.length ?? 0;
  }
  const maximum: Record<string, number> = budget;
  for (const [key, count] of Object.entries(counts)) {
    const limit = maximum[key] ?? 0;
    if (count <= limit) continue;
    console.error(path, key, count, "exceeds", limit, "at lines", row.calls[key] ?? "see JSX");
    failures++;
  }
}
if (process.argv.includes("--json")) console.log(JSON.stringify(inventory, null, 2));
else {
  const filter = process.argv[2] ?? "";
  for (const row of inventory.filter((row) => row.path.includes(filter))) {
    const uses = Object.entries(row.calls).map(([name, lines]) => name + "@" + lines.join(","));
    console.log(row.path, row.lines + "L", row.divs + "/" + row.elements + " divs/native", ...uses);
  }
  console.log(inventory.length, "modules scanned.", failures, "rule failures. Review effects and context manually.");
}
if (failures) process.exitCode = 1;
