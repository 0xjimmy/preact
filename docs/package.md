# Build and use the package

Run `bun run build:cli` at the repository root. This prepares the existing standalone installer in
`dist/cli` and the application package in `dist/package`. Run `bun pm pack` inside `dist/package` to make
a local archive. These commands do not publish the package.

The application package includes the native TypeScript sources. Use Bun and set `jsxImportSource` to
`preact` in the application's TypeScript configuration. The package exports `/server`, `/client`,
`/cache`, `/cache/file`, `/build`, `/cloudflare`, `/ui` and `/styles/*`.
For example, import `Button` from `@0xjimmy/preact/ui` and import
`@0xjimmy/preact/styles/globals.css` in a Tailwind stylesheet. The Cloudflare build dependencies
are optional peers. Install them only for applications that need the Cloudflare build.

## Create a project

From the repository root, run `bun dist/package/cli.js create my-app`.
With the package installed, run `preact create my-app`. Omit the directory to use the current one.
The command preserves unrelated files and stops before writing if a starter file exists.
It copies the starter with the package version in its dependencies. It does not run install scripts.
For an unpublished release, use a local archive for that dependency before installing.

## Copy components

From the target project, run `preact add accordion styles`. The command uses the same component
registry as `preact-ui add accordion styles`. It copies dependencies under `src` and keeps existing files.
The combined CLI rejects linked target directories. Install the runtime dependencies of copied components
in the target project. These can include Preact, Signals, and Lucide Preact.
