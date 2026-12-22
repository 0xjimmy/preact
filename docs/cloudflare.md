# Check Cloudflare output locally

Use Node.js 24 and Bun 1.5. Run the commands in the application directory.
Keep `cf`, `@cloudflare/config` and `@cloudflare/build-output-utils` in development dependencies.
Use the [starter configuration](../packages/starter/cloudflare.config.ts) for one Worker.

```sh
bun run build:cf
bun run cf deploy --prebuilt --dry-run
```

The build creates a single Fetch module in `dist/server/index.js` and static files in `dist/public`.
The Node.js step calls `packageCloudflare()` from `@0xjimmy/preact/cloudflare`.
It reads `cloudflare.config.ts` in the current directory. Pass a project directory as the first argument to select another application.
The helper checks the Worker entry point, replaces `.cloudflare/output` and writes the versioned manifest.
Keep secrets and source maps outside `dist/public`. The helper copies the entire public directory and follows symbolic links.
The dry run checks this output without an upload.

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
