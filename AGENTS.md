# Component work

Read [component rules](docs/component-rules.md) before editing or reviewing a component, including a composite, block or AI element. Use the [work map](docs/work-map.md) to identify affected callers. Apply [porting](docs/porting.md) and [visual review](docs/visual-review.md) to the examples.

Use the [benchmark guide](docs/benchmarking.md) to capture a baseline before a change. Check the result against that same baseline. Report behavior, rendered output, costs and gaps in coverage separately. Keep the baseline and limits independent of the candidate. Explain any necessary change to them.

For delegated iterations, use the assigned files only. The coordinator captures a common baseline and runs the browser benchmarks serially. Keep the change focused on one interaction at a time. Report the owner of each update, code removed and added, tradeoffs and outstanding checks. Leave approval boxes open for the user. Do not change the comparison criteria to accept your own patch.
