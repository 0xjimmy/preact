import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { ChevronDown } from "../../lib/icons";

export function NativeSelect({ class: classProp, className, children, dir, ...props }: JSX.IntrinsicElements["select"]) {
  return (
    <div data-slot="native-select" dir={dir} className="relative">
      <select
        data-slot="native-select-control"
        dir={dir}
        className={cn(
          "h-9 w-full appearance-none rounded-md border border-input bg-transparent px-3 py-1 pe-8 text-sm shadow-xs transition-[color,box-shadow] outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30",
          "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
          "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
          classProp, className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute end-2.5 top-1/2 size-4 -translate-y-1/2 opacity-50" />
    </div>
  );
}

export function NativeSelectOption(props: JSX.IntrinsicElements["option"]) {
  return <option data-slot="native-select-option" {...props} />;
}

export function NativeSelectOptGroup(props: JSX.IntrinsicElements["optgroup"]) {
  return <optgroup data-slot="native-select-optgroup" {...props} />;
}
