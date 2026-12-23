import { join } from "node:path";
import type { Result } from "./scores";

// Only local static responses can be reused. A live route, failed request or third-party URL needs a new measurement.
export function staticRequests(result: Pick<Result, "audits" | "requestedUrl">) {
  const { origin, pathname } = new URL(result.requestedUrl);
  const paths = new Set<string>();
  for (const item of result.audits["network-requests"]?.details?.items ?? []) {
    const url = item.url && URL.parse(item.url);
    // Inline images are part of the HTML, CSS or script bytes we already compare.
    if (url && url.protocol === "data:" && item.statusCode === 200) continue;
    if (!url || url.origin !== origin || item.statusCode !== 200 || url.pathname.includes("%")) return;
    paths.add(url.pathname);
  }
  return paths.has(pathname) ? paths : undefined;
}

export function compareFiles(before: string, after: string) {
  const checked = new Map<string, Promise<boolean>>();
  async function same(path: string) {
    const a = Bun.file(join(before, path));
    const b = Bun.file(join(after, path));
    if (!(await a.exists())) return !(await b.exists());
    return (await b.exists()) && Buffer.from(await a.bytes()).equals(await b.bytes());
  }
  async function compare(url: string) {
    for (const path of [url, join(url, "index.html")]) {
      const file = join("public", path);
      if (!(await same(file))) return false;
      if (await Bun.file(join(before, file)).exists()) return same(join("gzip", path + ".gz"));
    }
    return false;
  }
  return (path: string) => {
    if (!checked.has(path)) checked.set(path, compare(path));
    return checked.get(path)!;
  };
}
