import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parsePreset, presetAttributes, presetCss } from "@preact-shad/ui/lib/preset.mjs";
import { readConfig, writeConfig } from "./config.js";

const start = "/* preact-shad preset start */";
const end = "/* preact-shad preset end */";

export function apply(cwd: string, file: string): void {
  const config = readConfig(cwd);
  if (config === null) throw new Error("No components.json found. Run preact-shad init first.");
  const preset = parsePreset(readFileSync(path.resolve(cwd, file), "utf8"));
  if (preset === null) throw new Error("Invalid preset. Export preset.json from Create.");
  const cssFile = path.resolve(cwd, config.css);
  const htmlFile = path.join(cwd, "index.html");
  const css = readFileSync(cssFile, "utf8");
  const attrs = Object.entries(presetAttributes(preset)).map(([key, value]) => `${key}="${value}"`).join(" ");
  const html = existsSync(htmlFile) ? readFileSync(htmlFile, "utf8") : null;
  const nextHtml = html?.replace(/<html\b([^>]*)>/i, (_, attributes: string) => {
    const rest = attributes.replace(/\s+data-(?:style|base-color|menu-style|menu-accent)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
    return `<html${rest.trimEnd()} ${attrs}>`;
  });
  const before = css.indexOf(start);
  const after = css.indexOf(end);
  if ((before === -1) !== (after === -1) || (before !== -1 && before >= after)) {
    throw new Error("Invalid preset markers in the CSS entry file.");
  }
  const rule = `${start}\n${presetCss(preset)}\n${end}`;
  const nextCss = before === -1 ? `${css.trimEnd()}\n\n${rule}\n` : css.slice(0, before) + rule + css.slice(after + end.length);
  writeFileSync(cssFile, nextCss);
  if (nextHtml !== undefined && nextHtml !== html) writeFileSync(htmlFile, nextHtml);
  else if (html === null || !html.includes(attrs)) console.log(`Set these attributes on the document root: ${attrs}`);
  writeConfig(cwd, { ...config, style: preset.style, baseColor: preset.baseColor });
  console.log(`Applied preset to ${config.css}.`);
}
