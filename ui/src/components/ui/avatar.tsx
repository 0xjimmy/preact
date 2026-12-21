import { createContext } from "preact";
import { useContext } from "preact/hooks";
import type { JSX } from "preact";
import { useSignal, type Signal } from "@preact/signals";
import { cn } from "../../lib/utils";

type AvatarStatus = "idle" | "loaded" | "error";

const AvatarContext = createContext<Signal<AvatarStatus> | null>(null);

export function Avatar({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["span"]) {
  const status = useSignal<AvatarStatus>("idle");
  return (
    <AvatarContext.Provider value={status}>
      <span data-slot="avatar" className={cn("relative flex size-8 shrink-0 overflow-hidden rounded-full", classAttribute, className)} {...props} />
    </AvatarContext.Provider>
  );
}

export function AvatarImage({ class: classAttribute, className, onError, onLoad, ...props }: JSX.IntrinsicElements["img"]) {
  const status = useContext(AvatarContext);
  if (status === null) throw new Error("AvatarImage must be used inside Avatar");
  return (
    <img
      data-slot="avatar-image"
      className={cn("aspect-square size-full object-cover", status.value === "error" && "hidden", classAttribute, className)}
      onLoad={(event) => {
        status.value = "loaded";
        if (typeof onLoad === "function") onLoad(event);
      }}
      onError={(event) => {
        status.value = "error";
        if (typeof onError === "function") onError(event);
      }}
      {...props}
    />
  );
}

export function AvatarFallback({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["span"]) {
  const status = useContext(AvatarContext);
  if (status === null) throw new Error("AvatarFallback must be used inside Avatar");
  return <span data-slot="avatar-fallback" className={cn("flex size-full items-center justify-center rounded-full bg-muted", status.value === "loaded" && "hidden", classAttribute, className)} {...props} />;
}
