# @0xjimmy/preact

Build a Preact 11 app with Hono routes and Bun. Return HTML, stream sections or prerender files. Add JavaScript to a page when it needs interaction. The optional UI library uses Preact Signals and Tailwind CSS v4.

## Run the examples

Use Bun 1.5 at the repository root.

```sh
bun install --frozen-lockfile
bun dev
```

Open [Docs](http://localhost:5173/docs) for setup, [Framework](http://localhost:5173/framework) for runnable routes or [Components](http://localhost:5173/components) for the UI. Explore [Blocks](http://localhost:5173/blocks), [Charts](http://localhost:5173/charts), [Typeset](http://localhost:5173/typeset) and [Create](http://localhost:5173/create).

To run the [starter](packages/starter) alongside the docs, use `PORT=5174 bun run dev:starter`. To create a separate app, stop the docs server and run these commands. The app uses a local package archive while the repository is private.

```sh
bun run create:app ../my-app
cd ../my-app
bun install
bun dev
```

## Write a route

In `src/app.tsx`, use the Preact JSX runtime. This page builds to HTML and sends no browser script.

```tsx
import { Hono } from "hono";
import { page } from "@0xjimmy/preact/framework";

export default new Hono().get(
  "/",
  page({ title: "Home", prerender: true }, () => <h1>Hello from Preact</h1>),
);
```

Remove `prerender: true` to render on each request. Use the [API examples](docs/api.md) for typed parameters, streaming, islands, page caching and link prefetch. The [example index](docs/README.md#framework-examples) links each behavior to a running page.

## Add UI

Import `Button` from `@0xjimmy/preact/ui` or copy its source with `bun run preact add styles button` in the new app. Follow the [UI setup](docs/package.md#use-the-ui) to compile CSS. Find every file and demo in the [component index](docs/components.md).

## Build and verify

- Run `bun run check` for the workspace build, types, CLI, lint and tests. Run `bun run test:framework` for the browser checks.
- Run `bun run audit:site --concurrency 8` for the [mobile and desktop Lighthouse report](docs/testing.md#site-audit) on every page.
- Run `bun run build` and `bun run preview` to serve the [production build](docs/build.md) on port 4173 with gzip for static files.
- Use the [deployment guide](docs/README.md#deployment) for Bun, a Fetch host, static files or Cloudflare with `cf`.

See the [commands and development rules](docs/README.md#development), [framework specification](docs/framework.md), [implementation record](docs/implementation.md) and [MIT license](LICENSE).
