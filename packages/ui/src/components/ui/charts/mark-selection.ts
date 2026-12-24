import { batch, computed, signal, useSignal, type Signal } from "@preact/signals";
import { useMemo } from "preact/hooks";
import { useChartOptions } from "./options";

// Geography uses "" for no pin. Other charts use null.
// Only explicit actions write the caller's signal.
export function useMarkSelection<T extends "" | null>(empty: T, external?: Signal<string | T>) {
  const { hover, selection, outline, highlight } = useChartOptions();
  const local = useSignal<string | T>(empty);
  const pin = external ?? local;
  const preview = useMemo(() => signal<string | null>(null), [hover, selection, pin]);
  const active = useMemo(() => computed(() => preview.value ?? (selection ? pin.value : empty)), [preview, selection, pin, empty]);
  function leave() {
    preview.value = null;
  }
  function choose(id: string | T) {
    batch(() => {
      leave();
      if (selection) pin.value = id;
      else preview.value = id;
    });
  }
  function toggle(id: string) {
    if (selection) choose(pin.peek() === id ? empty : id);
  }
  function escape(event: Pick<KeyboardEvent, "key">) {
    if (event.key === "Escape") choose(empty);
  }
  function enter(id: string, event: Pick<PointerEvent, "pointerType">) {
    if (hover && event.pointerType !== "touch") preview.value = id;
  }
  function target(id: string) {
    return { onPointerEnter: (event: PointerEvent) => enter(id, event), onPointerLeave: leave, onPointerCancel: leave };
  }
  return { target, active, pin, preview, selection, outline, highlight, enter, leave, choose, toggle, escape };
}
