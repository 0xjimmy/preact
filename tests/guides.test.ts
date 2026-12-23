import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const guides = ["AGENTS.md", "README.md", "packages/starter/AGENTS.md", "packages/starter/README.md", ...new Bun.Glob("docs/*.md").scanSync(".")];
const links = guides.flatMap((file) => [...readFileSync(file, "utf8").matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map(([, href]) => ({ file, href: href! })));

test("Markdown links resolve to source files and headings", () => {
  const missing = [];
  for (const { file, href } of links) {
    if (href.includes("://")) continue;
    const [relative, hash] = href.split("#");
    const target = relative ? join(dirname(file), relative) : file;
    if (!existsSync(target)) missing.push(file + " → " + target);
    else if (hash && target.endsWith(".md")) {
      const headings = [...readFileSync(target, "utf8").matchAll(/^#+ (.+)$/gm)].map(([, title]) =>
        title!
          .toLowerCase()
          .replace(/[^a-z0-9 -]/g, "")
          .replaceAll(" ", "-"),
      );
      if (!headings.includes(hash)) missing.push(file + " → " + href);
    }
  }
  expect(missing).toEqual([]);
});

test.if(!!process.env["CHECK_BUILD"])("the README and guide examples point to canonical routes and sections", async () => {
  const root = "packages/docs/dist";
  const { pages, runtime } = await Bun.file(root + "/manifest.json").json();
  const files = new Map<string, string>(pages.map(({ path, file }: { path: string; file: string }) => [path, file]));
  const handlers = runtime.filter((route: string) => route.startsWith("GET /examples/")).map((route: string) => new RegExp("^" + route.slice(4).replace(/:\w+/g, "[^/]+") + "$"));
  for (const { href } of links) {
    if (!href.startsWith("http://localhost:")) continue;
    const { pathname, hash } = new URL(href);
    // The inspector and its optional local reports exist only in development.
    if (pathname === "/bench" || pathname === "/bench/results/page.json" || handlers.some((pattern: RegExp) => pattern.test(pathname))) continue;
    const target = Bun.file(join(root, "public", files.get(pathname) ?? pathname));
    expect(await target.exists(), href).toBeTrue();
    if (hash) expect(await target.text(), href).toContain('id="' + hash.slice(1) + '"');
  }
});
