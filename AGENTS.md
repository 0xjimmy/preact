# Development rules

Start with the [project guide](docs/README.md). Read [design](docs/design.md) and [tests](docs/testing.md). Find each component in the [source and docs index](docs/components.md).

1. Edit reusable components in `packages/ui`. Use public workspace exports in `packages/docs`. Keep demo data and the inspector in docs.
2. Start with semantic HTML and CSS. Use local `useSignal`, derived `useComputed` and direct DOM bindings. Avoid state hooks and duplicate writes. Explain each effect, context or added wrapper.
3. Name the state owner, expected DOM updates and one unaffected sibling. Capture the accepted behavior before a performance change.
4. Update all callers, displayed snippets, API tables, registry entries and index links in the same change. Never edit generated copies.
5. Enable fast local hooks with `bun run hooks` (`pre-commit` formats and lints staged files; `pre-push` runs typecheck and unit tests). Format edited files with `bun fmt`, run `bun run sync:starter` after framework or `scripts/ui.ts` edits, run `bun lint` to catch stale copies, and run `bun run check` to rebuild and verify the site, starter and CLI.
6. Run the relevant interaction and visual checks. Inspect light and dark at 390 and 1024 pixels. Check keyboard, focus, RTL, disabled controls, motion and narrow layouts.
7. Report behavior, source size, renders, DOM changes and any missing evidence. Keep accepted baselines and pass criteria independent of the candidate.

Assign each delegated component with its callers. Coordinate shared changes. Run builds and timing comparisons serially.
