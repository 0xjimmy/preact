import { blockPreviewPath } from "./block-metadata/path";
import { useSignal } from "@preact/signals";
import { WhenOpen } from "../site/when-open";
import { Installation } from "../site/installation";
import { BlockPreview, Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger, Button, DashboardBlock, type FileTreeNode } from "@0xjimmy/preact-ui-components";
import type { ComponentChildren } from "preact";
import { usePath } from "../site/location";
import { PrimarySidebarBlock, primarySidebarVariants, SecondarySidebarBlock } from "@0xjimmy/preact-ui-components";
import { secondarySidebarExamples, secondarySidebarFiles, secondarySidebarSources } from "./block-metadata/sidebar-secondary";
import { loginBlocks, signupBlocks } from "./block-auth";
import sources from "../../.generated/blocks.json";
const authAssetsSource = sources["auth-assets.ts"];
const authFormSource = sources["auth-form.tsx"];
const dashboardSource = sources["dashboard-01.tsx"];
const primarySidebarSource = sources["sidebar-primary.tsx"];

type BlockEntry = {
  id: string;
  description: string;
  code: string;
  files: readonly FileTreeNode[];
  sources: Readonly<Record<string, string>>;
  preview: () => ComponentChildren;
  height?: number;
};

const dashboardVisits = Array.from({ length: 90 }, (_, i) => ({
  time: Date.UTC(2026, 3, 2 + i),
  desktop: Math.round(310 + i * 1.4 + 78 * Math.sin(i * 0.91) + 50 * Math.cos(i * 0.32) + 32 * Math.sin(i * 2.4)),
  mobile: Math.round(195 + i + 54 * Math.cos(i * 0.93) + 43 * Math.sin(i * 0.28) + 21 * Math.cos(i * 2.6)),
}));
const dashboardCode = `import { DashboardBlock } from "@/components/blocks/dashboard-01";

const visitors = [
  ${dashboardVisits.map((row) => JSON.stringify(row)).join(",\n  ")}
];

export default function Page() {
  return <DashboardBlock visitors={visitors} />;
}`;
const dashboardPath = "components/blocks/dashboard-01.tsx";
const dashboardFiles: readonly FileTreeNode[] = [
  { type: "file", name: "page.tsx", path: "app/page.tsx" },
  { type: "file", name: "dashboard-01.tsx", path: dashboardPath },
];
const authVariants: Record<string, string> = sources;
function authFiles(id: string): readonly FileTreeNode[] {
  return [
    { type: "file", name: "page.tsx", path: "app/page.tsx" },
    {
      type: "folder",
      name: "components/blocks",
      path: "components/blocks",
      children: [
        { type: "file", name: `${id}.tsx`, path: `components/blocks/${id}.tsx` },
        { type: "file", name: "auth-form.tsx", path: "components/blocks/auth-form.tsx" },
        { type: "file", name: "auth-assets.ts", path: "components/blocks/auth-assets.ts" },
      ],
    },
  ];
}
function authSources(id: string): Readonly<Record<string, string>> {
  return {
    "components/blocks/auth-form.tsx": authFormSource,
    "components/blocks/auth-assets.ts": authAssetsSource,
    [`components/blocks/${id}.tsx`]: authVariants[`${id}.tsx`] ?? "",
  };
}
const sidebarFiles: readonly FileTreeNode[] = [
  { type: "folder", name: "app", path: "app", children: [{ type: "file", name: "page.tsx", path: "app/page.tsx" }] },
  { type: "folder", name: "components", path: "components", children: [{ type: "file", name: "sidebar-primary.tsx", path: "components/blocks/sidebar-primary.tsx" }] },
];
const sidebarSources = { "components/blocks/sidebar-primary.tsx": primarySidebarSource };

const dashboard: BlockEntry = {
  id: "dashboard-01",
  description: "A dashboard with a sidebar, visitor trends and a data table",
  code: dashboardCode,
  files: dashboardFiles,
  sources: { [dashboardPath]: dashboardSource },
  preview: () => <DashboardBlock visitors={dashboardVisits} />,
  height: 1000,
};

const sidebarEntries: BlockEntry[] = [
  ...primarySidebarVariants.map(([id, description]) => ({
    id,
    description,
    files: sidebarFiles,
    sources: sidebarSources,
    code: `import { PrimarySidebarBlock } from "@/components/blocks/sidebar-primary";\n\nexport default function Page() {\n  return <PrimarySidebarBlock variant="${id}" />;\n}`,
    preview: () => <PrimarySidebarBlock variant={id} />,
  })),
  ...secondarySidebarExamples.map(({ id, description, code }) => ({
    id,
    description,
    code,
    files: secondarySidebarFiles,
    sources: secondarySidebarSources,
    preview: () => <SecondarySidebarBlock variant={id} />,
  })),
];

const loginEntries = authEntries(loginBlocks);
const signupEntries = authEntries(signupBlocks);
function authEntries(entries: typeof loginBlocks): BlockEntry[] {
  return entries.map(({ id, description, code, preview: Preview }) => ({ id, description, code, files: authFiles(id), sources: authSources(id), preview: () => <Preview /> }));
}

const entries = [dashboard, ...sidebarEntries, ...loginEntries, ...signupEntries];
const entriesById = new Map(entries.map((entry) => [entry.id, entry]));
export const blockIds = entries.map(({ id }) => id);

export function BlockExample({ id }: { id: string }) {
  const Preview = entriesById.get(id)?.preview;
  return Preview ? <Preview /> : <h1 class="px-6 py-10">Page not found</h1>;
}

export function StandaloneBlock({ id }: { id: string }) {
  return (
    <main class="min-h-dvh bg-background text-foreground">
      <BlockExample id={id} />
    </main>
  );
}

const categories = [
  ["/blocks", "Featured"],
  ["/blocks/sidebar", "Sidebar"],
  ["/blocks/login", "Login"],
  ["/blocks/signup", "Signup"],
] as const;
const featured = ["dashboard-01", "sidebar-07", "sidebar-03", "login-03", "login-04"].flatMap((id) => {
  const entry = entriesById.get(id);
  return entry === undefined ? [] : [entry];
});

function InstallBlock({ id }: { id: string }) {
  const open = useSignal(false);
  return (
    <Dialog open={open}>
      <DialogTrigger variant="outline" size="sm">
        Install
      </DialogTrigger>
      <DialogContent class="max-h-[85dvh] overflow-y-auto">
        <DialogTitle>Install {id}</DialogTitle>
        <DialogDescription>Add this block and its dependencies to your app.</DialogDescription>
        <WhenOpen open={open} keep>
          <Installation slug={id} />
        </WhenOpen>
      </DialogContent>
    </Dialog>
  );
}

export function BlocksPage() {
  const path = usePath();
  const visible =
    path === "/blocks/all" ? entries : path === "/blocks/sidebar" ? sidebarEntries : path === "/blocks/login" ? loginEntries : path === "/blocks/signup" ? signupEntries : featured;
  return (
    <>
      <section class="mx-auto flex max-w-[1560px] flex-wrap items-end justify-between gap-4 px-6 pt-10 sm:px-10 lg:ps-[60px] lg:pe-[74px]">
        <div class="grid gap-2">
          <h1 class="text-3xl font-semibold tracking-tight">Blocks</h1>
          <p class="max-w-2xl text-base text-pretty text-muted-foreground">Preview a layout, inspect its files and copy the parts you need. The forms use sample data.</p>
        </div>
        <Button asChild variant="outline">
          <a href="/blocks/docs">Using blocks</a>
        </Button>
      </section>
      <nav
        id="blocks"
        aria-label="Block categories"
        class="mx-auto flex max-w-[1560px] scroll-mt-20 flex-wrap items-center gap-x-5 gap-y-2 px-6 sm:gap-x-8 pt-8 pb-4 sm:px-10 lg:ps-[60px] lg:pe-[74px] lg:pt-8"
      >
        {categories.map(([href, name]) => (
          <a
            href={href + "#blocks"}
            key={href}
            aria-current={href === path ? "page" : undefined}
            class="text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground"
          >
            {name}
          </a>
        ))}
        <Button asChild size="sm" variant="secondary" class="ms-auto rounded-full">
          <a href="/blocks/all#blocks" aria-current={path === "/blocks/all" ? "page" : undefined}>
            Browse all blocks
          </a>
        </Button>
      </nav>
      <div class="mx-auto grid max-w-[1560px] gap-10 px-6 pt-1 pb-12 sm:px-8 lg:gap-12 lg:ps-[45px] lg:pe-[45px] lg:pt-3">
        {visible.map(({ id, description, code, files, sources, height }, index) => (
          <BlockPreview
            key={id}
            id={id}
            title={description.replace(/\.$/, "")}
            src={blockPreviewPath(id)}
            defer={index > 0}
            height={height ?? 930}
            files={files}
            sources={{ "app/page.tsx": code, ...sources }}
            initialFile="app/page.tsx"
            actions={<InstallBlock id={id} />}
          />
        ))}
      </div>
    </>
  );
}
