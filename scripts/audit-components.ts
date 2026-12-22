import ts from "typescript";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const tracked = ["useState", "useReducer", "useEffect", "useLayoutEffect", "useSignalEffect", "effect",
  "createContext", "useContext", "useSignal", "useComputed", "useRef", "useControllable", "subscribe", "setTimeout"];
const inventory = [];
let failures = 0;
for (const file of readdirSync("ui/src", { recursive: true, encoding: "utf8" }).sort()) {
  if (!/\.tsx?$/.test(file)) continue;
  const path = join("ui/src", file);
  const code = readFileSync(path, "utf8");
  const source = ts.createSourceFile(path, code, ts.ScriptTarget.Latest, true);
  const calls: Record<string, number[]> = {};
  const aliases = new Map<string,string>();
  const imports: string[] = [];
  let elements = 0, divs = 0, handlers = 0;
  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) imports.push(node.moduleSpecifier.getText(source).slice(1,-1));
    if (ts.isImportSpecifier(node)) aliases.set(node.name.text, node.propertyName?.text ?? node.name.text);
    if (ts.isCallExpression(node)) {
      const raw = ts.isPropertyAccessExpression(node.expression) ? node.expression.name.text : node.expression.getText(source);
      const name = aliases.get(raw) ?? raw;
      if (tracked.includes(name)) (calls[name] ??= []).push(source.getLineAndCharacterOfPosition(node.getStart()).line + 1);
      if (name === "useState" || name === "useReducer") failures++;
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(source);
      if (/^[a-z]/.test(tag)) elements++;
      if (tag === "div") divs++;
    }
    if (ts.isJsxAttribute(node) && /^on[A-Z]/.test(node.name.getText(source))) handlers++;
    ts.forEachChild(node, visit);
  }
  visit(source);
  inventory.push({path, lines:code.trimEnd().split("\n").length, bytes:Buffer.byteLength(code), elements, divs, handlers, calls, imports});
}
if (process.argv.includes("--json")) console.log(JSON.stringify(inventory,null,2));
else {
  const filter = process.argv[2] ?? "";
  for (const row of inventory.filter(row => row.path.includes(filter))) {
    const uses = Object.entries(row.calls).map(([name,lines]) => name + "@" + lines.join(","));
    console.log(row.path, row.lines + "L", row.divs + "/" + row.elements + " divs/native", ...uses);
  }
  console.log(inventory.length, "modules scanned.", failures, "state/reducer calls. Review effects and context manually.");
}
if (failures) process.exitCode = 1;
