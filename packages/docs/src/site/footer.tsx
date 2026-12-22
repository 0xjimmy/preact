import { distribution } from "./config";

export function SiteFooter() {
  return (
    <footer class="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-3 border-t px-6 py-6 text-sm text-muted-foreground [&_a:hover]:text-foreground">
      <a class="me-auto font-medium text-foreground" href="/">
        @0xjimmy/preact
      </a>
      <a href="/docs">Documentation</a>
      <a href="/framework/api">API reference</a>
      <a href="/framework/deployment">Deployment</a>
      {distribution.repository && <a href={distribution.repository}>GitHub</a>}
    </footer>
  );
}
