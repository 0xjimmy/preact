# [preact-ui](https://github.com/0xjimmy/preact-ui)

Copy Preact, Signals and Tailwind v4 components into your app. The [UI library](packages/ui/src) uses Lucide Preact icons. The [showcase](packages/docs/src) is a Preact 11 application on Hono. Bun builds its browser modules and serves the same Fetch handler locally.

Use `@0xjimmy/preact` for framework subpaths, UI and styles. The existing `@0xjimmy/preact-ui-components` workspace and `@0xjimmy/preact-ui` installer remain available.

## Application framework

Read the [native Preact specification](docs/framework.md), [API examples](docs/api.md), and [implementation plan](docs/implementation.md).

Start with the [standalone app](packages/starter) or [open the framework guides](http://localhost:5173/docs/framework) after starting the docs.
The [build guide](docs/build.md) explains the output. See [packaging](docs/package.md) for the local `create` and `add` commands.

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
| Run the standalone starter                                | `bun run --cwd packages/starter dev`     |
| Run framework browser checks                              | `bun run test:framework`                 |
| Serve the last docs build                                 | `bun run preview`                        |
| Check every registry entry and run scripted interactions  | `bun bench`                              |
| Measure page load and rendering                           | `bun bench --page /docs/components/tabs` |
| Capture the primary previews                              | `bun bench --visual`                     |

Read the [design rules](docs/design.md), [test guide](docs/testing.md) and [component inventory](docs/components.md).

## Build outputs

- `bun run build` creates the docs app. Serve `packages/docs/dist/public` as static files and send other requests to `packages/docs/dist/server/index.js`. The manifest stays outside public output.
- `bun run build:static` produces files only and lists the live endpoints that need a server.
- `bun run build:cf` prepares [Cloudflare Build Output](docs/cloudflare.md) for the docs. Use Node.js 24 for the Cloudflare tools.
- `bun run build:starter` builds the small reference app in `packages/starter/dist`.
- `bun run build:cli` creates the standalone installer in `dist/cli` and the combined package in `dist/package`. Run `bun run registry` to refresh the public copies.
- `bun bench` builds the inspector separately. Cleanup preserves reports and baselines under `bench/results`.

## Copy components

Install missing dependencies with your package manager. The docs use the Tailwind CLI to produce a CSS entry.

```sh
bun add preact @preact/signals lucide-preact
bun add -d tailwindcss @tailwindcss/cli
```

Follow [Installation](http://localhost:5173/docs/installation) to copy the theme. Keep local overrides after these imports.

```css
@import "tailwindcss";
@import "./styles/globals.css";
```

Choose Manual on a component page and copy each missing file under `src`. The CLI copies the same files, including type imports, re-exports and CSS dependencies. It preserves existing files and configuration.

The [UI registry](packages/ui/registry.json) is a local list of component names and source paths. The build follows each file's imports to create the installer and the Manual files under `/r`. No registry service is required.

For a theme toggle, put [`ThemeScript`](packages/ui/src/components/theme.tsx) first in the root [document head](docs/api.md#set-the-theme-before-the-first-paint). It applies the saved mode before the stylesheet and the application load.

Until publication, use Manual or run `bun run build:cli` here and then `bun ../preact-ui/dist/cli/add.js add styles accordion` in a sibling app. The published command format is `bunx @0xjimmy/preact-ui add accordion`.

## Showcase configuration

Set optional public values in `packages/docs/.env.local`. Restart the dev server or rebuild after editing. The [docs preparation script](packages/docs/prepare.ts) also accepts the previous `VITE_` prefix for these five settings. Use `SITE_ORIGIN` to generate a sitemap with absolute URLs.

| Setting                | Default                                          |
| ---------------------- | ------------------------------------------------ |
| SITE_REPOSITORY_URL    | https://github.com/0xjimmy/preact-ui             |
| SITE_REPOSITORY_REF    | main                                             |
| SITE_SOURCE_URL        | /r                                               |
| SITE_UI_PACKAGE        | Name in packages/ui/package.json                 |
| SITE_INSTALLER_PACKAGE | Name in [installer.json](scripts/installer.json) |

[MIT](LICENSE)
