import { createContext, type JSX } from "preact";
import { useContext } from "preact/hooks";
import type { ReadonlySignal } from "@preact/signals";

export type Direction = "ltr" | "rtl";
type DirectionValue = Direction | ReadonlySignal<Direction>;
type DirectionProviderProps = Omit<JSX.IntrinsicElements["div"], "dir"> & { direction: DirectionValue };

const DirectionContext = createContext<DirectionValue>("ltr");

export function DirectionProvider({ direction, ...props }: DirectionProviderProps) {
  return (
    <DirectionContext.Provider value={direction}>
      <div data-slot="direction-provider" {...props} dir={direction} />
    </DirectionContext.Provider>
  );
}

export function useDirection(): Direction {
  const value = useContext(DirectionContext);
  return typeof value === "string" ? value : value.value;
}
