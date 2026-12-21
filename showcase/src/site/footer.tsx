export function SiteFooter() {
  const link = "font-medium underline underline-offset-4 hover:text-foreground";
  return <footer class="px-4 py-6 text-center text-xs leading-loose text-muted-foreground sm:text-sm">
    Ported to Preact from <a href="https://ui.shadcn.com/" class={link}>shadcn/ui</a>. View the original source on{" "}
    <a href="https://github.com/shadcn-ui/ui" class={link}>GitHub</a>.
  </footer>;
}
