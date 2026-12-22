import { CodeBlock, FileTree, NativeSelect, NativeSelectOption, type FileTreeNode } from "@0xjimmy/preact-ui-components";
import { useSignal, type ReadonlySignal } from "@preact/signals";

export type SourceFile = { path: string; code: string; group?: string; label?: string; line?: number; href?: string };

function tree(files: readonly SourceFile[]) {
  const nodes: FileTreeNode[] = [];
  const folders = new Map<string, FileTreeNode[]>();
  for (const { path, group } of files) {
    const directory = group ?? path.substring(0, path.lastIndexOf("/"));
    const name = directory && !group ? path.slice(directory.length + 1) : path;
    if (directory && !folders.has(directory)) {
      const children: FileTreeNode[] = [];
      folders.set(directory, children);
      nodes.push({ type: "folder", name: directory, path: directory, children });
    }
    (folders.get(directory) ?? nodes).push({ type: "file", name, path });
  }
  return nodes;
}

export function SourceFiles({ files, label }: { files: readonly SourceFile[]; label: string }) {
  const selected = useSignal(files[0]!.path);
  return (
    <div class="source-files flex min-w-0 flex-wrap items-start gap-3 [&>*]:w-full">
      <FileTree class="overflow-y-auto" aria-label={label} nodes={tree(files)} selectedPath={selected} />
      <NativeSelect aria-label={label} value={selected} onChange={(event) => (selected.value = event.currentTarget.value)}>
        {files.map(({ path }) => (
          <NativeSelectOption key={path} value={path}>
            {path}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <Contents files={files} selected={selected} />
    </div>
  );
}

// Only the code and its source link depend on the selected file. Keep the file tree and its open folders mounted.
function Contents({ files, selected }: { files: readonly SourceFile[]; selected: ReadonlySignal<string> }) {
  const file = files.find(({ path }) => path === selected.value)!;
  return (
    <div class="grid min-w-0 grid-cols-1 gap-3">
      <CodeBlock
        key={file.path}
        label={file.label ?? file.path}
        code={file.code}
        lineNumbers
        startLine={file.line ?? 1}
        wrap
        showWrapToggle
        codeClassName="max-h-[28rem] wrap-anywhere"
      />
      {file.href && (
        <a class="w-fit underline" href={file.href} target="_blank" rel="noreferrer">
          View on GitHub
        </a>
      )}
    </div>
  );
}
