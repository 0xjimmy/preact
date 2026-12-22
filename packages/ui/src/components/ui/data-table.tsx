import { useSignal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import { read, type Reactive } from "../../lib/reactive";
import { isWritableSignal } from "../../lib/writable-signal";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "./table";

export type DataTableColumn<Row> = {
  id: string;
  heading: string;
  cell: (row: Row) => ComponentChildren;
  compare?: (a: Row, b: Row) => number;
};

export type DataTableProps<Row> = {
  columns: readonly DataTableColumn<Row>[];
  rows: Reactive<readonly Row[]>;
  rowId: (row: Row) => string;
  label?: string;
  hiddenColumns?: Reactive<ReadonlySet<string>>;
  filter?: (row: Row) => boolean;
  pageSize?: number;
  selected?: Reactive<ReadonlySet<string>>;
  onSelectionChange?: (selected: ReadonlySet<string>) => void;
  empty?: ComponentChildren;
};
type Sort = { column: string; direction: "ascending" | "descending" };

export function DataTable<Row>({ columns, rows, rowId, label, hiddenColumns, filter, pageSize,
  selected, onSelectionChange, empty = "No results." }: DataTableProps<Row>) {
  const sort = useSignal<Sort | undefined>(undefined);
  const page = useSignal(0);
  const localSelection = useSignal<ReadonlySet<string>>(new Set());
  const target = selected ?? localSelection;
  const selection = read(target);
  const selectable = selected !== undefined || onSelectionChange !== undefined;
  const hidden = hiddenColumns === undefined ? undefined : read(hiddenColumns);
  const visibleColumns = columns.filter(({ id }) => !hidden?.has(id));
  const source = read(rows);
  const filtered = filter === undefined ? source : source.filter(filter);
  const order = sort.value;
  const compare = columns.find((column) => column.id === order?.column)?.compare;
  const sorted = compare === undefined ? filtered : [...filtered].sort((a, b) => order?.direction === "descending" ? compare(b, a) : compare(a, b));
  const size = pageSize === undefined ? Math.max(1, sorted.length) : Math.max(1, Math.floor(pageSize));
  const lastPage = Math.max(0, Math.ceil(sorted.length / size) - 1);
  const currentPage = Math.min(page.value, lastPage);
  const visibleRows = sorted.slice(currentPage * size, (currentPage + 1) * size);
  const pageIds = visibleRows.map(rowId);
  const pageSelected = pageIds.length > 0 && pageIds.every((id) => selection.has(id));
  function setSelection(ids: readonly string[], checked: boolean) {
    const next = new Set(selection);
    for (const id of ids) {
      if (checked) next.add(id);
      else next.delete(id);
    }
    if (isWritableSignal(target)) target.value = next;
    onSelectionChange?.(next);
  }

  return (
    <div data-slot="data-table" class="grid min-w-0 grid-cols-1 gap-3">
      <div class="rounded-md border">
        <Table>
          {label !== undefined && <TableCaption class="sr-only">{label}</TableCaption>}
          <TableHeader><TableRow>
            {selectable && <TableHead scope="col"><Checkbox aria-label="Select page" disabled={pageIds.length === 0}
              checked={pageSelected} onCheckedChange={(checked) => setSelection(pageIds, checked)} /></TableHead>}
            {visibleColumns.map(({ id, heading, compare: canSort }) => (
              <TableHead key={id} scope="col" aria-sort={order?.column === id ? order.direction : undefined}>
                {canSort === undefined ? heading : <Button type="button" size="sm" variant="ghost" onClick={() => {
                  sort.value = { column: id, direction: order?.column === id && order.direction === "ascending" ? "descending" : "ascending" };
                }}>{heading}<span aria-hidden="true">{order?.column === id ? order.direction === "ascending" ? "↑" : "↓" : "↕"}</span></Button>}
              </TableHead>
            ))}
          </TableRow></TableHeader>
          <TableBody>
            {visibleRows.map((row) => {
              const id = rowId(row);
              return <TableRow key={id} data-state={selection.has(id) ? "selected" : undefined}>
                {selectable && <TableCell><Checkbox aria-label={`Select row ${id}`} checked={selection.has(id)}
                  onCheckedChange={(checked) => setSelection([id], checked)} /></TableCell>}
                {visibleColumns.map((column) => <TableCell key={column.id}>{column.cell(row)}</TableCell>)}
              </TableRow>;
            })}
            {visibleRows.length === 0 && <TableRow><TableCell colSpan={Math.max(1, visibleColumns.length + Number(selectable))} class="h-24 text-center">{empty}</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
      {pageSize !== undefined && <div class="flex flex-wrap items-center justify-end gap-2">
        <p class="me-auto text-sm text-muted-foreground">{selectable ? `${selection.size} selected · ` : ""}Page {currentPage + 1} of {lastPage + 1}</p>
        <Button type="button" variant="outline" size="sm" disabled={currentPage === 0} onClick={() => { page.value = currentPage - 1; }}>Previous</Button>
        <Button type="button" variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => { page.value = currentPage + 1; }}>Next</Button>
      </div>}
    </div>
  );
}
