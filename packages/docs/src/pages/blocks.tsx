import { Installation } from "../site/installation";
import {
  BlockPreview,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Button,
  Badge,
  ChevronRight,
  DashboardBlock,
  type FileTreeNode,
} from "@0xjimmy/preact-ui-components";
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

export const blockPreviewPath = (id: string) => `/view/new-york-v4/${id}`;

const dashboardCode = 'import { DashboardBlock } from "@/components/blocks/dashboard-01";\n\nexport default function Page() {\n  return <DashboardBlock />;\n}';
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
  description: "A dashboard with sidebar, charts and data table",
  code: dashboardCode,
  files: dashboardFiles,
  sources: { [dashboardPath]: dashboardSource },
  preview: () => <DashboardBlock />,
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

export function StandaloneBlock({ id }: { id: string }) {
  const entry = entriesById.get(id);
  if (entry === undefined)
    return (
      <main class="px-6 py-10">
        <h1>Page not found</h1>
      </main>
    );
  const Preview = entry.preview;
  return (
    <main class="min-h-dvh bg-background text-foreground">
      <Preview />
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

export function BlocksPage() {
  const path = usePath();
  const visible =
    path === "/blocks/all" ? entries : path === "/blocks/sidebar" ? sidebarEntries : path === "/blocks/login" ? loginEntries : path === "/blocks/signup" ? signupEntries : featured;
  return (
    <>
      <section class="mx-auto flex max-w-[1560px] flex-col items-center gap-2 px-6 pt-6 pb-5 text-center lg:pt-20 lg:pb-12">
        <Badge variant="secondary" class="bg-muted text-xs" asChild>
          <a href="/docs/ai-elements">
            Explore AI Elements <ChevronRight aria-hidden="true" />
          </a>
        </Badge>
        <h1 class="text-balance text-3xl leading-[1.2] font-semibold tracking-tight text-primary xl:text-5xl xl:leading-[1.1] xl:tracking-tighter">Building Blocks for the Web</h1>
        <p class="max-w-[36rem] text-balance text-base sm:text-lg">Clean, modern building blocks. Copy and paste into your apps. Built for Preact. Open Source. Free forever.</p>
        <div class="flex flex-wrap justify-center gap-2 pt-2">
          <Button asChild class="h-[35px] rounded-full px-3! shadow-none">
            <a href="#blocks">Browse Blocks</a>
          </Button>
          <Button asChild variant="secondary" class="rounded-full px-3! shadow-none">
            <a href="/docs/components">View Components</a>
          </Button>
        </div>
      </section>
      <nav
        id="blocks"
        aria-label="Block categories"
        class="mx-auto flex max-w-[1560px] scroll-mt-20 flex-wrap items-center gap-x-5 gap-y-2 px-6 sm:gap-x-8 pt-8 pb-4 sm:px-10 lg:ps-[60px] lg:pe-[74px] lg:pt-[50px]"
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
      <div class="mx-auto grid max-w-[1560px] gap-10 px-6 pt-1 pb-12 sm:px-8 lg:gap-12 lg:ps-[45px] lg:pe-[45px] lg:pt-[47px]">
        {visible.map(({ id, description, code, files, sources, height }) => (
          <BlockPreview
            key={id}
            id={id}
            title={description.replace(/\.$/, "")}
            src={blockPreviewPath(id)}
            height={height ?? 930}
            files={files}
            sources={{ "app/page.tsx": code, ...sources }}
            initialFile="app/page.tsx"
            actions={
              <Dialog>
                <DialogTrigger variant="outline" size="sm">
                  Install
                </DialogTrigger>
                <DialogContent class="max-h-[85dvh] overflow-y-auto">
                  <DialogTitle>Install {id}</DialogTitle>
                  <DialogDescription>Add this block and its dependencies to your app.</DialogDescription>
                  <Installation slug={id} />
                </DialogContent>
              </Dialog>
            }
          />
        ))}
      </div>
    </>
  );
}
