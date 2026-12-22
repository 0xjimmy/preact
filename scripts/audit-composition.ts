import { readdirSync, readFileSync } from "node:fs";
import ts from "typescript";
import { join } from "node:path";

const root = "showcase/src";
const controls = new Set(["button", "input", "select", "textarea", "summary", "details", "dialog", "pre", "table", "progress", "meter"]);
type Usage = { library: string[]; native: { tag: string; line: number }[]; deepImports: string[] };
const modules: Record<string, Usage> = {};
const violations: string[] = [];
const bindings = new Map([
  ["checked", ["Checkbox", "Switch"]], ["pressed", ["Toggle"]], ["open", ["Collapsible", "Dialog", "AlertDialog"]],
  ["value", ["ToggleGroup", "Tabs", "Select", "Slider", "RangeSlider", "RadioGroup", "DropdownMenuRadioGroup", "ContextMenuRadioGroup", "MenubarRadioGroup"]],
]);

function checkBinding(node: ts.JsxOpeningElement | ts.JsxSelfClosingElement, component: string, path: string) {
  const props = new Map<string,ts.Expression>();
  for (const prop of node.attributes.properties) {
    if (ts.isJsxAttribute(prop) && prop.initializer && ts.isJsxExpression(prop.initializer) && prop.initializer.expression)
      props.set(prop.name.getText(), prop.initializer.expression);
  }
  for (const [key, names] of bindings) {
    if (!names.includes(component)) continue;
    const value = props.get(key);
    const signal = value && ts.isPropertyAccessExpression(value) && value.name.text === "value" ? value.expression : value;
    const handler = props.get("on" + key[0]!.toUpperCase() + key.slice(1) + "Change");
    if (!signal || !ts.isIdentifier(signal) || !handler || !ts.isArrowFunction(handler)) continue;
    const body = handler.body;
    const only = ts.isBlock(body) && body.statements.length === 1 ? body.statements[0] : body;
    if (!only) continue;
    const expr = ts.isExpressionStatement(only) ? only.expression : only;
    const op = ts.isParenthesizedExpression(expr) ? expr.expression : expr;
    if (ts.isBinaryExpression(op) && op.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
        op.left.getText() === signal.text + ".value" && op.right.getText() === handler.parameters[0]?.name.getText()) {
      const line = node.getSourceFile().getLineAndCharacterOfPosition(node.getStart()).line + 1;
      violations.push(path + ":" + line + " " + component + " can bind directly to " + signal.text);
    }
  }
}

function walk(directory: string) {
  for (const entry of readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) { walk(path); continue; }
    if (!/\.tsx?$/.test(path)) continue;

    const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
    const imports = new Map<string, string>();
    const uses = new Set<string>();
    const native: Usage["native"] = [];
    const deepImports: string[] = [];
    for (const statement of source.statements) {
      if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
      const moduleName = statement.moduleSpecifier.text;
      if (moduleName.includes("ui/src") && !moduleName.endsWith("?raw")) deepImports.push(moduleName);
      const bindings = statement.importClause?.namedBindings;
      if (moduleName !== "@preact-shad/ui" || !bindings || !ts.isNamedImports(bindings)) continue;
      for (const binding of bindings.elements) imports.set(binding.name.text, binding.propertyName?.text ?? binding.name.text);
    }
    function visit(node: ts.Node) {
      if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ts.isIdentifier(node.tagName)) {
        const tag = node.tagName.text;
        const component = imports.get(tag);
        if (component) { uses.add(component); checkBinding(node, component, path); }
        if (controls.has(tag)) {
          const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
          native.push({ tag, line: line + 1 });
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
    if (deepImports.length) violations.push(path + " imports private UI source " + deepImports.join(", "));
    modules[path] = { library: [...uses].sort(), native, deepImports };
  }
}

walk(root);
if (violations.length) {
  console.error(violations.join("\n"));
  process.exitCode = 1;
}
if (process.argv.includes("--inventory")) {
  console.log(JSON.stringify(modules, null, 2));
} else {
  for (const [path, { native, deepImports }] of Object.entries(modules)) {
    if (native.length || deepImports.length) {
      console.log(path, [...native.map(({ tag, line }) => `${tag}:${line}`), ...deepImports].join(" "));
    }
  }
  const files = Object.values(modules);
  console.log(`Scanned ${files.length} TypeScript modules. Found ${files.flatMap(({ native }) => native).length} native control and display elements for review, and ${files.flatMap(({ deepImports }) => deepImports).length} direct UI source imports.`);
}
