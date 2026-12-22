import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { Button, type ButtonProps } from "../ui/button";

export function SuggestionList({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return <div role="group" {...props} data-slot="suggestion-list" class={cn(
    "scroll-fade-x flex min-w-0 gap-2 overflow-x-auto overscroll-x-contain [scrollbar-width:none]", classAttribute, className,
  )} />;
}

export type SuggestionProps = Omit<ButtonProps, "children" | "onSelect"> & {
  text: string;
  onSelect?: (text: string) => void;
};

export function Suggestion({ class: classAttribute, className, text, onSelect, onClick, variant = "outline", size = "sm", ...props }: SuggestionProps) {
  return (
    <Button
      type="button"
      {...props}
      data-slot="suggestion"
      variant={variant}
      size={size}
      className={cn("shrink-0", classAttribute, className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onSelect?.(text);
      }}
    >{text}</Button>
  );
}
