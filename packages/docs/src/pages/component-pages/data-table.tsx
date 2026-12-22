import { useSignal } from "@preact/signals";
import { Badge, Checkbox, CodeBlock, DataTable, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Input, Label, type DataTableColumn } from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { SectionHeading, Preview } from "../../site/page";
import { ComponentPageLayout } from "../component-page-layout";

type Payment = { id: string; email: string; amount: number; status: "Success" | "Pending" | "Failed" };
const payments: readonly Payment[] = [
  { id: "1", email: "ken99@example.com", amount: 316, status: "Success" },
  { id: "2", email: "abe45@example.com", amount: 242, status: "Success" },
  { id: "3", email: "monserrat44@example.com", amount: 837, status: "Pending" },
  { id: "4", email: "silas22@example.com", amount: 874, status: "Success" },
  { id: "5", email: "carmella@example.com", amount: 721, status: "Failed" },
  { id: "6", email: "kim@example.com", amount: 92, status: "Pending" },
];
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const columns: readonly DataTableColumn<Payment>[] = [
  { id: "status", heading: "Status", cell: ({ status }) => <Badge variant={status === "Failed" ? "destructive" : "secondary"}>{status}</Badge> },
  { id: "email", heading: "Email", cell: ({ email }) => email, compare: (a, b) => a.email.localeCompare(b.email) },
  { id: "amount", heading: "Amount", cell: ({ amount }) => dollars.format(amount), compare: (a, b) => a.amount - b.amount },
];

function PaymentsTable() {
  const query = useSignal("");
  const hidden = useSignal<ReadonlySet<string>>(new Set());
  const selected = useSignal<ReadonlySet<string>>(new Set());
  const selectedAction = useSignal("");
  const withActions: readonly DataTableColumn<Payment>[] = [...columns, {
    id: "actions", heading: "Actions", cell: (row) => (
      <DropdownMenu>
        <DropdownMenuTrigger aria-label={`Actions for ${row.email}`}>⋯</DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => { selectedAction.value = `Payment ${row.id}: ${row.status}`; }}>View payment</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => { selected.value = new Set([...selected.peek(), row.id]); }}>Select payment</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  }];
  return (
    <div class="grid w-full min-w-0 gap-4">
      <div class="flex flex-wrap items-center gap-4">
        <Input class="max-w-xs" type="search" aria-label="Filter emails" placeholder="Filter emails…" value={query} onInput={(event) => { query.value = event.currentTarget.value; }} />
        <Label class="flex items-center gap-2"><Checkbox checked={!hidden.value.has("amount")}
          onCheckedChange={(checked) => { hidden.value = new Set(checked ? [] : ["amount"]); }} /> Show amount</Label>
      </div>
      <DataTable label="Payments" columns={withActions} rows={payments} rowId={(row) => row.id}
        filter={(row) => row.email.includes(query.value.toLowerCase())} hiddenColumns={hidden} pageSize={4}
        selected={selected} />
      <p role="status">{selectedAction}</p>
    </div>
  );
}

const code = `<DataTable
  label="Payments"
  columns={columns}
  rows={payments}
  rowId={(row) => row.id}
  pageSize={4}
  selected={selected}
/>`;
export const dataTableDoc: ComponentDoc = {
  slug: "data-table", title: "Data Table", category: "Display",
  description: "A typed native table with sorting, filtering, pagination and selection.",
  exportName: "DataTable", preview: PaymentsTable,
    mini: () => <DataTable label="Payments" columns={columns.filter(column => column.id !== "email")} rows={payments.slice(0, 3)} rowId={row => row.id} />, code,
};

export function DataTablePage() {
  return (
    <ComponentPageLayout slug="data-table" title="Data Table" description={dataTableDoc.description}
      preview={<PaymentsTable />} previewCode={code} sections={["Installation", "Introduction", "Table of Contents", "Prerequisites", "Project Structure", "Set up Table Features", "Basic Table", "Cell Formatting", "Row Actions", "Pagination", "Sorting", "Filtering", "Visibility", "Row Selection", "Reusable Components", "RTL"]}>
      <SectionHeading id="introduction">Introduction</SectionHeading>
      <p>Compose columns and cells with Preact. The component renders a native table and does not load a data-table library.</p>
      <SectionHeading id="table-of-contents">Table of Contents</SectionHeading>
      <ul class="list-disc ps-5"><li><a href="#basic-table">Build a table</a></li><li><a href="#sorting">Set up sorting and filtering</a></li><li><a href="#row-selection">Add selection</a></li></ul>
      <SectionHeading id="prerequisites">Prerequisites</SectionHeading>
      <p>Choose a stable key for every row. Supply the rows and column definitions from your own code.</p>
      <SectionHeading id="project-structure">Project Structure</SectionHeading>
      <CodeBlock code={"payments/\n  columns.tsx\n  page.tsx\ncomponents/ui/data-table.tsx"} />
      <SectionHeading id="set-up-table-features">Set up Table Features</SectionHeading>
      <p>Pass a comparator for sorting. Pass a filter function or selected row IDs when your page needs those controls.</p>
      <SectionHeading id="basic-table">Basic Table</SectionHeading>
      <p class="py-3 text-sm text-muted-foreground">Supply typed rows and column render functions. Use a stable row ID.</p>
      <Preview code={`<DataTable rows={payments} columns={columns} rowId={(row) => row.id} />`}>
        <DataTable label="Payments" rows={payments.slice(0, 2)} columns={columns} rowId={(row) => row.id} />
      </Preview>
      <SectionHeading id="cell-formatting">Cell Formatting</SectionHeading>
      <p>Format numbers with <code>Intl.NumberFormat</code>. Use a column render function to add a badge or other content.</p>
      <SectionHeading id="row-actions">Row Actions</SectionHeading>
      <p>Render a Dropdown Menu in an action column. The main example uses actions that update only the local preview.</p>
      <SectionHeading id="pagination">Pagination</SectionHeading>
      <p>Set the page size to render Previous and Next controls.</p>
      <SectionHeading id="sorting">Sorting</SectionHeading>
      <p class="py-3 text-sm text-muted-foreground">Supply a comparator for a sortable column. Select the header to change the sort direction.</p>
      <SectionHeading id="filtering">Filtering</SectionHeading>
      <p class="py-3 text-sm text-muted-foreground">Pass a filter function to show matching rows.</p>
      <SectionHeading id="visibility">Visibility</SectionHeading>
      <p>Pass a set of hidden column IDs. The Show amount control in the preview demonstrates this option.</p>
      <SectionHeading id="row-selection">Row Selection</SectionHeading>
      <p>Use stable row IDs to keep selected rows when the visible page changes. Pass a writable signal to selected to update it directly. For a controlled selection, pass a plain set or a read-only signal and handle onSelectionChange.</p>
      <SectionHeading id="reusable-components">Reusable Components</SectionHeading>
      <p>Reuse your filter controls and column render functions. Keep row data and action callbacks in your application.</p>
      <SectionHeading id="rtl">RTL</SectionHeading>
      <Preview code={'<div dir="rtl"><DataTable rows={payments} columns={columns} rowId={(row) => row.id} /></div>'}>
        <div dir="rtl" class="w-full"><DataTable label="Payments" rows={payments.slice(0, 2)} columns={columns} rowId={(row) => row.id} /></div>
      </Preview>
    </ComponentPageLayout>
  );
}
