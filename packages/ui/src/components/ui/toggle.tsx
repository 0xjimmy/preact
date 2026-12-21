import type { JSX } from "preact";
import { cn } from "../../lib/utils";
import { variants, type VariantProps } from "../../lib/variants";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";

export const toggleVariants = variants(
  "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-[color,box-shadow] outline-none hover:bg-muted hover:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border border-input bg-transparent shadow-xs hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        default: "h-9 min-w-9 px-2",
        sm: "h-8 min-w-8 px-1.5",
        lg: "h-10 min-w-10 px-2.5",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export type ToggleProps = Omit<JSX.IntrinsicElements["button"], "onChange"> &
  VariantProps<typeof toggleVariants> & {
    pressed?: Reactive<boolean>;
    defaultPressed?: boolean;
    onPressedChange?: (pressed: boolean) => void;
  };

export function Toggle({ class: classAttribute, className, variant, size, pressed, defaultPressed = false, onPressedChange, onClick, ...props }: ToggleProps) {
  const [isPressed, setPressed] = useControllable(pressed, defaultPressed);
  return (
    <button
      type="button"
      data-slot="toggle"
      data-state={isPressed ? "on" : "off"}
      aria-pressed={isPressed}
      className={cn(toggleVariants({ variant, size }), classAttribute, className)}
      onClick={(event) => {
        setPressed(!isPressed);
        onPressedChange?.(!isPressed);
        if (typeof onClick === "function") onClick(event);
      }}
      {...props}
    />
  );
}
