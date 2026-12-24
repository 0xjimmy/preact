# Preact and Hono

This app contains its own framework source in `lib/preact`. It needs no workspace, private package or local archive. Bun installs Preact, Signals, Hono and the server renderer from npm.

To create an app with Bun 1.5, run these commands.

```sh
curl -fsSL https://raw.githubusercontent.com/0xjimmy/preact/main/scripts/create.ts | bun - my-app
cd my-app
bun install
bun dev
```

If you already have the starter directory, run `bun install` and `bun dev` there. Edit `src/app.tsx` to add a route and `src/client.ts` to register an island.

See [AGENTS.md](AGENTS.md) for coding rules and the [guide index](https://preact.0xjimmy.xyz/llms.txt) for examples. Run `bun scripts/ui.ts list` to find components.

Run `bun run add styles button` to copy the styles and button into the app. The `@/` alias points to `src/`.

- `/` contains a server-rendered counter. The first click loads its module.
- `/about` is a static document without scripts. The home page marks its link with `data-speculate`. Supported browsers can prefetch it on hover and prerender it on pointer down. Browsers without speculation rules can prefetch after 200 ms of hover through `hoverPrefetch()`. All links use normal browser navigation.
- Use `data-speculate` only for public pages that are safe to load before a click. The production preview caches static HTML for 30 seconds.
- `/live` renders a new timestamp for each request. The form on the home page also works without JavaScript.
- `/api/greet/:name` returns JSON. Import the `App` type with `import type` to use Hono's `hc<App>()` client.

Run `bun run check` to typecheck and build. Run `bun run preview` to serve the files and Fetch handler.
Set `HOST` and `PORT` to change the listener. The defaults are loopback and port 5173 for development or 4173 for preview.

The build puts assets and HTML in `dist/public`, the Fetch handler in `dist/server/index.js` and the report in `dist/manifest.json`.
A Fetch host needs a static file service for the public directory. The generated module exports a Hono application.
Use `bun run build:static` for files only. A static host cannot handle the form, live page or JSON endpoint.

For Cloudflare, use Node.js 24, choose a Worker name in `cloudflare.config.ts`, then run `bun run build:cf`.
Use `bun run cf deploy --prebuilt --dry-run` for a local check. These steps do not publish the app.
For a Bun container, run `docker build -t preact-app .` and `docker run --rm -p 127.0.0.1:3000:3000 preact-app`.
Run `bun install` first to create the lockfile. Keep secrets out of the image.
