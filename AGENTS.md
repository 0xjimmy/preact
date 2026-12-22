# Component work

Read [component rules](docs/component-rules.md) before editing or reviewing a component, including a composite, block or AI element. Use the [work map](docs/work-map.md) to identify affected callers. Apply [porting](docs/porting.md) and [visual review](docs/visual-review.md) to the examples.

Use the [benchmark guide](docs/benchmarking.md) to capture a baseline before a change. Check the result against that same baseline. Report behavior, rendered output, costs and gaps in coverage separately. Keep the baseline and limits independent of the candidate. Explain any necessary change to them.

For delegated iterations, use the assigned files only. The coordinator captures a common baseline and runs the browser benchmarks serially. Keep the change focused on one interaction at a time. Report the owner of each update, code removed and added, tradeoffs and outstanding checks. Leave approval boxes open for the user. Do not change the comparison criteria to accept your own patch.

## Before using context

Check native HTML behavior, a direct prop, scoped CSS selectors and parent event handling first. Keep one owner for each value. Avoid copying a prop into a signal. If context remains necessary, name the descendants that need it and explain why a simpler option fails. Test nested instances, keyboard and pointer activation, and accessible state in server HTML and after updates. See [context review](docs/component-rules.md#review-context).

## Keep the library and showcase in sync

- Assign the implementation and its callers together. If a caller falls outside the assigned files, report its path and required change. The coordinator must resolve it before review.
- Trace the public export, local imports, blocks, landing page, catalog preview, detail page and displayed example. Use the workspace export in showcase. Fix the shared behavior in ui. Remove obsolete caller code in the same change.
- Inspect the full dependency tree, including styles. Reject simplifications that move prop forwarding, state or wrappers into a helper. Explain each additional layer and show the behavior that needs it.
- Run `bun run lint` before rebuilding to detect stale copies. Run `bun run check` to rebuild and verify all outputs. Compare the affected fixtures with the accepted baseline. Review the displayed examples manually. Source equality alone cannot prove example behavior.
- Report changed callers, source files and bytes, lines added and removed, first-action renders, DOM locations and remaining failures in the [review queue](docs/component-review.md).
