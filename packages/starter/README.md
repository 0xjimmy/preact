# Preact and Hono

Use Bun 1.5. Run `bun install` and `bun dev`. Change `src/app.tsx` to add a route.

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
The container build needs an installable package version and a lockfile. Keep secrets out of the image.
