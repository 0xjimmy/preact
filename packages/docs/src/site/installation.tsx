import { addUiCommand } from "./commands";
import { useSignal } from "@preact/signals";
import { Button, InstallationTabs, PackageManagerTabs } from "@0xjimmy/preact-ui-components";
import { SourceFiles, type SourceFile } from "./source-files";
import { distribution, sourceUrl } from "./config";

export function Installation({ slug }: { slug: string }) {
  return <InstallOptions key={slug} slug={slug} />;
}

function InstallOptions({ slug }: { slug: string }) {
  const sources = useSignal<SourceFile[] | null>(null);
  const loading = useSignal(false);
  const loadError = useSignal(false);
  async function loadSources() {
    if (sources.value || loading.value) return;
    loading.value = true;
    loadError.value = false;
    try {
      const response = await fetch(`${distribution.sources}/${encodeURIComponent(slug)}.json`);
      if (!response.ok) throw new Error(response.statusText);
      const files: Record<string, string> = await response.json();
      if (!Object.keys(files).length) throw new Error("No files for this component");
      sources.value = Object.entries(files).map(([path, code]) => ({ path: "src/" + path, code, href: sourceUrl(path) }));
    } catch {
      loadError.value = true;
    } finally {
      loading.value = false;
    }
  }
  const commands = { bun: addUiCommand(slug), npm: `npm run add -- ${slug}`, pnpm: `pnpm run add ${slug}`, yarn: `yarn run add ${slug}` };
  return (
    <InstallationTabs
      onManual={loadSources}
      cli={
        <>
          <p class="mb-3 text-sm text-muted-foreground">
            For an existing app,{" "}
            <a class="text-foreground underline underline-offset-4" href="/components/installation#bootstrap">
              set up the copy script
            </a>{" "}
            first.
          </p>
          <PackageManagerTabs commands={commands} />
        </>
      }
    >
      {sources.value !== null ? (
        <div class="grid min-w-0 grid-cols-1 gap-3 text-sm">
          <p>Copy each missing file to the path shown. Keep your existing files.</p>
          <SourceFiles files={sources.value} label="Files to copy" />
        </div>
      ) : loadError.value ? (
        <Button variant="outline" onClick={loadSources}>
          Retry loading source
        </Button>
      ) : (
        <p role="status">Loading source…</p>
      )}
    </InstallationTabs>
  );
}
