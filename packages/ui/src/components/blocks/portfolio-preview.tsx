import { batch, useComputed, useSignal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import { useEffect, useId, useRef } from "preact/hooks";
import { CalendarDays, ChevronRight, CircleAlert, Coffee, Ellipsis, LockKeyhole, Plus, RefreshCw, Settings, ShoppingCart, Wallet, X } from "lucide-preact";
import { cn } from "../../lib/utils";
import { Badge } from "../ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "../ui/breadcrumb";
import { Button, buttonVariants } from "../ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { Checkbox } from "../ui/checkbox";
import { Sparkline } from "../ui/sparkline";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import { Item, ItemContent, ItemDescription, ItemFooter, ItemGroup, ItemTitle } from "../ui/item";
import { NativeSelect, NativeSelectOption } from "../ui/native-select";
import { Progress } from "../ui/progress";
import { Separator } from "../ui/separator";
import { Slider } from "../ui/slider";
import { Switch } from "../ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Textarea } from "../ui/textarea";

function PortfolioCard({ children, className }: { children: ComponentChildren; className?: string }) {
  return <Card class={cn("gap-5 border-0 py-5 text-sm [&>[data-slot]]:px-5", className)}>{children}</Card>;
}
function Heading({ title, description, action }: { title: string; description?: string; action?: ComponentChildren }) {
  return (
    <CardHeader class="min-h-6">
      <CardTitle class="text-base font-medium leading-6">{title}</CardTitle>
      {description && <CardDescription>{description}</CardDescription>}
      {action && <CardAction>{action}</CardAction>}
    </CardHeader>
  );
}

function DemoAction({ children, variant = "default", className, icon }: { children: string; variant?: "default" | "outline"; className?: string; icon?: ComponentChildren }) {
  return (
    <Dialog>
      <DialogTrigger variant={variant} size="sm" class={cn("h-8", className)}>
        {icon}
        {children}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{children}</DialogTitle>
          <DialogDescription>This preview uses sample data.</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

type ContributionProps = { barColor?: string; contributions?: readonly (number | null)[] };

export function ContributionHistory({ barColor, contributions }: ContributionProps = {}) {
  return (
    <PortfolioCard className="max-md:gap-4!">
      <Heading title="Contribution History" description="Last 6 months of activity" />
      <CardContent>
        {contributions?.length ? (
          <Sparkline
            variant="bar"
            values={contributions}
            class="h-24 w-full text-chart-1"
            style={{ color: barColor }}
            aria-label={"Monthly contributions in dollars, oldest first. " + contributions.map((amount) => amount ?? "No report").join(", ")}
          />
        ) : (
          <p class="text-sm text-muted-foreground">No contribution reports</p>
        )}
      </CardContent>
      <CardContent>
        <div class="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-3">
          {[
            ["Upcoming", "May 25, 2024", "$1,000 scheduled"],
            ["Auto-save plan", "Accelerated", "Recurring weekly"],
          ].map(([label, title, note]) => (
            <Item key={label} variant="muted" class="min-h-24 min-w-0 rounded-2xl p-3">
              <ItemContent class="gap-1">
                <ItemDescription class="text-xs tracking-wide uppercase">{label}</ItemDescription>
                <strong class="text-base font-semibold">{title}</strong>
                <span class="text-sm text-muted-foreground">{note}</span>
              </ItemContent>
            </Item>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <DemoAction className="w-full rounded-full">View Full Report</DemoAction>
      </CardFooter>
    </PortfolioCard>
  );
}

export function DistributeTrack() {
  return (
    <PortfolioCard className="min-h-[266px]">
      <CardContent class="flex flex-1 items-center">
        <Empty class="w-full gap-4 p-3">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Plus />
            </EmptyMedia>
            <EmptyTitle as="h2">Distribute Track</EmptyTitle>
            <EmptyDescription>Upload your first master to start reaching listeners on Spotify, Apple Music, and more.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <DemoAction>Create Release</DemoAction>
          </EmptyContent>
        </Empty>
      </CardContent>
    </PortfolioCard>
  );
}

export function PayoutThreshold() {
  const id = useId();
  const amount = useSignal(2500);
  const notes = useSignal("");
  const payout = useComputed(() => amount.value.toFixed(2));
  const saved = useSignal(false);
  const saveLabel = useComputed(() => (saved.value ? "Threshold Saved" : "Save Threshold"));
  return (
    <PortfolioCard className="min-h-[476px]">
      <Heading
        title="Payout Threshold"
        description="Set the minimum balance required before a payout is triggered."
        action={
          <Button
            size="icon-sm"
            variant="secondary"
            class="rounded-full"
            aria-label="Reset threshold"
            onClick={() =>
              batch(() => {
                amount.value = 2500;
                notes.value = "";
                saved.value = false;
              })
            }
          >
            <X />
          </Button>
        }
      />
      <CardContent class="flex-1">
        <FieldGroup class="gap-5">
          <Field>
            <FieldLabel for={`${id}-currency`}>Preferred Currency</FieldLabel>
            <NativeSelect id={`${id}-currency`} defaultValue="usd" class="rounded-full border-transparent! bg-secondary! shadow-none">
              <NativeSelectOption value="usd">USD — United States Dollar</NativeSelectOption>
              <NativeSelectOption value="eur">EUR — Euro</NativeSelectOption>
              <NativeSelectOption value="gbp">GBP — British Pound</NativeSelectOption>
              <NativeSelectOption value="jpy">JPY — Japanese Yen</NativeSelectOption>
            </NativeSelect>
          </Field>
          <Field>
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <FieldLabel for={`${id}-payout`}>Minimum Payout Amount</FieldLabel>
              <output class="text-2xl font-semibold tabular-nums">${payout}</output>
            </div>
            <Slider
              id={`${id}-payout`}
              min={50}
              max={10000}
              step={50}
              value={amount}
              onValueChange={() => {
                saved.value = false;
              }}
            />
            <div class="flex justify-between text-xs text-muted-foreground">
              <span>$50 (MIN)</span>
              <span>$10,000 (MAX)</span>
            </div>
          </Field>
          <Field>
            <FieldLabel for={`${id}-notes`}>Notes</FieldLabel>
            <Textarea
              id={`${id}-notes`}
              value={notes}
              onInput={(event) => {
                notes.value = event.currentTarget.value;
                saved.value = false;
              }}
              class="min-h-24 resize-none rounded-2xl border-transparent! bg-secondary! shadow-none"
              placeholder="Add any notes for this payout configuration..."
            />
          </Field>
        </FieldGroup>
      </CardContent>
      <CardFooter>
        <Button
          class="h-8 w-full rounded-full"
          onClick={() => {
            saved.value = true;
          }}
        >
          {saveLabel}
        </Button>
      </CardFooter>
    </PortfolioCard>
  );
}

export function ClaimableBalance() {
  return (
    <PortfolioCard className="min-h-[367px]">
      <CardHeader class="min-h-[100px]">
        <CardDescription>Claimable Balance</CardDescription>
        <CardTitle class="text-4xl! leading-none tabular-nums">$1,211.29</CardTitle>
        <Badge variant="outline" class="w-fit">
          <span class="size-2 rounded-full bg-yellow-500" /> Pending Setup
        </Badge>
      </CardHeader>
      <CardContent>
        <Item variant="muted" class="min-h-[127px]">
          <ItemContent class="gap-3">
            <div class="flex justify-between gap-2">
              <span class="text-muted-foreground">Net Royalties</span>
              <span class="tabular-nums">$1,248.75</span>
            </div>
            <div class="flex justify-between gap-2">
              <span class="text-muted-foreground">Processing Fee</span>
              <span class="tabular-nums">-$37.46</span>
            </div>
            <Separator />
            <div class="flex justify-between gap-2">
              <span class="text-muted-foreground">Total Ready to Claim</span>
              <strong class="tabular-nums">$1,211.29 USD</strong>
            </div>
          </ItemContent>
        </Item>
      </CardContent>
      <CardFooter>
        <CardDescription>Once your bank is connected, balances over $10.00 are eligible for monthly distribution on the 15th of each month.</CardDescription>
      </CardFooter>
    </PortfolioCard>
  );
}

export function SavingsTargets() {
  return (
    <PortfolioCard className="min-h-[458px]">
      <Heading title="Savings Targets" description="Active milestones for 2024 across your portfolio. Monitor how close you are to each savings goal." />
      <CardContent class="flex flex-1">
        <ItemGroup class="gap-3">
          {(
            [
              ["Retirement", "$420,000", 65, "$273,000"],
              ["Real Estate", "$85,000", 32, "$27,200"],
            ] as const
          ).map(([title, amount, progress, funded]) => (
            <Item key={title} variant="muted" role="listitem" class="min-h-[140px] flex-col flex-nowrap items-stretch rounded-2xl p-4">
              <ItemContent class="gap-3">
                <ItemDescription class="text-xs tracking-wide uppercase">{title}</ItemDescription>
                <strong class="text-3xl tabular-nums">{amount}</strong>
                <Progress aria-label={`${title} savings progress`} value={progress} />
              </ItemContent>
              <ItemFooter class="w-full basis-auto text-sm">
                <span class="text-muted-foreground">{progress}% achieved</span>
                <strong class="tabular-nums">{funded}</strong>
              </ItemFooter>
            </Item>
          ))}
        </ItemGroup>
      </CardContent>
      <CardFooter>
        <CardDescription>You have not met your targets for this year.</CardDescription>
      </CardFooter>
    </PortfolioCard>
  );
}

export function BuyInvestment() {
  const id = useId();
  const order = useSignal("market");
  const hint = useComputed(() => (order.value === "market" ? "Market orders execute at the current price." : "Set a target price before you review the order."));
  return (
    <PortfolioCard className="min-h-[458px]">
      <Heading title="Buy Investment" />
      <CardContent class="flex-1">
        <FieldGroup>
          <Field>
            <FieldLabel for={`${id}-amount`}>Amount to Invest</FieldLabel>
            <InputGroup>
              <InputGroupAddon>$</InputGroupAddon>
              <InputGroupInput id={`${id}-amount`} inputMode="decimal" defaultValue="1,000.00" />
            </InputGroup>
          </Field>
          <Field>
            <FieldLabel for={`${id}-order`}>Order Type</FieldLabel>
            <NativeSelect
              id={`${id}-order`}
              value={order}
              onChange={(event) => {
                order.value = event.currentTarget.value;
              }}
            >
              <NativeSelectOption value="market">Market Order</NativeSelectOption>
              <NativeSelectOption value="limit">Limit Order</NativeSelectOption>
              <NativeSelectOption value="stop">Stop Order</NativeSelectOption>
            </NativeSelect>
            <FieldDescription>{hint}</FieldDescription>
          </Field>
          <dl class="grid grid-cols-[1fr_auto] gap-2 text-sm">
            <dt class="text-muted-foreground">Estimated Shares</dt>
            <dd>1.95</dd>
            <dt class="text-muted-foreground">Buying Power</dt>
            <dd>$12,450.00</dd>
          </dl>
        </FieldGroup>
      </CardContent>
      <CardFooter class="flex-col gap-3">
        <DemoAction className="w-full">Review Order</DemoAction>
        <CardDescription class="text-center">Trades are typically executed within minutes during market hours.</CardDescription>
      </CardFooter>
    </PortfolioCard>
  );
}

const transactions = [
  ["Blue Bottle Coffee", "Food & Drink", "Today, 10:24 AM", "-$6.50"],
  ["Whole Foods Market", "Groceries", "Yesterday", "-$142.30"],
  ["Stripe Payout", "Income", "Oct 12", "+$4,200.00"],
  ["Uber Technologies", "Transport", "Oct 11", "-$24.10"],
  ["Netflix Subscription", "Entertainment", "Oct 10", "-$19.99"],
] as const;

export function RecentTransactions() {
  const opened = useSignal("");
  return (
    <PortfolioCard className="min-h-[394px]">
      <Heading title="Recent Transactions" description="Your latest account activity." action={<DemoAction variant="outline">View All</DemoAction>} />
      <CardContent>
        <Table aria-label="Recent transactions">
          <TableHeader class="sr-only">
            <TableRow>
              {["Type", "Merchant", "Date", "Amount", "Actions"].map((heading) => (
                <TableHead scope="col" key={heading}>
                  {heading}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map(([title, category, date, balance], i) => {
              const Icon = i === 0 ? Coffee : i === 1 ? ShoppingCart : Wallet;
              return (
                <TableRow key={title}>
                  <TableCell class="w-12">
                    <span class="grid size-10 place-items-center rounded-lg bg-muted">
                      <Icon class="size-4" />
                    </span>
                  </TableCell>
                  <TableCell>
                    <strong class="block font-medium">{title}</strong>
                    <span class="text-sm text-muted-foreground">{category}</span>
                  </TableCell>
                  <TableCell class="text-muted-foreground">{date}</TableCell>
                  <TableCell class="text-end font-semibold tabular-nums">{balance}</TableCell>
                  <TableCell class="w-8">
                    <DropdownMenu>
                      <DropdownMenuTrigger aria-label={`Actions for ${title}`} className={buttonVariants({ variant: "ghost", size: "icon-sm" })}>
                        <Ellipsis />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            opened.value = title;
                          }}
                        >
                          View details
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            opened.value = title;
                          }}
                        >
                          Add note
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        <p role="status" class="text-sm text-muted-foreground empty:hidden">
          {opened.value && `Selected ${opened.value}`}
        </p>
      </CardContent>
    </PortfolioCard>
  );
}

export function NewMilestone() {
  const id = useId();
  const form = `${id}-goal`;
  const created = useSignal(false);
  return (
    <PortfolioCard className="min-h-[373px]">
      <Heading title="Set a new milestone" description="Define your financial target and we'll help you pace your savings." />
      <CardContent class="flex-1">
        <form
          id={form}
          onReset={() => {
            created.value = false;
          }}
          onSubmit={(event) => {
            event.preventDefault();
            created.value = true;
          }}
        >
          <FieldGroup class="gap-6 [&_[data-slot=field]]:gap-3 [&_[data-slot=field-label]]:leading-[19px]">
            <Field>
              <FieldLabel for={`${id}-name`}>Goal Name</FieldLabel>
              <Input id={`${id}-name`} placeholder="e.g. New Car, Home Downpayment" required />
            </Field>
            <div class="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel for={`${id}-amount`}>Target Amount</FieldLabel>
                <Input id={`${id}-amount`} defaultValue="$15,000" />
              </Field>
              <Field>
                <FieldLabel for={`${id}-date`}>Target Date</FieldLabel>
                <Input id={`${id}-date`} defaultValue="Dec 2025" />
              </Field>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter class="flex-col gap-2">
        <Button type="submit" form={form} class="h-8 w-full">
          {created.value ? "Goal Created" : "Create Goal"}
        </Button>
        <Button type="reset" form={form} class="h-8 w-full" variant="outline">
          Cancel
        </Button>
      </CardFooter>
    </PortfolioCard>
  );
}

function Preferences() {
  const chooser = useId();
  return (
    <PortfolioCard>
      <Heading title="Preferences" description="Manage your account settings and notifications." />
      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel for={chooser}>Default Currency</FieldLabel>
            <NativeSelect id={chooser}>
              <NativeSelectOption value="usd">USD — United States Dollar</NativeSelectOption>
              <NativeSelectOption value="eur">EUR — Euro</NativeSelectOption>
            </NativeSelect>
          </Field>
          <Field orientation="horizontal">
            <label class="flex flex-1 items-center justify-between gap-2">
              Public Statistics <Switch />
            </label>
          </Field>
          <Field orientation="horizontal">
            <label class="flex flex-1 items-center justify-between gap-2">
              Email Notifications <Switch defaultChecked />
            </label>
          </Field>
        </FieldGroup>
      </CardContent>
      <CardFooter>
        <DemoAction className="w-full">Save Preferences</DemoAction>
      </CardFooter>
    </PortfolioCard>
  );
}
export function AccountAccess() {
  const id = useId();
  return (
    <PortfolioCard>
      <Heading title="Account Access" description="Update your credentials or re-authenticate." />
      <CardContent>
        <FieldGroup class="gap-6 [&_[data-slot=field]]:gap-3">
          <Field>
            <FieldLabel for={`${id}-email`}>Email Address</FieldLabel>
            <Input id={`${id}-email`} type="email" placeholder="artist@studio.inc" />
          </Field>
          <Field>
            <div class="flex items-center justify-between gap-2">
              <FieldLabel for={`${id}-password`}>Current Password</FieldLabel>
              <Dialog>
                <DialogTrigger variant="link" size="xs" class="p-0 text-xs tracking-wide text-muted-foreground uppercase">
                  Forgot?
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Reset password</DialogTitle>
                    <DialogDescription>This preview does not use a real account.</DialogDescription>
                  </DialogHeader>
                </DialogContent>
              </Dialog>
            </div>
            <Input id={`${id}-password`} type="password" placeholder="••••••••••••••••••••••••" />
          </Field>
        </FieldGroup>
      </CardContent>
      <CardFooter class="flex-col gap-4">
        <DemoAction className="w-full rounded-full" icon={<LockKeyhole aria-hidden="true" />}>
          Update Security
        </DemoAction>
        <Dialog>
          <DialogTrigger variant="ghost" class="h-auto w-full justify-start gap-3 rounded-2xl bg-muted/50 p-4 text-start shadow-none">
            <CircleAlert aria-hidden="true" class="self-start text-destructive" />
            <span class="grid min-w-0 flex-1 gap-1">
              <span>Danger Zone</span>
              <span class="truncate font-normal text-muted-foreground">Archive account and remove catalog</span>
            </span>
            <ChevronRight class="text-muted-foreground" aria-hidden="true" />
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Danger Zone</DialogTitle>
              <DialogDescription>This preview does not change an account.</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </PortfolioCard>
  );
}

const column = "flex min-w-0 flex-col gap-(--board-gap) p-1";

const dividendHoldings = [
  ["Vanguard", "450 Shares", [380, 420, 390, 652]],
  ["S&P 500 VOO", "112 Shares", [180, 210, 320, 218]],
  ["Apple AAPL", "85 Shares", [60, 70, 120, 90]],
  ["Realty Income", "320 Shares", [240, 260, 280, 360]],
] as const;

export function DividendIncome() {
  const dismissed = useSignal(false);
  if (dismissed.value) return null;
  return (
    <PortfolioCard>
      <Heading
        title="Q2 Dividend Income"
        description="Quarterly dividend payouts across your portfolio holdings."
        action={
          <Button
            size="icon-xs"
            variant="secondary"
            class="rounded-full"
            aria-label="Dismiss dividend income"
            onClick={() => {
              dismissed.value = true;
            }}
          >
            <X />
          </Button>
        }
      />
      <CardContent>
        <ItemGroup>
          {dividendHoldings.map(([name, shares, payouts]) => (
            <Item key={name} role="listitem" variant="muted" class="rounded-2xl p-4">
              <ItemContent>
                <ItemTitle>{name}</ItemTitle>
                <ItemDescription>{shares}</ItemDescription>
              </ItemContent>
              <Sparkline
                variant="bar"
                values={payouts}
                class="h-8 w-24 shrink-0 text-chart-2"
                aria-label={payouts.map((payout, index) => `Q${index + 1}: $${payout}`).join(", ")}
              />
            </Item>
          ))}
        </ItemGroup>
      </CardContent>
    </PortfolioCard>
  );
}

const paymentOptions = [
  ["Change transfer limit", "Adjust how much you can send from your balance.", Settings],
  ["Scheduled transfers", "Set up a transfer to send at a later date.", CalendarDays],
  ["Recurring card payments", "Manage your repeated card transactions.", RefreshCw],
] as const;

export function PaymentsPreview() {
  return (
    <PortfolioCard>
      <CardHeader>
        <Breadcrumb aria-label="Payments location">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <DropdownMenu>
                <DropdownMenuTrigger aria-label="Account options" class={buttonVariants({ variant: "ghost", size: "icon-xs" })}>
                  <Ellipsis aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent aria-label="Account options">
                  <DropdownMenuGroup>
                    <DropdownMenuItem>Profile</DropdownMenuItem>
                    <DropdownMenuItem>Statements</DropdownMenuItem>
                    <DropdownMenuItem>Documents</DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Payments</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </CardHeader>
      <CardContent>
        <ItemGroup>
          {paymentOptions.map(([title, description, Icon]) => (
            <div role="listitem" key={title}>
              <Dialog>
                <DialogTrigger variant="ghost" class="h-auto w-full justify-start gap-3 rounded-2xl bg-muted/50 p-4 text-start whitespace-normal shadow-none">
                  <Icon class="self-start" aria-hidden="true" />
                  <span class="grid min-w-0 flex-1 gap-1">
                    <span>{title}</span>
                    <span class="font-normal text-muted-foreground">{description}</span>
                  </span>
                  <ChevronRight class="text-muted-foreground" aria-hidden="true" />
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description} This preview uses sample data.</DialogDescription>
                  </DialogHeader>
                </DialogContent>
              </Dialog>
            </div>
          ))}
        </ItemGroup>
      </CardContent>
    </PortfolioCard>
  );
}

const alerts = [
  { id: "transactions", title: "Transaction alerts", description: "Deposits, withdrawals, and transfers.", enabled: true },
  { id: "security", title: "Security alerts", description: "Login attempts and account changes.", enabled: true },
  { id: "goals", title: "Goal milestones", description: "Updates at 25%, 50%, 75%, and 100%.", enabled: false },
  { id: "market", title: "Market updates", description: "Daily portfolio summary and price alerts.", enabled: false },
] as const;

export function VisitorAnalytics({ visitors = [] }: { visitors?: readonly number[] } = {}) {
  const total = visitors.reduce((sum, value) => sum + value, 0);
  const last = visitors.at(-1),
    previous = visitors.at(-2);
  const growth = previous && last !== undefined ? Math.round((last / previous - 1) * 100) : null;
  return (
    <PortfolioCard className="overflow-hidden pb-0!">
      <Heading
        title="Analytics"
        action={
          <DemoAction variant="outline" className="h-7 rounded-full">
            View Analytics
          </DemoAction>
        }
      />
      <CardContent class="flex items-center gap-2 text-muted-foreground">
        {total.toLocaleString("en", { notation: "compact", maximumFractionDigits: 1 })} Visitors{" "}
        {growth !== null && (
          <Badge>
            {growth > 0 ? "+" : ""}
            {growth}%
          </Badge>
        )}
      </CardContent>
      <CardContent class="pb-5">
        {visitors.length ? (
          <Sparkline variant="area" class="h-28 w-full text-chart-1" values={visitors} aria-label={"Visitors by month, oldest first. " + visitors.join(", ")} />
        ) : (
          <p class="text-sm text-muted-foreground">No visitor reports</p>
        )}
      </CardContent>
    </PortfolioCard>
  );
}

export function NotificationSettings() {
  const id = useId();
  const saved = useSignal(false);
  const saveLabel = useComputed(() => (saved.value ? "Preferences saved" : "Save Preferences"));
  return (
    <PortfolioCard>
      <Heading title="Notifications" description="Choose which email and push alerts you want to receive." />
      <CardContent>
        <FieldGroup class="gap-4">
          {alerts.map(({ id: key, title, description, enabled }) => (
            <Field key={key} orientation="horizontal" class="items-start">
              <Checkbox
                id={`${id}-${key}`}
                defaultChecked={enabled}
                onCheckedChange={() => {
                  saved.value = false;
                }}
              />
              <FieldContent>
                <FieldLabel htmlFor={`${id}-${key}`}>{title}</FieldLabel>
                <FieldDescription>{description}</FieldDescription>
              </FieldContent>
            </Field>
          ))}
        </FieldGroup>
      </CardContent>
      <CardFooter>
        <Button
          class="w-full"
          onClick={() => {
            saved.value = true;
          }}
        >
          {saveLabel}
        </Button>
      </CardFooter>
    </PortfolioCard>
  );
}

// The editor is wider than its scroll container. Mount each distant column once and keep edits when it scrolls out of view.
function PreviewColumn({ defer, wide, children }: { defer: boolean; wide?: boolean; children: ComponentChildren }) {
  const host = useRef<HTMLDivElement>(null);
  const ready = useSignal(!defer);
  useEffect(() => {
    if (!defer || ready.peek() || !host.current) return;
    if (typeof IntersectionObserver === "undefined") {
      ready.value = true;
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          ready.value = true;
          observer.disconnect();
        }
      },
      { rootMargin: "160px" },
    );
    observer.observe(host.current);
    return () => observer.disconnect();
  }, [defer, ready]);
  const show = !defer || ready.value;
  return (
    <div ref={host} class={cn(column, wide && "col-span-2", !show && "self-stretch")}>
      {show && children}
    </div>
  );
}

export type PortfolioPreviewProps = ContributionProps & {
  /** Load columns beyond the first two when they approach the viewport. */
  defer?: boolean;
  pairing?: ComponentChildren;
  sidebar?: ComponentChildren;
  powerUsage?: ComponentChildren;
  /** Monthly visitor counts in chronological order. */
  visitors?: readonly number[];
  compact?: boolean;
};

export function PortfolioPreview({ barColor, contributions, pairing, sidebar, powerUsage, visitors = [], compact = false, defer = false }: PortfolioPreviewProps = {}) {
  return (
    <div
      class={cn(
        "grid w-[2400px] grid-cols-7 items-start gap-(--board-gap) p-(--board-gap) [--board-gap:1rem]",
        compact ? "@min-[768px]:w-[2600px] @min-[768px]:[--board-gap:1.5rem]" : "@min-[768px]:w-[3000px] @min-[768px]:[--board-gap:2.5rem]",
      )}
    >
      <div class={column}>
        <ContributionHistory {...(contributions && { contributions })} {...(barColor === undefined ? {} : { barColor })} />
        <DistributeTrack />
        {pairing}
        <DividendIncome />
        <BuyInvestment />
      </div>
      <div class={column}>
        <PayoutThreshold />
        <ClaimableBalance />
        <Preferences />
      </div>
      <PreviewColumn defer={defer} wide>
        <SavingsTargets />
        <RecentTransactions />
        <div class="grid grid-cols-2 items-start gap-(--board-gap)">
          {sidebar}
          <PaymentsPreview />
        </div>
      </PreviewColumn>
      <PreviewColumn defer={defer}>
        <AccountAccess />
      </PreviewColumn>
      <PreviewColumn defer={defer}>{powerUsage ?? <VisitorAnalytics visitors={visitors} />}</PreviewColumn>
      <PreviewColumn defer={defer}>
        {powerUsage !== undefined && <VisitorAnalytics visitors={visitors} />}
        <NewMilestone />
        <NotificationSettings />
      </PreviewColumn>
    </div>
  );
}
