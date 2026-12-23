# Distribution and copy-only setup

There is no npm package to install for the framework or UI. The [starter](../packages/starter) ships typed Hono + Preact glue directly in `lib/preact/`, and UI components copy into `src/` via [scripts/ui.ts](../scripts/ui.ts).

## Create a project

Scaffold a standalone app from the public repository with Bun 1.5:

```sh
curl -fsSL https://raw.githubusercontent.com/0xjimmy/preact/main/scripts/create.ts | bun - my-app
cd my-app
bun install
bun run check
bun run preview
```

[scripts/create.ts](../scripts/create.ts) downloads only `packages/starter` from the GitHub archive (or `--from packages/starter` locally), checks for file collisions and symlinks before writing, preserves unrelated files and sets the app name in `package.json`. Run `bun dev` for editing.

## Use an existing project

Set Preact as the JSX runtime in `tsconfig.json` and download the copy script once:

```sh
curl -fsSL https://raw.githubusercontent.com/0xjimmy/preact/main/scripts/ui.ts -o scripts/ui.ts
```

Use the [starter TypeScript settings](../packages/starter/tsconfig.json). The JSX import source is `preact`.

| Local path in starter             | Purpose                                                             |
| --------------------------------- | ------------------------------------------------------------------- |
| `lib/preact/server`               | Hono page handlers, documents, streams, fragments and islands       |
| `lib/preact/client`               | Island activation, navigation, prefetch and fragment loading        |
| `lib/preact/cache`                | Public data, page stores and disk adapter (`lib/preact/cache/file`) |
| `lib/preact/build`                | Bun development, build, prerender and preview                       |
| `lib/preact/cloudflare/index.mjs` | Cloudflare output packager for `cf`                                 |
| `scripts/ui.ts`                   | Copy-only UI installer (`bun run add <component>`)                  |

## Use the UI

### Copy components

In a starter app (or after downloading `scripts/ui.ts`), copy the theme stylesheet and any controls into `src/`. Use relative imports such as `./components/ui/button` from `src/app.tsx`, or `@/` when configured in `tsconfig.json`.

```sh
bun run add styles button
```

The [registry](../packages/ui/registry.json) maps names to source entries. [scripts/registry.ts](../scripts/registry.ts) follows local imports and emits per-component file bundles (`r/<name>.json`) plus `r/index.json` with external npm dependencies. `scripts/ui.ts` copies only missing files, preserves local edits unless `--force` is passed and reports any missing npm dependencies (or installs them with `--install`). The Manual tab on each component page uses the same `/r` JSON files.

Import the local theme in `src/index.css`:

```css
@import "tailwindcss";
@import "./styles/globals.css";
```

To support a saved theme without flash, put [ThemeScript](api.md#set-the-theme-before-the-first-paint) first in the document head.

### Compile the CSS

Use the app's Tailwind v4 build if it already has one. Otherwise, install the CLI and compile the stylesheet after style changes:

```sh
bun add -d tailwindcss@4 @tailwindcss/cli@4
bunx --no-install @tailwindcss/cli -i ./src/index.css -o ./src/ui.css --minify
```

In the starter, set the `style` entry in `build.ts` to `"./src/ui.css"`. Pass `styles: [assets.style]` to the page. See the [combined example](http://localhost:5173/docs/structure#example).

## Legacy local archive

`bun run build:cli` still stages the legacy combined package in `dist/package` and `dist/cli`, and `bun run create:app ../my-app` remains usable while transitioning from `preact.tgz`. New apps should use the standalone starter above.
