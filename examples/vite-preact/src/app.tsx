import { useSignal } from "@preact/signals";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Chart } from "@/components/ui/chart";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster, toast } from "@/components/ui/sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { theme } from "@/components/theme";
import { ChevronDown, Info, Moon, Sun } from "@/lib/icons";

const revenue = [
  { month: "Jan", revenue: 120, users: 80 },
  { month: "Feb", revenue: 168, users: 96 },
  { month: "Mar", revenue: 142, users: 110 },
  { month: "Apr", revenue: 210, users: 130 },
  { month: "May", revenue: 188, users: 150 },
  { month: "Jun", revenue: 240, users: 172 },
];

const invoices = [
  ["INV-001", "Paid", "$120.00"],
  ["INV-002", "Pending", "$80.00"],
  ["INV-003", "Unpaid", "$32.50"],
] as const;

export function App() {
  const tab = useSignal("overview");
  const plan = useSignal("pro");
  const enabled = useSignal(true);
  const accepted = useSignal(false);
  const dialogOpen = useSignal(false);

  return (
    <div class="min-h-dvh bg-background text-foreground">
      <header class="border-b">
        <div class="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
          <span class="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground" aria-hidden="true">P</span>
          <span class="font-semibold">preact-shad example</span>
          <Badge variant="secondary" class="ml-auto">Installed by CLI</Badge>
          <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={() => { theme.value = document.documentElement.classList.contains("dark") ? "light" : "dark"; }}>
            <Moon class="dark:hidden" /><Sun class="hidden dark:block" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger class={buttonVariants({ variant: "ghost", size: "icon" })} aria-label="Account menu">
              <ChevronDown />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => toast("Profile opened")}>Profile</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => toast("Settings opened")}>Settings</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main class="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10">
        <div class="flex flex-col gap-2">
          <h1 class="text-3xl font-semibold tracking-tight">Vite + Preact dashboard</h1>
          <p class="text-muted-foreground">Every component below was copied into this app by <code class="rounded bg-muted px-1">preact-shad add</code>.</p>
        </div>

        <div class="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader>
              <CardDescription>Revenue</CardDescription>
              <CardTitle class="text-2xl">$24,120</CardTitle>
            </CardHeader>
            <CardContent><Progress value={68} /></CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Active users</CardDescription>
              <CardTitle class="text-2xl">1,248</CardTitle>
            </CardHeader>
            <CardContent><Progress value={42} /></CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Churn</CardDescription>
              <CardTitle class="text-2xl">1.8%</CardTitle>
            </CardHeader>
            <CardContent><Progress value={18} /></CardContent>
          </Card>
        </div>

        <Tabs value={tab}>
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" class="pt-4">
            <Card>
              <CardHeader>
                <CardTitle>Growth</CardTitle>
                <CardDescription>Revenue and users, as an SVG chart.</CardDescription>
              </CardHeader>
              <CardContent>
                <Chart data={revenue} xKey="month" series={[{ key: "revenue", label: "Revenue" }, { key: "users", label: "Users" }]} type="area" />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="invoices" class="pt-4">
            <Card>
              <CardContent class="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead class="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoices.map(([id, status, amount]) => (
                      <TableRow key={id}>
                        <TableCell class="font-medium">{id}</TableCell>
                        <TableCell><Badge variant={status === "Paid" ? "secondary" : "outline"}>{status}</Badge></TableCell>
                        <TableCell class="text-right">{amount}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="settings" class="pt-4">
            <Card>
              <CardHeader>
                <CardTitle>Settings</CardTitle>
                <CardDescription>Controls use signals for state.</CardDescription>
              </CardHeader>
              <CardContent class="grid gap-5">
                <div class="flex items-center justify-between gap-4">
                  <Label for="notifications">Email notifications</Label>
                  <Switch id="notifications" checked={enabled} />
                </div>
                <div class="flex items-center justify-between gap-4">
                  <Label for="terms">Accept terms</Label>
                  <Checkbox id="terms" checked={accepted} />
                </div>
                <div class="grid gap-2">
                  <Label for="plan">Plan</Label>
                  <Select value={plan}>
                    <SelectTrigger id="plan" class="w-56"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="free">Free</SelectItem>
                      <SelectItem value="pro">Pro</SelectItem>
                      <SelectItem value="team">Team</SelectItem>
                    </SelectContent>
                  </Select>
                  <p class="text-sm text-muted-foreground">Current plan: {plan.value}</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div class="flex flex-wrap items-center gap-3">
          <Dialog open={dialogOpen}>
            <DialogTrigger variant="outline">Open dialog</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite a teammate</DialogTitle>
                <DialogDescription>They will get an email invitation.</DialogDescription>
              </DialogHeader>
              <div class="grid gap-2">
                <Label for="invite-email">Email</Label>
                <Input id="invite-email" type="email" placeholder="teammate@example.com" />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => (dialogOpen.value = false)}>Cancel</Button>
                <Button onClick={() => { dialogOpen.value = false; toast("Invitation sent"); }}>Send invite</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Popover>
            <PopoverTrigger class={buttonVariants({ variant: "outline" })}>Popover</PopoverTrigger>
            <PopoverContent align="start">Native details give light dismiss.</PopoverContent>
          </Popover>

          <Tooltip>
            <TooltipTrigger class={buttonVariants({ variant: "outline" })}>Tooltip</TooltipTrigger>
            <TooltipContent>No JavaScript positioning.</TooltipContent>
          </Tooltip>

          <Button variant="secondary" onClick={() => toast({ title: "Saved", description: "Changes stored in a signal." })}>Show toast</Button>
        </div>

        <Alert>
          <Info />
          <AlertTitle>Source owned</AlertTitle>
          <AlertDescription>Edit any file in <code>src/components/ui</code> directly. There is no runtime component package.</AlertDescription>
        </Alert>

        <div class="flex items-center gap-3">
          <Avatar><AvatarFallback>PS</AvatarFallback></Avatar>
          <span class="text-sm text-muted-foreground">preact-shad</span>
        </div>
      </main>
      <Toaster />
    </div>
  );
}
