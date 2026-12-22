import { test, expect } from "bun:test";
import ts from "typescript";
const violations: string[] = [];
const bindings = new Map([
  ["checked", ["Checkbox", "Switch"]],
  ["pressed", ["Toggle"]],
  ["open", ["Collapsible", "Dialog", "AlertDialog"]],
  [
    "value",
    [
      "ToggleGroup",
      "Tabs",
      "Select",
      "Slider",
      "RangeSlider",
      "RadioGroup",
      "DropdownMenuRadioGroup",
      "ContextMenuRadioGroup",
      "MenubarRadioGroup",
    ],
  ],
]);

function checkBinding(node: ts.JsxOpeningElement | ts.JsxSelfClosingElement, component: string, path: string) {
  const props = new Map<string, ts.Expression>();
  for (const prop of node.attributes.properties) {
    if (
      ts.isJsxAttribute(prop) &&
      prop.initializer &&
      ts.isJsxExpression(prop.initializer) &&
      prop.initializer.expression
    )
      props.set(prop.name.getText(), prop.initializer.expression);
  }
  for (const [key, names] of bindings) {
    if (!names.includes(component)) continue;
    const value = props.get(key);
    const signal =
      value && ts.isPropertyAccessExpression(value) && value.name.text === "value" ? value.expression : value;
    const handler = props.get("on" + key[0]!.toUpperCase() + key.slice(1) + "Change");
    if (!signal || !ts.isIdentifier(signal) || !handler || !ts.isArrowFunction(handler)) continue;
    const body = handler.body;
    const only = ts.isBlock(body) && body.statements.length === 1 ? body.statements[0] : body;
    if (!only) continue;
    const expr = ts.isExpressionStatement(only) ? only.expression : only;
    const op = ts.isParenthesizedExpression(expr) ? expr.expression : expr;
    if (
      ts.isBinaryExpression(op) &&
      op.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      op.left.getText() === signal.text + ".value" &&
      op.right.getText() === handler.parameters[0]?.name.getText()
    ) {
      const line = node.getSourceFile().getLineAndCharacterOfPosition(node.getStart()).line + 1;
      violations.push(path + ":" + line + " " + component + " can bind directly to " + signal.text);
    }
  }
}

test("docs use public UI imports and bind writable signals directly", async () => {
  for (const path of new Bun.Glob("packages/docs/src/**/*.ts{,x}").scanSync(".")) {
    const source = ts.createSourceFile(path, await Bun.file(path).text(), ts.ScriptTarget.Latest, true);
    const imports = new Map<string, string>();
    for (const statement of source.statements) {
      if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
      const moduleName = statement.moduleSpecifier.text;
      if (moduleName.includes("ui/src") && !moduleName.endsWith("?raw"))
        violations.push(path + " imports " + moduleName);
      const bindings = statement.importClause?.namedBindings;
      if (moduleName !== "@0xjimmy/preact-ui-components" || !bindings || !ts.isNamedImports(bindings)) continue;
      for (const binding of bindings.elements)
        imports.set(binding.name.text, binding.propertyName?.text ?? binding.name.text);
    }
    function visit(node: ts.Node) {
      if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ts.isIdentifier(node.tagName)) {
        const tag = node.tagName.text;
        const component = imports.get(tag);
        if (component) {
          checkBinding(node, component, path);
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  expect(violations).toEqual([]);
});

test("UI modules meet hook and markup limits", async () => {
  await Bun.$`bun bench/audit.ts --json`.quiet();
});
