# preact-shad

UI components for Preact. The project copies shadcn/ui ideas to Preact:

- Tailwind CSS v4 with CSS variables.
- Components as source code that you own.
- A CLI that writes `components.json`, theme tokens and component files.
- Typed props. Strict TypeScript.
- Preact Signals for state.

The project uses Preact, Preact Signals, Lucide Preact, and Tailwind CSS. The docs site uses preact-iso for routing. The project does not use React or Radix. Components use native HTML elements where possible: `dialog`, `details`, `summary`, `input`, `progress`, `table` and `select`.

## Repository layout

```
preact-shad/
  packages/ui       @preact-shad/ui: components, styles, theme and registry
  packages/cli      preact-shad: the installer CLI
  apps/demo         Docs site, component showcase and theme editor (preact-iso + prerender)
  examples/vite-preact  Example app with components installed by the CLI
  reference/shadcn-ui  Read-only shadcn clone (not in git)
```

## Requirements

- Node.js 22 or later.
- pnpm 11 or later.
- A Vite + Preact + TypeScript project for the CLI.

## Quick start

From this repository:

```bash
pnpm install
pnpm dev            # demo on http://localhost:5173
pnpm dev:example    # example on http://localhost:5174
```

For a new app, after the CLI is published:

```bash
pnpm create vite my-app --template preact-ts
cd my-app
pnpm install
pnpm dlx preact-shad init
pnpm dlx preact-shad add button card dialog
```

Use the CLI from this repository before publication:

```bash
pnpm --filter preact-shad build
node packages/cli/dist/index.js init --cwd examples/vite-preact
node packages/cli/dist/index.js add button card dialog --cwd examples/vite-preact
```

`init` does these steps:

1. Writes `components.json`.
2. Adds the `@/*` path alias to `tsconfig.json`.
3. Adds `@tailwindcss/vite` and the `@` alias to `vite.config.ts`.
4. Adds the Tailwind v4 theme tokens to `src/index.css`.
5. Copies the shared helpers to `src/lib`.
6. Installs `preact`, `@preact/signals`, `lucide-preact`, `tailwindcss` and `@tailwindcss/vite` when they are missing.

Use `--no-install` to skip dependency installation. Use `--css <file>` to select a different CSS entry file.

## CLI

```
preact-shad init [--css src/index.css] [--no-install] [--overwrite]
preact-shad add <components...> [--no-install] [--overwrite]
preact-shad apply preset.json
preact-shad list
preact-shad search <query>
preact-shad view <items...>
preact-shad info
```

The CLI reads `registry.json` from `@preact-shad/ui`. It resolves registry dependencies, so `add dialog` also adds `button` and the shared helpers.

## components.json

```json
{
  "style": "vega",
  "baseColor": "neutral",
  "css": "src/index.css",
  "cssVariables": true,
  "aliases": {
    "components": "@/components",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "utils": "@/lib/utils"
  }
}
```

The CLI resolves aliases through `tsconfig.json` `compilerOptions.paths`.

## Signals first

Components accept a plain value or a signal:

```tsx
import { useSignal } from "@preact/signals";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const enabled = useSignal(false);
const tab = useSignal("overview");

<Switch checked={enabled} />
<Tabs value={tab}>
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
  </TabsList>
</Tabs>
```

The helper type is `Reactive<T> = T | ReadonlySignal<T>`. Reading a signal during render subscribes the component. Controlled parts write back to a signal instead of calling a setter. Derived data uses `computed`, not effects.

Use effects only for DOM side effects, such as `showModal()` on a dialog or applying a theme to `document.documentElement`.

## Components

The workspace has the 66 standard shadcn component routes, 21 AI Element routes, Blocks examples and two CSS utilities. The components are installable as source. The AI demos use fixture data, not an AI SDK.

- Use the [work checklist](docs/work-map.md) for exact scope and verification status.
- Use `pnpm verify:catalog` after the demo build to check routes and installer entries.
- Use `preact-shad add toast` for the toast store and renderer. The `sonner` installer item is a compatibility alias.
- Use `preact-shad add theme` for the writable `theme` signal. Assign `"system"`, `"light"` or `"dark"` to `theme.value`. No provider is necessary.
- Export theme presets from `/create`, then run `preact-shad apply preset.json` in the target Vite project.

The port uses native form validation and does not copy framework-specific form or table implementations. Work on the Charts gallery is deferred.

## Styling

`packages/ui/src/styles/globals.css` has:

- Tailwind v4 `@theme inline` token mapping.
- Light and dark tokens in OKLCH.
- The seven live shadcn base colors: neutral, stone, zinc, mauve, olive, mist and taupe.
- The eight live shadcn styles: Vega, Nova, Maia, Lyra, Mira, Luma, Sera and Rhea.
- A base layer for borders, selection and body colors.

All colors are CSS variables. Use `bg-primary`, `text-muted-foreground`, `border-border` and similar utilities.

The demo uses `@source "../../../packages/ui/src"` because it imports the workspace package. Apps that copy components into `src` do not need this line.

## TypeScript

`tsconfig.base.json` enables:

`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noPropertyAccessFromIndexSignature`, `noUnusedLocals`, `noUnusedParameters`, `useUnknownInCatchVariables`, `verbatimModuleSyntax` and `isolatedModules`.

Run all checks:

```bash
pnpm typecheck
pnpm build
```

## Routing and prerender

The demo uses `preact-iso` for routing: `LocationProvider`, `Router` and `Route` in `apps/demo/src/app.tsx`. The build also uses the `prerender` and `locationStub` utilities to generate static HTML for 42 routes. The client hydrates the result with `hydrate` from `preact-iso`.

`pnpm --filter @preact-shad/demo build` runs the client build, the SSR bundle, and `scripts/prerender.mjs`.

## Lighthouse

Audited with Lighthouse 12 against the production build (`vite preview`, port 4173), mobile preset (the Lighthouse default).

| Category | Score |
| --- | --- |
| Performance | 100 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

The demo inlines its CSS during the build to remove the render-blocking request, and it prerenders every route. See `apps/demo/vite.config.ts` and `apps/demo/src/prerender.tsx`.

## Differences from shadcn/ui

- **Preact, not React.** Components use Preact types and `preact/hooks` only where a hook is necessary.
- **No Radix.** Native HTML elements replace the primitives: `<dialog>` for modals, `<details>` for disclosure, `<input>` for controls and `<progress>` semantics for progress.
- **Signals for state.** Controlled props accept signals. Internal fallback state is a signal.
- **No `class-variance-authority` or `tailwind-merge`.** `variants()` and `cn()` are small typed helpers in `src/lib`.
- **No external icon package.** `src/lib/icons.tsx` has the small set of SVG icons that the components need.
- **One dependency.** `@preact/signals` is the only runtime dependency. `preact` is a peer dependency.

## Notes

- `reference/shadcn-ui` is a shallow clone of shadcn/ui for comparison. `.gitignore` excludes it.
- The CLI is a Node ESM program. Build it with `pnpm --filter preact-shad build`.
- The demo and example are private workspace packages.

## License

MIT
