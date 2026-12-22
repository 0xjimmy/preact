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
  const command = `${distribution.installer} add ${slug}`;
  const commands = distribution.installer
    ? { bun: `bunx ${command}`, npm: `npx ${command}`, pnpm: `pnpx ${command}`, yarn: `yarn dlx ${command}` }
    : { bun: `bun run preact add ${slug}`, npm: `npx --no-install preact add ${slug}`, pnpm: `pnpm exec preact add ${slug}`, yarn: `yarn preact add ${slug}` };
  return (
    <InstallationTabs
      onManual={loadSources}
      cli={
        <>
          {!distribution.installer && (
            <p class="mb-3 text-sm text-muted-foreground">
              Install the{" "}
              <a class="text-foreground underline underline-offset-4" href="/components/installation#package">
                local package
              </a>{" "}
              first, or use Manual.
            </p>
          )}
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
