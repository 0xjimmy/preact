# Preact and Hono

Build a Preact 11 app with Hono routes and Bun. Return HTML, stream sections or prerender static files, and add JavaScript only where a page needs interaction. Own the typed server glue and copy only the Tailwind CSS v4 + Preact Signals UI components you need — no framework or UI npm package required.

Docs: [preact.0xjimmy.xyz](https://preact.0xjimmy.xyz)

## Create an app

Scaffold the standalone [starter](packages/starter) into a new directory with Bun 1.5. It installs only public dependencies and includes the local Hono + Preact glue in `lib/preact/` plus the copy script in `scripts/ui.ts`.

```sh
curl -fsSL https://raw.githubusercontent.com/0xjimmy/preact/main/scripts/create.ts | bun - my-app
cd my-app
bun install
bun dev
```

## Write a route

In `src/app.tsx`, use the Preact JSX runtime. This page builds to HTML and sends no browser script.

```tsx
import { Hono } from "hono";
import { page } from "../lib/preact/server";

export default new Hono().get(
  "/",
  page({ title: "Home", prerender: true }, () => <h1>Hello from Preact</h1>),
);
```

Remove `prerender: true` to render on each request. Use the [API examples](docs/api.md) for typed parameters, streaming, islands, page caching and link prefetch. The [example index](docs/README.md#framework-examples) links each behavior to a running page.

## Add UI components

Copy the theme stylesheet and any controls into `src/` without overwriting local edits:

```sh
bun run add styles button
```

In an existing app without the starter, download the single-file helper first (`curl -fsSL https://raw.githubusercontent.com/0xjimmy/preact/main/scripts/ui.ts -o scripts/ui.ts`), then run `bun scripts/ui.ts add styles button`. Follow the [UI setup](docs/package.md#use-the-ui) to compile Tailwind v4 CSS. Find every file and demo in the [component index](docs/components.md).

## Local workspace and verification

To run the docs and examples from this repository:

```sh
bun install --frozen-lockfile
bun run hooks
bun dev
```

Open [Docs](http://localhost:5173/docs) for setup, [Framework](http://localhost:5173/framework) for guides and runnable routes, or [Components](http://localhost:5173/components) for the UI. Run `PORT=5174 bun run dev:starter` to serve the starter alongside the docs.

- Run `bun run check` for the workspace build, types, starter sync, CLI, lint and tests. Run `bun run test:framework` for Chromium interaction and layout checks.
- Run `bun run audit:site --concurrency 8` for the [mobile and desktop Lighthouse report](docs/testing.md#site-audit) on every page.
- Run `bun run build` and `bun run preview` to serve the [production build](docs/build.md) on port 4173 with gzip for static files.
- Use the [deployment guide](docs/README.md#deployment) and [Cloudflare guide](docs/cloudflare.md) for Bun, Fetch hosts, static files or Cloudflare with `cf`.

See the [commands and development rules](docs/README.md#development), [framework specification](docs/framework.md), [implementation record](docs/implementation.md) and [MIT license](LICENSE).
