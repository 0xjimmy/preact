import path from "node:path";
import { apply } from "./apply.js";
import { add } from "./add.js";
import { init } from "./init.js";
import { inspect } from "./inspect.js";
import { list } from "./list.js";

const HELP = `preact-shad - shadcn-style components for Preact

Usage:
  preact-shad init [options]        Set up components.json, CSS and helpers
  preact-shad add <components...>  Add components to the project
  preact-shad apply <preset.json> Apply a Create preset
  preact-shad list                Show available components
  preact-shad search <query>      Find registry items
  preact-shad view <items...>     Inspect registry items
  preact-shad info                Print project config

Options:
  --cwd <dir>        Project directory (default: current directory)
  --css <file>       CSS entry file for init (default: src/index.css)
  --overwrite        Replace existing files
  --no-install       Do not install npm dependencies
  --help             Show this help
`;

type Parsed = {
  command: string | undefined;
  names: string[];
  flags: Set<string>;
  options: Map<string, string>;
};

function parse(argv: string[]): Parsed {
  const names: string[] = [];
  const flags = new Set<string>();
  const options = new Map<string, string>();
  let command: string | undefined;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] ?? "";
    if (arg.startsWith("--")) {
      const [key, inline] = arg.slice(2).split("=", 2);
      if (key === undefined) continue;
      if (inline !== undefined) options.set(key, inline);
      else if (["cwd", "css"].includes(key)) {
        const next = argv[i + 1];
        if (next !== undefined && !next.startsWith("--")) {
          options.set(key, next);
          i += 1;
        }
      } else flags.add(key);
    } else if (command === undefined) command = arg;
    else names.push(arg);
  }
  return { command, names, flags, options };
}

export async function run(argv: string[]): Promise<void> {
  const { command, names, flags, options } = parse(argv);
  const cwd = path.resolve(options.get("cwd") ?? process.cwd());
  const install = !flags.has("no-install");
  const overwrite = flags.has("overwrite");

  if (command === undefined || command === "help" || flags.has("help")) {
    console.log(HELP);
    return;
  }
  if (command === "init") {
    init({ cwd, install, overwrite, css: options.get("css") });
    return;
  }
  if (command === "add") {
    add({ cwd, names, install, overwrite });
    return;
  }
  if (command === "apply") {
    const [file, extra] = names;
    if (file === undefined || extra !== undefined) throw new Error("Usage: preact-shad apply <preset.json>");
    apply(cwd, file);
    return;
  }
  if (command === "search" || command === "view" || command === "info") {
    inspect(cwd, command, names);
    return;
  }
  if (command === "list") {
    list(cwd);
    return;
  }
  throw new Error(`Unknown command: ${command}. Run preact-shad --help.`);
}
