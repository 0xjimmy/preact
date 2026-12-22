import type { HTMLAttributes } from "preact";
import { cn } from "../../lib/utils";

const styles = {
  h1: "scroll-m-20 text-4xl font-extrabold tracking-tight text-balance",
  h2: "scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight",
  h3: "scroll-m-20 text-2xl font-semibold tracking-tight",
  h4: "scroll-m-20 text-xl font-semibold tracking-tight",
  p: "leading-7",
  blockquote: "border-s-2 ps-6 italic",
  ul: "ms-6 list-disc [&>li]:mt-2",
  ol: "ms-6 list-decimal [&>li]:mt-2",
  code: "rounded bg-muted px-1.5 py-0.5 font-mono text-sm",
  lead: "text-xl text-muted-foreground",
  large: "text-lg font-semibold",
  small: "text-sm font-medium leading-none",
  muted: "text-sm text-muted-foreground",
} as const;

type Tag = "h1" | "h2" | "h3" | "h4" | "p" | "blockquote" | "ul" | "ol" | "code" | "span" | "small";
export type TypographyProps = Omit<HTMLAttributes<HTMLElement>, "ref" | "role"> & { as?: Tag; variant?: keyof typeof styles };

export function Typography({ as: Tag = "p", variant, class: classes, className, ...props }: TypographyProps) {
  const base = Tag === "span" ? "p" : Tag;
  return <Tag data-slot="typography" class={cn(styles[variant ?? base], classes, className)} {...props} />;
}
