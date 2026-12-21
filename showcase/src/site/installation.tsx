import { useSignal } from "@preact/signals";
import { CodeBlock, InstallationTabs, Step, Steps } from "@preact-shad/ui";

export function Installation({ slug }: { slug: string }) {
  const sources = useSignal<Record<string, string> | null>(null);
  const loading = useSignal(false);
  const loadError = useSignal(false);
  async function loadSources() {
    if (sources.value || loading.value) return;
    loading.value = true;
    loadError.value = false;
    try {
      const response = await fetch(`/r/${slug}.json`);
      if (!response.ok) throw new Error(response.statusText);
      sources.value = await response.json();
    } catch {
      loadError.value = true;
    } finally {
      loading.value = false;
    }
  }
  return (
    <InstallationTabs slug={slug} onManual={loadSources}>
      <Steps class="pt-2">
        <Step>Complete the <a href="/docs/installation/vite" class="underline">one-time setup</a>.</Step>
        <Step>Copy the missing files into your project. Keep your local changes.
          {sources.value !== null
            ? <div class="mt-4 grid gap-3">
                {Object.entries(sources.value).map(([path, code]) => <CodeBlock key={path} code={code} label={`src/${path}`} collapsible collapsedHeight={216} lineNumbers />)}
              </div>
            : <div class="mt-4 rounded-xl border bg-muted/30 p-4 text-sm text-muted-foreground" aria-live="polite">{loadError.value ? "Component source could not be loaded." : "Loading component source…"}</div>}
        </Step>
      </Steps>
    </InstallationTabs>
  );
}
