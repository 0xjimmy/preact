import { useSignal } from "@preact/signals";
import { Activity, ChartBar, Circle, CirclePlus, Folder, LayoutDashboard, ListTodo, Mail, PanelLeft, TrendingDown, TrendingUp, Users } from "lucide-preact";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { ChartSurface } from "../ui/charts/options";
import { LayerPlot } from "../ui/charts/markets";
import { Separator } from "../ui/separator";
import { Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "../ui/sidebar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";

export type DashboardRow = { name: string; status: string; total: number };
const entries: readonly DashboardRow[] = [
  { name: "Cover page", status: "In progress", total: 18 },
  { name: "Table of contents", status: "Done", total: 29 },
  { name: "Executive summary", status: "Done", total: 10 },
  { name: "Technical approach", status: "In progress", total: 27 },
];

const metrics = [
  { label: "Total Revenue", value: "$1,250.00", change: "+12.5%", summary: "Trending up this month", note: "Visitors for the last 6 months" },
  { label: "New Customers", value: "1,234", change: "−20%", summary: "Down 20% this period", note: "Acquisition needs attention" },
  { label: "Active Accounts", value: "45,678", change: "+12.5%", summary: "Strong user retention", note: "Engagement exceeds targets" },
  { label: "Growth Rate", value: "4.5%", change: "+4.5%", summary: "Steady performance increase", note: "Meets growth projections" },
] as const;
const navigation = [
  { label: "Dashboard", Icon: LayoutDashboard },
  { label: "Lifecycle", Icon: ListTodo },
  { label: "Analytics", Icon: ChartBar },
  { label: "Projects", Icon: Folder },
  { label: "Team", Icon: Users },
] as const;
export type DashboardVisit = { time: number; desktop: number; mobile: number };
const day = 86_400_000;
const date = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });

function Visitors({ visitors }: { visitors: readonly DashboardVisit[] }) {
  const period = useSignal<number>(90);
  const start = (visitors.at(-1)?.time ?? 0) - (period.value - 1) * day;
  const rows = visitors.filter((row) => row.time >= start);
  return (
    <Card class="min-w-0">
      <CardHeader>
        <CardTitle>Total Visitors</CardTitle>
        <CardDescription>Daily visits by device over the last {period.value} days</CardDescription>
        <div role="group" aria-label="Visitor period" class="flex flex-wrap gap-1">
          {[90, 30, 7].map((count) => (
            <Button
              key={count}
              type="button"
              variant={period.value === count ? "secondary" : "ghost"}
              size="sm"
              aria-pressed={period.value === count}
              onClick={() => {
                period.value = count;
              }}
            >
              {count} days
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <ChartSurface>
          <LayerPlot
            key={period.value}
            aria-label="Daily visitors by device"
            formatX={date.format}
            panes={[
              {
                id: "Visitors",
                height: 210,
                layers: [
                  { id: "Desktop", mark: "area", data: rows.map((row) => [row.time, row.desktop]) },
                  { id: "Mobile", mark: "area", data: rows.map((row) => [row.time, row.mobile]) },
                ],
              },
            ]}
          />
        </ChartSurface>
      </CardContent>
    </Card>
  );
}

/** Supply daily visitors in ascending order with UTC times in milliseconds. */
export function DashboardBlock({ rows = entries, visitors = [] }: { rows?: readonly DashboardRow[]; visitors?: readonly DashboardVisit[] }) {
  const active = useSignal<string>("Lifecycle");
  return (
    <section aria-label="Dashboard" class="min-h-dvh bg-sidebar p-2">
      <SidebarProvider class="min-h-[calc(100dvh-1rem)] gap-2">
        <Sidebar class="hidden border-0 md:flex md:w-[min(17rem,27vw)]">
          <SidebarHeader class="flex items-center gap-2 py-3 font-semibold">
            <Circle class="size-4" aria-hidden="true" /> Acme Inc.
          </SidebarHeader>
          <SidebarContent aria-label="Dashboard navigation" class="gap-3">
            <div class="flex gap-2">
              <Button
                variant="default"
                size="sm"
                class="flex-1 justify-start"
                onClick={() => {
                  active.value = "Quick Create";
                }}
              >
                <CirclePlus aria-hidden="true" />
                Quick Create
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Inbox"
                onClick={() => {
                  active.value = "Inbox";
                }}
              >
                <Mail aria-hidden="true" />
              </Button>
            </div>
            <SidebarMenu>
              {navigation.map(({ label, Icon }) => (
                <SidebarMenuItem key={label}>
                  <SidebarMenuButton
                    aria-current={active.value === label ? "page" : undefined}
                    onClick={() => {
                      active.value = label;
                    }}
                  >
                    <Icon aria-hidden="true" />
                    {label}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <SidebarInset class="@container overflow-hidden rounded-xl border">
          <header class="flex h-12 items-center gap-3 border-b px-3 sm:px-5">
            <SidebarTrigger size="icon-sm" class="hidden md:inline-flex">
              <PanelLeft aria-hidden="true" />
            </SidebarTrigger>
            <Separator orientation="vertical" class="hidden h-4! md:block" />
            <h1 class="text-base font-medium">{active.value === "Lifecycle" ? "Documents" : active.value}</h1>
            <Button asChild size="sm" variant="ghost" class="ms-auto">
              <a href="https://github.com/shadcn-ui/ui" target="_blank" rel="noreferrer">
                GitHub
              </a>
            </Button>
          </header>
          <div class="grid min-w-0 grid-cols-1 gap-4 p-3 sm:p-4">
            <div class="grid gap-4 @min-[32rem]:grid-cols-2 @min-[65rem]:grid-cols-4">
              {metrics.map(({ label, value, change, summary, note }) => {
                const Trend = change.startsWith("−") ? TrendingDown : TrendingUp;
                return (
                  <Card key={label} class="gap-4 bg-linear-to-t from-muted/70 to-card py-5">
                    <CardHeader class="gap-1 px-4">
                      <div class="flex items-center justify-between gap-1">
                        <CardDescription>{label}</CardDescription>
                        <Badge variant="outline" class="shrink-0 rounded-full">
                          <Trend aria-hidden="true" />
                          {change}
                        </Badge>
                      </div>
                      <CardTitle class="text-3xl font-semibold tracking-tight tabular-nums">{value}</CardTitle>
                    </CardHeader>
                    <CardContent class="grid gap-1 px-4 text-sm">
                      <p class="flex items-center gap-2 font-medium">
                        {summary}
                        <Trend class="size-4 shrink-0" aria-hidden="true" />
                      </p>
                      <p class="text-muted-foreground">{note}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            <Visitors visitors={visitors} />
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Header</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead class="text-end">Target</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map(({ name, status, total }) => (
                  <TableRow key={name}>
                    <TableCell class="wrap-anywhere whitespace-normal">{name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        <Activity aria-hidden="true" />
                        {status}
                      </Badge>
                    </TableCell>
                    <TableCell class="text-end tabular-nums">{total}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </section>
  );
}
