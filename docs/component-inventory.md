# Component and page ownership

Use the [work checklist](./work-map.md) for the live catalog, dependency lists and verification status. Use the [porting rules](./porting.md) for implementation decisions.

See the [composition audit](./composition-reset.md) for the page dependency map and the chart and chat follow-up.

## Where to make changes

- Put reusable UI source in `ui/src/components/ui`. Put AI UI, with no SDK integration, in `ui/src/components/ai`.
- Put reusable page layouts from the Blocks gallery in `ui/src/components/blocks`. Compose existing components for each example.
- Put utilities in `ui/src/styles`. Import shared utilities in the base stylesheet.
- Keep demo data and page-specific layouts in `showcase/src`. Register standard component demos in the component catalog and AI demos in the AI catalog.
- Record the name, entry file and description in `ui/registry.json`. The CLI and Manual tab use the same files from the entry file and its imports.

## Dependency checks

- Record source dependencies and showcase dependencies separately in the work checklist. Use source dependencies to order installer work.
- Keep standard routes, AI routes and installer identities separate. For example, Message installs as `message`. AI Message installs as `ai-message`.
- Keep compatibility aliases out of the main catalog. The Sonner alias points to Toast.
- Reopen dependent checks after a shared change. For example, a Code Block change affects Preview, command examples and the Manual tab. A Trace change affects several AI Elements.

## Check the catalog

1. Run `bun run check` to typecheck, build the static site, verify source files and check the routes.
2. Use the [review guide](./visual-review.md) for visual and interaction checks.
