# Work on this app

Use Bun and TypeScript. Keep the framework source in this app.

## Find the source

- Define Hono routes and page options in `src/app.tsx`.
- Register browser modules in `src/client.ts`.
- Set the entry map and output options in `build.ts`.
- Use `lib/preact/server` for pages, streams, fragments and islands.
- Use `lib/preact/client` for island activation. Mark safe public links on the home page with `data-speculate` for native prefetch and prerender.
- Use `lib/preact/cache` for public data and response caches.
- Use `lib/preact/build` for development, builds and preview.
- Use `lib/preact/cloudflare` to prepare Worker output.
- Use `scripts/ui.ts` to copy UI source.

## Write a route

- Use Preact 11 and keep `"jsxImportSource": "preact"` in `tsconfig.json`.
- Start with semantic HTML and CSS. Use native forms and links.
- Use `page({ prerender: true }, view)` without a script for static HTML with zero browser JavaScript.
- Use a Hono handler for request data. Validate writes on the server.
- Use `createCache()` for public ISR or stale-while-revalidate (SWR).
  Set freshness limits. Keep private responses out of shared caches.

## Add interaction

- Wrap the interactive component with `island()`. Pass only public JSON props.
- Set the page script to `assets.client`. Register the same name with `hydrateIslands()`.
- Keep local state in `useSignal()`. Derive values with `useComputed()`.
- Bind signals directly to DOM text and attributes. Avoid duplicate state.
- Check the first click, keyboard focus and the page with scripts disabled.

## Copy UI source

Run `bun scripts/ui.ts list` to find components.
Run `bun run add styles button` to copy styles and a button into `src/`.
Add other component names as needed. Keep local edits. Avoid `--force`.
Check the reported dependencies and compile the Tailwind v4 stylesheet.

## Verify changes

1. Run `bun run check` to check types and build.
2. Run `bun run preview` and test the affected routes.
3. Run `bun run build:cf` to check the Cloudflare output.

Use [the guide index](https://preact.0xjimmy.xyz/llms.txt) to find examples.
