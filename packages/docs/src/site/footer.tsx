import { distribution } from "./config";

export function SiteFooter() {
  const link = "font-medium underline underline-offset-4 hover:text-foreground";
  return (
    <footer class="px-4 py-6 text-center text-xs leading-loose text-muted-foreground sm:text-sm">
      {distribution.repository ? (
        <a href={distribution.repository} class={link}>
          preact-ui
        </a>
      ) : (
        "preact-ui"
      )}{" "}
      is a Preact port of{" "}
      <a href="https://ui.shadcn.com/" class={link}>
        shadcn/ui
      </a>
      . View the{" "}
      <a href="https://github.com/shadcn-ui/ui" class={link}>
        upstream source
      </a>
      .
    </footer>
  );
}
