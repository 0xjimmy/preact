import { useSignal } from "@preact/signals";
import { useEffect } from "preact/hooks";
import type { ComponentDoc } from "./registry";

// Catalog cards mount as they approach the viewport. The editor mounts one after a selection.
// Both use the same native import. An unmounted card must not receive a late result.
export function ComponentPreview({ slug, mini }: { slug: string; mini?: boolean }) {
  const example = useSignal<ComponentDoc | null>();
  useEffect(() => {
    let active = true;
    import("./registry").then(
      ({ DOCS }) => {
        if (active) example.value = DOCS.find((doc) => doc.slug === slug) ?? null;
      },
      () => {
        if (active) example.value = null;
      },
    );
    return () => {
      active = false;
    };
  }, [slug, example]);

  const doc = example.value;
  if (doc === undefined) return <span role="status">Loading preview…</span>;
  if (!doc)
    return (
      <a class="underline" href={"/components/" + slug}>
        Open component
      </a>
    );
  const Preview = (mini && doc.mini) || doc.preview;
  return <Preview />;
}
