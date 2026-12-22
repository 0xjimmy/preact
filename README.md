# [preact-ui](https://github.com/0xjimmy/preact-ui)

Copy Preact, Signals and Tailwind v4 components into your app. The [UI library](packages/ui/src) uses Lucide Preact icons. The [showcase](packages/docs/src) uses Vite and preact-iso.

The workspaces are `@0xjimmy/preact-ui-components` and `@0xjimmy/preact-ui-docs`. The installer uses `@0xjimmy/preact-ui`.

## Application framework

Read the [native Preact specification](docs/framework.md), [API examples](docs/api.md), and [implementation plan](docs/implementation.md).

## Develop

Use Bun 1.5 from the repository root. The browser checks also need Chromium.

```sh
bun install --frozen-lockfile
bun dev
```

Open [Components](http://localhost:5173/docs/components), [AI Elements](http://localhost:5173/docs/ai-elements) or the [inspector](http://localhost:5173/bench?name=tabs).

| Task                                                      | Command                                  |
| --------------------------------------------------------- | ---------------------------------------- |
| Test the installer, components and docs                   | `bun test`                               |
| Run Bun lint and tests                                    | `bun lint`                               |
| Format a file                                             | `bun fmt path/to/file.tsx`               |
| Delete builds and generated source lists                  | `bun run clean`                          |
| Typecheck, rebuild site and CLI, verify routes and copies | `bun run check`                          |
| Check every registry entry and run scripted interactions  | `bun bench`                              |
| Measure page load and rendering                           | `bun bench --page /docs/components/tabs` |
| Capture the primary previews                              | `bun bench --visual`                     |

Read the [design rules](docs/design.md), [test guide](docs/testing.md) and [component inventory](docs/components.md).

## Build outputs

- `bun run build` creates the static site in `packages/docs/dist`. Vite builds the client. Bun runs a temporary SSR bundle to write HTML for each route. Deploy only the static site.
- `bun run build:cli` creates the installer in `dist/cli`. The installer and manual docs use the same source lists. Use `bun run registry` to refresh `packages/docs/public/r`.
- `bun bench` builds the inspector separately to keep component names in traces. The SSR and inspector bundles are temporary. Cleanup preserves reports and baselines under `bench/results`.

## Copy components

Install missing dependencies with your package manager. For a Vite project, add `tailwindcss()` from `@tailwindcss/vite` to the plugins.

```sh
bun add preact @preact/signals lucide-preact
bun add -d tailwindcss @tailwindcss/vite
```

Follow [Installation](http://localhost:5173/docs/installation) to copy the theme. Keep local overrides after these imports.

```css
@import "tailwindcss";
@import "./styles/globals.css";
```

Choose Manual on a component page and copy each missing file under `src`. The CLI copies the same files, including type imports, re-exports and CSS dependencies. It preserves existing files and configuration.

Until publication, use Manual or run `bun run build:cli` here and then `bun ../preact-ui/dist/cli/add.js add styles accordion` in a sibling app. The published command format is `bunx @0xjimmy/preact-ui add accordion`.

## Showcase configuration

Set optional public values in `packages/docs/.env.local`. Restart Vite or rebuild after editing. See [site config](packages/docs/src/site/config.ts).

| Setting                | Default                                          |
| ---------------------- | ------------------------------------------------ |
| VITE_REPOSITORY_URL    | https://github.com/0xjimmy/preact-ui             |
| VITE_REPOSITORY_REF    | main                                             |
| VITE_SOURCE_URL        | /r                                               |
| VITE_UI_PACKAGE        | Name in packages/ui/package.json                 |
| VITE_INSTALLER_PACKAGE | Name in [installer.json](scripts/installer.json) |

[MIT](LICENSE)
