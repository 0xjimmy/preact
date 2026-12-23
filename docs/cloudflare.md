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

## Local checks and CI

Run `git config core.hooksPath .githooks` once at the repository root to enable the hooks for this checkout.

- Before a commit, the hook copies staged files from the Git index. It runs `bun fmt --check` on TS, TSX, JS, MJS, MTS, JSON, CSS and Markdown files. It runs `bun lint --no-script --max-warnings=0` on the code files. Unstaged edits stay separate.
- Before a push, the hook runs `bun run typecheck` and `bun test`. Run `bun run check` for both builds, CLI staging, type checks, lint and tests against the build. Run [browser checks](testing.md) separately.
- [CI](../.github/workflows/ci.yml) runs on pull requests and pushes to `main`. It runs `bun run check`, then builds and tests each Cloudflare package with `cf deploy --prebuilt --dry-run`. These checks need no Cloudflare secrets.

## Production docs

1. Confirm that the target account has an active `0xjimmy.xyz` zone and that no conflicting CNAME uses `preact.0xjimmy.xyz`. The docs Worker declares `domains: ["preact.0xjimmy.xyz"]`. A production deployment applies this [custom domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/). Cloudflare manages DNS and TLS.
2. Set the GitHub Actions secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. Give the token permission to deploy the Worker and manage its custom domain in that zone. Only the upload step receives these secrets.
3. Push to `main` or run [Deploy docs](../.github/workflows/deploy-docs.yml) manually on `main`. Deployments run separately from CI. A new run does not cancel an active upload.
4. Check the run summary. It shows each cache hit or miss and separate build and upload times. The target is less than 30 seconds for a warm build and upload. The workflow runs `SITE_ORIGIN=https://preact.0xjimmy.xyz bun run build:cf` once in `packages/docs`. It uploads that output with `bun run cf deploy --prebuilt`.

Both workflows cache the Bun download directory by OS and `bun.lock`. Both run `bun install --frozen-lockfile` on every run.
Deployment also caches `packages/docs/public/fonts` and `packages/docs/public/r`. The key covers the OS, lockfile, Bun and TypeScript settings, package manifests, docs preparation and build scripts, Cloudflare config, UI registry and source tree, registry generator and deployment workflow. The Git tree digest includes file names and contents. There is no partial key fallback. The build still copies the fonts and checks registry content. It never restores a cached Worker or site build.

## Verify production

Use `https://preact.0xjimmy.xyz`. Record response headers and generated times for each cache check.

- [ ] Check that `/docs` returns static HTML with status 200.
- [ ] Load `/examples/live` twice. Check that the server time changes.
- [ ] Check that `/docs/framework` and `/framework/getting-started` redirect to `/framework`, `/docs/packages` redirects to `/docs/structure`, and an unknown path returns 404.
- [ ] Request `/examples/cached/one` twice from the same location without cookies or cache bypass headers. Within 10 seconds, check for an edge hit and the same generated time.
- [ ] Request the page between 10 and 25 seconds after generation. Check for the stale page, then a new time after the background refresh.
- [ ] With permission, [purge](cache.md) the test page from Workers Cache. Check that the purge succeeds and the next request generates a new page.

## Release path

No npm distribution is needed. The starter includes the typed framework code it uses. Distribute the scripts and UI source through [GitHub](https://github.com/0xjimmy/preact) and the [site registry](https://preact.0xjimmy.xyz/r/index.json).
