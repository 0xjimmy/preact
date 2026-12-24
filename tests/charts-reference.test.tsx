import { expect, test } from "bun:test";
import { render } from "preact-render-to-string";
import { families } from "../packages/docs/src/pages/charts/contract";
import { ChartReference } from "../packages/docs/src/pages/charts/reference";

for (const [slug, title] of families) {
  test(title + " has a native API disclosure and an example link", () => {
    const html = render(<ChartReference slug={slug} />);
    expect(html).toMatch(/^<details class="[^"]+"><summary/);
    expect(html).toContain("API reference");
    expect(html).toContain('<th scope="row"');
    expect(html).toContain("Required");
    expect(html).toContain("Optional");
    expect(html).toContain("signal");
    expect(html).toMatch(/href="#[a-z-]+"/);
    expect(html).not.toContain("<svg");
  });
}
