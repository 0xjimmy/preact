# Preact and Hono

Use Bun 1.5. In a generated app, run `bun install` and `bun dev`. Keep `preact.tgz` at the app root if the dependency uses `file:./preact.tgz`. Edit `src/app.tsx` to add a route and `src/client.ts` to register an island.

In the source repository, run `bun install --frozen-lockfile` and `bun run dev:starter` at the root. To make a separate copy with a local package, run `bun run create:app ../my-app` and change to that directory.

- `/` contains a server-rendered counter. The first click loads its module.
- `/about` is a static document without scripts.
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
The container build needs the local archive or an installable version, plus a lockfile. Keep secrets out of the image.
