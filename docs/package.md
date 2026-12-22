# Use the private package

The [framework](../packages/framework) and [UI](../packages/ui) ship in one local archive. The [starter](../packages/starter) and [docs](../packages/docs) are separate apps. These commands keep the package local.

## Create a project

From the repository root, use a new directory.

```sh
bun install --frozen-lockfile
bun run create:app ../my-app
cd ../my-app
bun install
bun run check
bun run preview
```

The command builds `dist/preact.tgz`, copies it to the new app and sets the package dependency to `file:./preact.tgz`. Keep that file with the app and its lockfile for clean installs and container builds. Run `bun dev` for editing.

The [CLI](../scripts/cli.ts) checks the target before writing. It keeps unrelated files and stops on a starter file collision. The equivalent command after packing is `bun dist/package/cli.js create --archive dist/preact.tgz ../my-app`. Without `--archive`, `create` uses the package version, which requires access to a package registry that has that version.

## Use an existing project

Run `bun run pack:local` at the repository root. Copy `dist/preact.tgz` to the app root. In the app, install the archive by name.

```sh
bun add @0xjimmy/preact@file:./preact.tgz
```

Use the [starter TypeScript settings](../packages/starter/tsconfig.json). The JSX import source is `preact`. The package ships TypeScript and TSX source. Use a tool that can compile it, such as Bun.

| Import suffix under `@0xjimmy/preact` | Purpose                                                                                                  |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `/framework`                          | Hono page handlers, documents, streams, fragments and islands. The `/server` alias has the same exports. |
| `/client`                             | Island activation, navigation, prefetch and fragment loading                                             |
| `/cache`, `/cache/file`               | Public data, page stores and a disk adapter                                                              |
| `/build`                              | Bun development, build, prerender and preview                                                            |
| `/cloudflare`                         | Cloudflare output. See the [optional build dependencies](cloudflare.md).                                 |
| `/ui`, `/styles/*`                    | Preact controls and reusable CSS                                                                         |

## Use the UI

Choose packaged imports or local source. In both cases, import the theme once and put overrides last. To support a saved theme, put [ThemeScript](api.md#set-the-theme-before-the-first-paint) first in the document head.

### Packaged imports

```tsx
import { Button } from "@0xjimmy/preact/ui";

export function Save() {
  return <Button type="submit">Save</Button>;
}
```

For `src/index.css`, tell Tailwind to scan the installed UI.

```css
@import "tailwindcss";
@import "@0xjimmy/preact/styles/globals.css";
@source "../node_modules/@0xjimmy/preact/ui";
```

### Copy components

Run these commands from the app. Use relative imports such as `./components/ui/button` from `src/app.tsx`. In the docs, `@/` means `src/`.

```sh
bun add preact @preact/signals lucide-preact
bun run preact add styles button
```

The [registry](../packages/ui/registry.json) maps names to files. The build follows local imports and writes one file list per entry. The CLI copies the requested files and their dependencies under `src`. It preserves existing files. The Manual tab on each component page uses the same lists at `/r`. No separate service is needed.

For this path, import the local theme in `src/index.css`.

```css
@import "tailwindcss";
@import "./styles/globals.css";
```

### Compile the CSS

Use the app's Tailwind v4 build if it already has one. Otherwise, run the CLI from the app root and repeat the second command when classes or styles change.

```sh
bun add -d tailwindcss@4 @tailwindcss/cli@4
bunx --no-install @tailwindcss/cli -i ./src/index.css -o ./src/ui.css --minify
```

In the starter, set the `style` entry in `build.ts` to `"./src/ui.css"`. Pass `styles: [assets.style]` to the page. See the [combined example](http://localhost:5173/docs/packages#example).

## Package output

`bun run build:cli` writes the combined package to `dist/package` and the existing standalone `preact-ui` installer to `dist/cli`. The workspace UI name remains `@0xjimmy/preact-ui-components` for existing users. New apps can use the combined package.
