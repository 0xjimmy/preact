import type { ComponentChildren } from "preact";
import { Marker, MarkerContent } from "../ui/marker";

export function Checkpoint({ children, onRestore }: { children: ComponentChildren; onRestore: () => void }) {
  return <Marker variant="separator" as="button" type="button" onClick={onRestore}>
    <MarkerContent>{children}</MarkerContent>
  </Marker>;
}
