import { useSignal } from "@preact/signals";
import { Button, CodeBlock, FileTree, InstallationTabs, PackageManagerTabs } from "@preact-shad/ui";
import { distribution, sourceUrl } from "./config";

export function Installation({ slug }: { slug: string }) {
  return <SourceFiles key={slug} slug={slug} />;
}

function SourceFiles({ slug }: { slug: string }) {
  const sources = useSignal<Record<string, string> | null>(null);
  const selected = useSignal("");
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
      const first = Object.keys(files)[0];
      if (!first) throw new Error("No files for this component");
      selected.value = first;
      sources.value = files;
    } catch {
      loadError.value = true;
    } finally {
      loading.value = false;
    }
  }
  const command = `${distribution.installer} add ${slug}`;
  const path = selected.value;
  const github = sourceUrl(path);
  return (
    <InstallationTabs onManual={loadSources} cli={
      <PackageManagerTabs commands={{ bun: `bunx ${command}`, npm: `npx ${command}`, pnpm: `pnpx ${command}`, yarn: `yarn dlx ${command}` }} />
    }>
      {sources.value !== null
        ? <div class="grid min-w-0 grid-cols-1 gap-3 text-sm">
            <p>Copy each missing file to the path shown. Keep your existing files.</p>
            <FileTree aria-label="Files to copy" selectedPath={selected} onSelect={file => { selected.value = file; }}
              nodes={Object.keys(sources.value).map(file => ({ type: "file", name: `src/${file}`, path: file }))} />
            <CodeBlock key={path} code={sources.value[path] ?? ""} label={`src/${path}`} copyable collapsible collapsedHeight={216} lineNumbers />
            {github && <a class="w-fit underline" href={github} target="_blank" rel="noreferrer">View on GitHub</a>}
          </div>
        : loadError.value ? <Button variant="outline" onClick={loadSources}>Retry loading source</Button>
        : <p role="status">Loading source…</p>}
    </InstallationTabs>
  );
}
