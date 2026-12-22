# preact-shad

Copy TypeScript, TSX and CSS into a Preact app. Components use native HTML, Preact Signals, Lucide Preact and Tailwind CSS v4.

## Develop

Use Bun 1.5. Run these commands from the repository root.

```sh
bun install --frozen-lockfile
bun run dev
```

Open [the showcase](http://localhost:5173/docs/components).

- Run `bun run lint` to audit both packages without writing files. It checks that showcase resolves the workspace UI. It compares each existing manual, site and CLI source list with the library, including all local dependencies. A clean checkout can omit generated directories.
- Run `bun run check` to typecheck, rebuild the site and CLI, require all three sets of source lists and verify the catalog. Use this after a UI edit. The dev server refreshes the manual files when UI source changes.
- Follow the [component rules](docs/component-rules.md) and record results in the [review queue](docs/component-review.md).

See the [benchmark guide](docs/benchmarking.md). Open the [render inspector](http://localhost:5173/bench.html?name=tabs) on the development server.

- [ui](ui/src) contains the components, helpers and styles. [The registry](ui/registry.json) maps each install name to an entry file.
- [showcase](showcase/src) contains the Preact and preact-iso app. Vite compiles the site and Tailwind. The production output in `showcase/dist` needs only a static file server.

The development and production commands prepare the source files for Manual installation. Run `bun run registry` to refresh them after you edit the UI source.

## Configure the showcase

[The site configuration](showcase/src/site/config.ts) reads optional public settings from `showcase/.env.local`. Restart the dev server or rebuild after a change.

| Setting | Purpose | Default |
| --- | --- | --- |
| `VITE_REPOSITORY_URL` | GitHub project URL, without a branch or file path | Hide project links |
| `VITE_REPOSITORY_REF` | Branch, tag or commit for source links | `main` |
| `VITE_SOURCE_URL` | Base URL for the Manual source lists | `/r` on this site |
| `VITE_UI_PACKAGE` | Package name shown in examples | Name from `ui/package.json` |
| `VITE_INSTALLER_PACKAGE` | Package shown in CLI examples | `@0xjimmy/preact-ui` from [installer.json](scripts/installer.json) |

These settings change the docs. They do not publish or rename packages. Use public values only.

## Set up an app

Start in a Preact app with a `src` directory. Install only missing packages. Use the app's package manager.

```sh
bun add preact @preact/signals lucide-preact
bun add -d tailwindcss @tailwindcss/vite
```

For Vite, add `tailwindcss()` from `@tailwindcss/vite` to the plugin list if needed. Open [Installation](http://localhost:5173/docs/installation) and add the theme with **CLI** or **Manual**.

Keep the existing Tailwind import and add the theme import in `src/index.css`. Load this CSS file from the app.

```css
@import "tailwindcss";
@import "./styles/globals.css";
```

Keep local token overrides after the imports. To use a [Create preset](http://localhost:5173/create), copy the HTML attributes and CSS from **Get Code → Theme**. The optional JSON file lets you reopen a preset in Create.

## Add components

Open [Components](http://localhost:5173/docs/components) or [AI Elements](http://localhost:5173/docs/ai-elements). Select a component, then choose **CLI** or **Manual**.

### CLI

The package command for Accordion is shown below. Until the package is published, use Manual or test the local build.

```sh
bunx @0xjimmy/preact-ui add accordion
```

The CLI copies missing files under `src/` and keeps existing files. It follows local dependencies, including type imports, re-exports and CSS imports. It does not change the app’s dependencies or configuration.

To test locally, run `bun run build:cli` at the repository root. Run the following commands from a sibling app.

```sh
node ../preact-shad/dist/cli/add.js add styles
node ../preact-shad/dist/cli/add.js add dialog card
```

### Manual

Select each path in the file list. Copy its source to the same path in your app. Skip files you already have. The list includes the same dependencies as the CLI.

For example, after you add Dialog, use it in `src/app.tsx`.

```tsx
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./components/ui/dialog";

export function Example() {
  return (
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent><DialogTitle>Settings</DialogTitle></DialogContent>
    </Dialog>
  );
}
```

## Review

Use the [work checklist](docs/work-map.md), [porting rules](docs/porting.md) and [visual review guide](docs/visual-review.md). The Chart component supports line, area and bar charts. The charts gallery is deferred.

[MIT](LICENSE)
