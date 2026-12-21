import { useSignal } from "@preact/signals";
import { CodeBlock, InstallationTabs, PackageManagerTabs, Step, Steps } from "@preact-shad/ui";

import { getRegistryItem, type RegistryFile } from "@preact-shad/ui/registry";

const componentSources = import.meta.glob([
  "../../../../packages/ui/src/components/**/*.{ts,tsx}",
  "../../../../packages/ui/src/lib/**/*.{ts,tsx}",
  "../../../../packages/ui/src/styles/**/*.css",
], {
  query: "?raw",
  import: "default",
}) as Record<string, () => Promise<string>>;

function installationFiles(slug: string): RegistryFile[] {
  const seen = new Set<string>();
  const files: RegistryFile[] = [];
  function visit(name: string) {
    if (seen.has(name)) return;
    seen.add(name);
    const item = getRegistryItem(name);
    if (item === undefined) return;
    for (const dependency of item.registryDependencies ?? []) visit(dependency);
    for (const file of item.files) {
      if (!files.some(({ path }) => path === file.path)) files.push(file);
    }
  }
  visit(slug);
  return files;
}

export function Installation({ slug }: { slug: string }) {
  const sources = useSignal<readonly (RegistryFile & { code: string })[] | null>(null);
  const loading = useSignal(false);
  const loadError = useSignal(false);
  const loadSources = async () => {
    if (sources.value !== null || loading.value) return;
    loading.value = true;
    loadError.value = false;
    try {
      const files = installationFiles(slug);
      if (files.length === 0) throw new Error("Missing installer item.");
      sources.value = await Promise.all(files.map(async (file) => {
        const load = componentSources[`../../../../packages/ui/${file.path}`];
        if (load === undefined) throw new Error(`Missing source: ${file.path}`);
        return { ...file, code: await load() };
      }));
    } catch {
      loadError.value = true;
    } finally {
      loading.value = false;
    }
  };

  return (
    <InstallationTabs slug={slug} onManual={() => { void loadSources(); }}>
      <Steps class="pt-2">
        {slug === "button" && <Step>Install the following dependencies:<div class="mt-4"><PackageManagerTabs dependency="preact @preact/signals lucide-preact" /></div></Step>}
        <Step>Copy and paste the following files into your project.
          {sources.value !== null
            ? <div class="mt-4 grid gap-3">
                {sources.value.map(({ target, code }) => <CodeBlock key={target} code={code} label={target} collapsible collapsedHeight={216} lineNumbers />)}
              </div>
            : <div class="mt-4 rounded-xl border bg-muted/30 p-4 text-sm text-muted-foreground" aria-live="polite">{loadError.value ? "Component source could not be loaded." : "Loading component source…"}</div>}
        </Step>
        <Step>Update the import paths to match your project setup.</Step>
      </Steps>
    </InstallationTabs>
  );
}
