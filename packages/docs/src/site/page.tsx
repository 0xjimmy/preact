import type { ComponentChildren, JSX } from "preact";
import { cn } from "@0xjimmy/preact-ui-components";

export { Preview, Step, Steps } from "@0xjimmy/preact-ui-components";
export { Installation } from "./installation";

export function Page({ class: className, children, ...props }: JSX.IntrinsicElements["div"]) {
  return <div className={cn("mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8", className)} {...props}>{children}</div>;
}

export function PageHeader({ title, description, children }: { title: string; description?: string; children?: ComponentChildren }) {
  return (
    <header class="flex flex-col gap-2 pb-6">
      <h1 class="w-fit max-w-full text-3xl font-semibold tracking-tight">{title}</h1>
      {description !== undefined && <p class="text-base text-muted-foreground text-pretty">{description}</p>}
      {children}
    </header>
  );
}

export function Prose({ className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div class={cn("flex flex-col gap-4 text-sm leading-6 text-muted-foreground [&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:text-foreground [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_h3]:mt-4 [&_h3]:font-semibold [&_h3]:text-foreground [&_strong]:text-foreground", className)} {...props} />;
}

export function SectionHeading({ children, id }: { children: ComponentChildren; id?: string }) {
  return <h2 data-doc-heading id={id} class="mt-8 scroll-mt-20 text-2xl leading-tight font-semibold tracking-tight sm:text-[18.75px] sm:leading-[26.25px]">{children}</h2>;
}

