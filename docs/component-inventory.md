# Component and page ownership

Use the [work checklist](./work-map.md) for the live catalog, dependency lists and verification status. Use the [porting rules](./porting.md) for implementation decisions.

See the [composition audit](./composition-reset.md) for the page dependency map and the chart and chat follow-up.

## Where to make changes

- Put reusable UI source in `packages/ui/src/components/ui`. Put AI UI, with no SDK integration, in `packages/ui/src/components/ai`.
- Put reusable page layouts from the Blocks gallery in `packages/ui/src/components/blocks`. Compose existing components for each example.
- Put utilities in `packages/ui/src/styles`. Include their stylesheet in each installer item that uses them.
- Keep demo data and page-specific layouts in `apps/demo/src`. Register standard component demos in the component catalog and AI demos in the AI catalog.
- Record copied files and their direct dependencies in `packages/ui/registry.json`. The CLI and Manual installation tab use this registry.

## Dependency checks

- Record source dependencies and showcase dependencies separately in the work checklist. Use source dependencies to order installer work.
- Keep standard routes, AI routes and installer identities separate. For example, Message installs as `message`. AI Message installs as `ai-message`.
- Keep compatibility aliases out of the main catalog. The Sonner alias points to Toast.
- Reopen dependent checks after a shared change. For example, a Code Block change affects Preview, CLI examples and the Manual installation tab. A Trace change affects several AI Elements.

## Check the catalog

1. Run `pnpm typecheck`.
2. Run `pnpm --filter @preact-shad/demo build`.
3. Run `pnpm verify:catalog` to check the prerendered routes, registry targets and dependency names.
4. Use the [review guide](./visual-review.md) for visual and interaction checks. A route or installer check does not establish parity.
