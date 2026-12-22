import ui from "../../../ui/package.json";
import installer from "../../../../scripts/installer.json";

export const distribution = {
  repository: (import.meta.env["VITE_REPOSITORY_URL"] ?? ui.repository.replace("github:", "https://github.com/")).replace(/\/+$/, ""),
  ref: import.meta.env["VITE_REPOSITORY_REF"] || "main",
  sources: (import.meta.env["VITE_SOURCE_URL"] || "/r").replace(/\/+$/, ""),
  packageName: import.meta.env["VITE_UI_PACKAGE"] || ui.name,
  installer: import.meta.env["VITE_INSTALLER_PACKAGE"] || installer.name,
};

export function sourceUrl(path: string) {
  return distribution.repository && `${distribution.repository}/blob/${distribution.ref}/packages/ui/src/${path}`;
}
