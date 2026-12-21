import registryJson from "../registry.json";

export type RegistryFile = {
  /** Path inside the @preact-shad/ui package. */
  path: string;
  /** Destination, relative to the aliases in components.json. */
  target: string;
};

export type RegistryItem = {
  name: string;
  type: "ui" | "lib" | "style";
  description: string;
  dependencies?: readonly string[];
  registryDependencies?: readonly string[];
  files: readonly RegistryFile[];
};

/** The registry is shared with the CLI as plain JSON. */
export const registry = (registryJson.items as readonly RegistryItem[]);

export function getRegistryItem(name: string): RegistryItem | undefined {
  return registry.find((item) => item.name === name);
}
