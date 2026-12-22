import { Marker, MarkerContent, MarkerIcon, Spinner } from "@0xjimmy/preact-ui-components";

export const markerShimmerCode = `<Marker role="status">
  <MarkerIcon><Spinner /></MarkerIcon>
  <MarkerContent class="shimmer">Thinking…</MarkerContent>
</Marker>
<Marker variant="separator" role="status">
  <MarkerContent class="shimmer">Reading 4 files</MarkerContent>
</Marker>`;

export function MarkerShimmerPreview() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-4">
      <Marker role="status">
        <MarkerIcon><Spinner /></MarkerIcon>
        <MarkerContent class="shimmer">Thinking…</MarkerContent>
      </Marker>
      <Marker variant="separator" role="status">
        <MarkerContent class="shimmer">Reading 4 files</MarkerContent>
      </Marker>
    </div>
  );
}
