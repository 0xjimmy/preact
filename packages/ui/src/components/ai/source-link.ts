export type SourceLink = { url: string; title?: string; description?: string };

export function parseSourceLink(source: SourceLink) {
  if (!URL.canParse(source.url)) return undefined;
  const url = new URL(source.url);
  if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
  if (url.username || url.password) return undefined;
  const hostname = url.hostname.replace(/^www\./, "");
  return { href: url.href, hostname, title: source.title?.trim() || hostname, description: source.description?.trim() };
}
