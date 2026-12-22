import { computed, useSignal } from "@preact/signals";
import { useMemo, useRef } from "preact/hooks";
import type { JSX } from "preact";
import { File, Folder } from "lucide-preact";
import { ChevronRight } from "../../lib/icons";
import { isWritableSignal } from "../../lib/writable-signal";
import type { Reactive } from "../../lib/reactive";
import { cn } from "../../lib/utils";
import { Button, buttonVariants } from "../ui/button";

export type FileTreeNode =
  | { type: "file"; name: string; path: string }
  | { type: "folder"; name: string; path: string; children: readonly FileTreeNode[] };

export type FileTreeProps = Omit<JSX.IntrinsicElements["ul"], "children" | "onSelect"> & {
  nodes: readonly FileTreeNode[];
  selectedPath?: Reactive<string | undefined>;
  defaultSelectedPath?: string;
  defaultExpanded?: boolean | readonly string[];
  onSelect?: (path: string) => void;
};

type NodeProps = {
  node: FileTreeNode;
  selected: Reactive<string | undefined>;
  initiallyExpanded: boolean | readonly string[];
  select: (path: string) => void;
};

function FileRow({ path, name, selected, select }: { path: string; name: string; selected: NodeProps["selected"]; select: NodeProps["select"] }) {
  const active = useMemo(() => typeof selected === "string" || selected === undefined
    ? selected === path
    : computed(() => selected.value === path), [selected, path]);
  return (
    <li data-slot="file-tree-file" class="min-w-0">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-current={active}
        class="w-full justify-start font-normal aria-[current=true]:bg-accent aria-[current=true]:text-accent-foreground"
        title={name}
        onClick={() => select(path)}
      >
        <File aria-hidden="true" />
        <span class="truncate">{name}</span>
      </Button>
    </li>
  );
}

function TreeNode({ node, selected, initiallyExpanded, select }: NodeProps) {
  if (node.type === "file") return <FileRow path={node.path} name={node.name} selected={selected} select={select} />;
  return (
    <li data-slot="file-tree-folder" class="min-w-0">
      <details class="group/file-folder" open={typeof initiallyExpanded === "boolean" ? initiallyExpanded : initiallyExpanded.includes(node.path)}>
        <summary title={node.name} class={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "w-full list-none justify-start font-normal [&::-webkit-details-marker]:hidden",
        )}>
          <ChevronRight class="size-3 motion-safe:transition-transform group-open/file-folder:rotate-90 rtl:-scale-x-100" aria-hidden="true" />
          <Folder aria-hidden="true" />
          <span class="truncate">{node.name}</span>
        </summary>
        <ul class="ms-4 min-w-0">
          {node.children.map((child) => <TreeNode key={child.path} node={child} selected={selected} initiallyExpanded={initiallyExpanded} select={select} />)}
        </ul>
      </details>
    </li>
  );
}

export function FileTree({ class: classAttribute, className, nodes, selectedPath, defaultSelectedPath, defaultExpanded = true, onSelect, ...props }: FileTreeProps) {
  const localSelection = useSignal(defaultSelectedPath);
  const selected = selectedPath ?? localSelection;
  const { current: initiallyExpanded } = useRef(defaultExpanded);
  const select = (path: string) => {
    if (isWritableSignal(selected)) selected.value = path;
    onSelect?.(path);
  };
  return (
    <ul {...props} data-slot="file-tree" class={cn("w-full min-w-0 text-sm", classAttribute, className)}>
      {nodes.map((node) => <TreeNode key={node.path} node={node} selected={selected} initiallyExpanded={initiallyExpanded} select={select} />)}
    </ul>
  );
}
