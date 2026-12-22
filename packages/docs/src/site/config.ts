import distribution from "../../.generated/distribution.json";

export { distribution };

export function sourceUrl(path: string) {
  return distribution.repository && `${distribution.repository}/blob/${distribution.ref}/packages/ui/src/${path}`;
}
