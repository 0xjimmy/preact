# preact-shad

Copy TypeScript, TSX and CSS into a Preact app. Components use native HTML, Preact Signals, Lucide Preact and Tailwind CSS v4.

## Develop

Use Bun 1.5. Run these commands from the repository root.

```sh
bun install --frozen-lockfile
bun run dev
```

Open [the showcase](http://localhost:5173/docs/components). Run `bun run check` to typecheck, build the static site, verify the catalog and audit component use.

- [ui](ui/src) contains the components, helpers and styles. [The registry](ui/registry.json) maps each download name to one source file.
- [showcase](showcase/src) contains the Preact and preact-iso app. Vite compiles the site and Tailwind. The production output in `showcase/dist` needs only a static file server.

The development and production commands generate the downloads. Run `bun run registry` to refresh downloads after editing source during a dev session.

## Set up an app

Start in a Preact app with a `src` directory. Install only missing packages. Use the app's package manager.

```sh
bun add preact @preact/signals lucide-preact
bun add -d tailwindcss @tailwindcss/vite
```

For Vite, add `tailwindcss()` from `@tailwindcss/vite` to the plugin list if needed. Copy the theme once. The example assumes the app and this checkout are sibling directories.

```sh
bun ../preact-shad/add.ts styles
```

Keep the existing Tailwind import and add the theme import in `src/index.css`. Load this CSS file from the app.

```css
@import "tailwindcss";
@import "./styles/globals.css";
```

Keep local token overrides after the imports. To use a [Create preset](http://localhost:5173/create), copy the HTML attributes and CSS from **Get Code → Theme**. The optional JSON file lets you reopen a preset in Create.

## Add components

```sh
bun ../preact-shad/add.ts dialog card
```

The script follows local imports and re-exports. It copies missing files under `src` and keeps existing files. It uses TypeScript from this checkout. It does not edit the app's package list, aliases or configuration.

Alternatively, use the download on a component page. With the showcase running, curl and GNU tar can copy the same files without Bun or a checkout on the receiving machine.

```sh
curl -fsSL http://localhost:5173/r/styles.tar.gz | tar -xz --skip-old-files -C src
curl -fsSL http://localhost:5173/r/dialog.tar.gz | tar -xz --skip-old-files -C src
```

For other archive tools, extract into an empty directory and copy only missing files. Compare local changes before updating an existing component. The Manual tab shows all files in that download.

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
