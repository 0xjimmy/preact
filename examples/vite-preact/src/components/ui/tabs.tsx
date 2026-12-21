import { createContext } from "preact";
import { type JSX } from "preact";
import { useContext, useId } from "preact/hooks";
import { cn } from "../../lib/utils";
import { useControllable } from "../../lib/use-controllable";
import type { Reactive } from "../../lib/reactive";

type TabsContextValue = {
  value: string;
  setValue: (value: string) => void;
  baseId: string;
  orientation: "horizontal" | "vertical";
};

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs(): TabsContextValue {
  const context = useContext(TabsContext);
  if (context === null) throw new Error("Tabs parts must be used inside Tabs");
  return context;
}

export type TabsProps = Omit<JSX.IntrinsicElements["div"], "onChange"> & {
  value?: Reactive<string>;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: "horizontal" | "vertical";
};

export function Tabs({ className, value, defaultValue = "", onValueChange, orientation = "horizontal", ...props }: TabsProps) {
  const [current, setCurrent] = useControllable(value, defaultValue);
  const baseId = useId();
  return (
    <TabsContext.Provider
      value={{
        value: current,
        setValue: (next) => {
          setCurrent(next);
          onValueChange?.(next);
        },
        baseId,
        orientation,
      }}
    >
      <div data-slot="tabs" data-orientation={orientation} className={cn("group/tabs flex flex-col gap-2", className)} {...props} />
    </TabsContext.Provider>
  );
}

export function TabsList({ className, ...props }: JSX.IntrinsicElements["div"]) {
  const { orientation } = useTabs();
  return (
    <div
      role="tablist"
      aria-orientation={orientation}
      data-slot="tabs-list"
      className={cn(
        "inline-flex w-fit items-center justify-center rounded-lg bg-muted p-[3px] text-muted-foreground",
        orientation === "horizontal" ? "h-9 flex-row" : "h-fit flex-col",
        className,
      )}
      {...props}
    />
  );
}

export type TabsTriggerProps = JSX.IntrinsicElements["button"] & { value: string };

export function TabsTrigger({ className, value, onClick, onKeyDown, ...props }: TabsTriggerProps) {
  const context = useTabs();
  const active = context.value === value;
  return (
    <button
      type="button"
      role="tab"
      id={`${context.baseId}-tab-${value}`}
      aria-selected={active}
      aria-controls={`${context.baseId}-panel-${value}`}
      data-slot="tabs-trigger"
      data-state={active ? "active" : "inactive"}
      tabIndex={active ? 0 : -1}
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm dark:text-muted-foreground dark:hover:text-foreground",
        className,
      )}
      onClick={(event) => {
        context.setValue(value);
        if (typeof onClick === "function") onClick(event);
      }}
      onKeyDown={(event) => {
        const keys = context.orientation === "horizontal" ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
        if (keys.includes(event.key)) {
          event.preventDefault();
          const tabs = Array.from(event.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="tab"]') ?? []);
          const index = tabs.indexOf(event.currentTarget);
          const direction = event.key === keys[1] ? 1 : -1;
          const next = tabs[(index + direction + tabs.length) % tabs.length];
          next?.focus();
        }
        if (typeof onKeyDown === "function") onKeyDown(event);
      }}
      {...props}
    />
  );
}

export type TabsContentProps = JSX.IntrinsicElements["div"] & { value: string };

export function TabsContent({ className, value, ...props }: TabsContentProps) {
  const context = useTabs();
  if (context.value !== value) return null;
  return (
    <div
      role="tabpanel"
      id={`${context.baseId}-panel-${value}`}
      aria-labelledby={`${context.baseId}-tab-${value}`}
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  );
}
