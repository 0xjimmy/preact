import type { ReadonlySignal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import { useRef } from "preact/hooks";

// Mount each dialog on demand. Keep the native dialog for focus return, but release its list on close.
export function WhenOpen({ open, keep, children }: { open: ReadonlySignal<boolean>; keep?: boolean; children: ComponentChildren }) {
  const mounted = useRef(false);
  if (mounted.current || open.value) {
    mounted.current = !!keep;
    return children;
  }
  return null;
}
