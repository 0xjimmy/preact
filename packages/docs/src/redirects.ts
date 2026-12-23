// Derive old bookmarks from real pages so an unknown slug still returns 404.
export function bookmarks(paths: Iterable<string>) {
  const moved = new Map<string, string>();
  for (const path of paths) {
    if (path === "/docs/structure") moved.set("/docs/packages", path);
    else if (path === "/framework") {
      moved.set("/docs/framework", path);
      moved.set("/framework/getting-started", path);
    } else if (path.startsWith("/framework/")) moved.set("/docs" + path, path);
    else if (path === "/components/gallery") moved.set("/docs/components", path);
    else if (/^\/components\/(installation|theming|types|ai-elements|utils)(\/|$)/.test(path)) moved.set(path.replace("/components", "/docs"), path);
    else if (path.startsWith("/components/")) moved.set("/docs" + path, path);
  }
  return moved;
}
