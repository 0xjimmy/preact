# Deploy to Cloudflare with cf

Use Node.js 24 and Bun 1.5. Choose a Worker name in `cloudflare.config.ts`. The [docs](../packages/docs/cloudflare.config.ts) and [starter](../packages/starter/cloudflare.config.ts) have separate names and cache settings.
Keep `cf`, `@cloudflare/config` and `@cloudflare/build-output-utils` in development dependencies.
The [Cloudflare adapter](../packages/framework/src/cloudflare/index.mjs) packages one Worker.

## Test the build

Run the commands in your app directory. To check the docs from the workspace root, first run `cd packages/docs`. To check the starter, use `cd packages/starter` instead.

```sh
bun run build:cf
bun run cf deploy --prebuilt --dry-run
```

The [build](https://developers.cloudflare.com/cf/projects/) creates a single Fetch module in `dist/server/index.js` and static files in `dist/public`.
The Node.js step calls `packageCloudflare()` from `@0xjimmy/preact/cloudflare`.
It reads `cloudflare.config.ts` in the current directory. Pass a project directory as the first argument to select another application.
The helper checks the Worker entry point, replaces `.cloudflare/output` and writes the versioned manifest.
Keep secrets and source maps outside `dist/public`. The helper copies the entire public directory and follows symbolic links.
The dry run checks this output without an upload.

Set `staticMaxAge` in the build to let browsers reuse public files. The packager writes [static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/) in the Cloudflare output.
If the app supplies `public/_headers`, that file controls all static headers instead. The generated rules give `/assets/*` a one-year immutable lifetime only when the build owns every file there.
The docs use 30 seconds for other public files. Keep the previous build's hashed assets available until cached HTML expires. A live Hono route still controls its own cache policy.

## Run a local Worker

With the workspace version of `workerd`, start the local runtime from the same directory.

```sh
bun run workerd serve . --experimental -s http=127.0.0.1:8787
```

Request a static file, a live route and a missing path on the local port.
The starter sets `worker.cache.enabled` to false. The docs enable Workers Cache for the public ISR example.
Set explicit freshness on public routes and `Cache-Control: private, no-store` on personalized data.
[Workers Cache](https://developers.cloudflare.com/workers/cache/configuration/) can assign a lifetime to a response with no caching directives.
The docs use the memory store in Bun and the HTTP policy on Cloudflare requests.

Static files take priority. The Worker handles paths without a matching file and must return 404 for missing pages.
These checks do not test the deployed CDN or shared cache.

## Publish a verified build

When you are ready to send traffic to the new version, sign in to the intended account and check the Worker name. In the same app directory, run `bun run cf deploy --prebuilt`. This command uploads the output and can change live traffic.

For the docs, request `/docs`, `/framework/api`, `/components/button`, `/examples/live` and a missing path. Check the [cache example](cache.md) on the deployed preview. Verify a hit on the same URL, refresh after expiry and removal after purge. Record the response headers and timestamps.
