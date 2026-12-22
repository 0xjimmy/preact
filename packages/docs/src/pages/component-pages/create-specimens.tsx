import { ArrowLeft, ArrowRight, Button, Check, ChevronDown, Copy, EnvironmentVariables, IconPreviewGrid, Search, ThemeSwatches, Settings, Trash } from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";

const tokens = ["background", "foreground", "primary", "secondary", "muted", "accent"].map((name) => ({
  label: `--${name}`,
  color: `var(--${name})`,
}));
const icons = [Copy, Trash, ArrowLeft, ArrowRight, Check, ChevronDown, Search, Settings];
const labels = ["Copy", "Delete", "Back", "Forward", "Check", "Expand", "Search", "Settings"];
const variables = [{ name: "API_URL", value: "https://api.example.com" }, { name: "DATABASE_URL", masked: true }] as const;

export const createSpecimenDocs: readonly ComponentDoc[] = [
  {
    slug: "theme-swatches", title: "Theme Swatches", category: "Display",
    description: "Show named color samples that follow the current theme.",
    exportName: "ThemeSwatches",
    preview: () => <ThemeSwatches swatches={tokens} className="w-full max-w-md" />,
    code: '<ThemeSwatches swatches={[{ label: "--primary", color: "var(--primary)" }]} />',
  },
  {
    slug: "icon-preview-grid", title: "Icon Preview Grid", category: "Display",
    description: "Show a labeled grid of sample icons.",
    exportName: "IconPreviewGrid",
    preview: () => <IconPreviewGrid className="w-full max-w-sm" icons={icons.map((Icon, index) => ({ name: labels[index] ?? "", icon: <Icon aria-hidden="true" /> }))} />,
    code: '<IconPreviewGrid icons={[{ name: "Search", icon: <Search aria-hidden="true" /> }]} />',
  },
  {
    slug: "environment-variables", title: "Environment Variables", category: "Display",
    description: "Show public configuration values and mark protected values as hidden.",
    exportName: "EnvironmentVariables",
    preview: () => <EnvironmentVariables className="w-full max-w-md" variables={variables} description="Production" actions={<><Button variant="outline">Edit</Button><Button>Deploy</Button></>} />,
    code: '<EnvironmentVariables variables={[{ name: "DATABASE_URL", masked: true }]} description="Production" />',
  },
];
