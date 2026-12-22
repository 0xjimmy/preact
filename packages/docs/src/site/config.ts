import { feature } from "bun:bundle";
import distribution from "../../.generated/distribution.json";

export { distribution };
export const staticOnly = feature("PREACT_STATIC") ? true : false;

export function sourceUrl(path: string) {
  return distribution.repository && `${distribution.repository}/blob/${distribution.ref}/packages/ui/src/${path}`;
}
