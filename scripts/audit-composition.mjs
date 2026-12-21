import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const require = createRequire(new URL("../apps/demo/package.json", import.meta.url));
const ts = require("typescript");
const root = "apps/demo/src";
const controls = new Set(["button", "input", "select", "textarea", "summary", "details", "dialog", "pre", "table", "progress", "meter"]);
const modules = {};

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) { walk(path); continue; }
    if (!path.endsWith(".tsx")) continue;

    const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const imports = new Map();
    const uses = new Set();
    const native = [];
    const deepImports = [];
    for (const statement of source.statements) {
      if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
      const moduleName = statement.moduleSpecifier.text;
      if (moduleName.includes("packages/ui/src") && !moduleName.endsWith("?raw")) deepImports.push(moduleName);
      const bindings = statement.importClause?.namedBindings;
      if (moduleName !== "@preact-shad/ui" || !bindings || !ts.isNamedImports(bindings)) continue;
      for (const binding of bindings.elements) imports.set(binding.name.text, binding.propertyName?.text ?? binding.name.text);
    }
    function visit(node) {
      if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ts.isIdentifier(node.tagName)) {
        const tag = node.tagName.text;
        const component = imports.get(tag);
        if (component) uses.add(component);
        if (controls.has(tag)) {
          const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
          native.push({ tag, line: line + 1 });
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
    modules[path] = { library: [...uses].sort(), native, deepImports };
  }
}

walk(root);
if (process.argv.includes("--inventory")) {
  console.log(JSON.stringify(modules, null, 2));
} else {
  for (const [path, { native, deepImports }] of Object.entries(modules)) {
    if (native.length || deepImports.length) {
      console.log(path, [...native.map(({ tag, line }) => `${tag}:${line}`), ...deepImports].join(" "));
    }
  }
  const files = Object.values(modules);
  console.log(`Scanned ${files.length} JSX modules. Found ${files.flatMap(({ native }) => native).length} native control and display elements for review, and ${files.flatMap(({ deepImports }) => deepImports).length} direct UI source imports.`);
}
