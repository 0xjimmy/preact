import { useSignal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  ChartSurface,
  ComparisonChart,
  CompositionChart,
  Sparkline,
  VisitorAnalytics,
  Checkbox,
  CodeBlockCopyButton,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Field,
  FieldGroup,
  FieldLabel,
  Input,
  Kbd,
  NativeSelect,
  Plus,
  Skeleton,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
  ToggleGroup,
  ToggleGroupItem,
} from "@0xjimmy/preact-ui-components";

import { monthlyVisitors } from "./home-data";

export const createCardClass = "gap-5 border-border/85 py-5 shadow-none [&>[data-slot]]:px-5";

function SpecimenCard({ title, description, children, action }: { title: string; description?: string; children?: ComponentChildren; action?: ComponentChildren }) {
  return (
    <Card className={createCardClass}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      {children && <CardContent>{children}</CardContent>}
      {action && <CardFooter>{action}</CardFooter>}
    </Card>
  );
}

export function InvoiceCard() {
  const invoice = [
    ["Design System License", "1", "$499.00", "$499.00"],
    ["Priority Support", "1", "$99.00", "$99.00"],
    ["Subtotal", "", "", "$598.00"],
    ["Tax", "", "", "$47.84"],
    ["Total", "", "", "$645.84"],
  ];
  return (
    <SpecimenCard
      title="Invoice #INV-2847"
      description="Due March 30, 2026"
      action={
        <div class="flex w-full justify-between">
          <Button variant="outline">Download PDF</Button>
          <Button>Pay Now</Button>
        </div>
      }
    >
      <Badge variant="secondary">Pending</Badge>
      <Table>
        <TableHeader>
          <TableRow>
            {["Item", "Qty", "Rate", "Amount"].map((heading) => (
              <TableHead key={heading}>{heading}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoice.map(([title, quantity, rate, amount]) => (
            <TableRow key={title}>
              <TableCell>{title}</TableCell>
              <TableCell>{quantity}</TableCell>
              <TableCell>{rate}</TableCell>
              <TableCell>{amount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </SpecimenCard>
  );
}

export function ShippingCard() {
  return (
    <SpecimenCard title="Shipping Address" description="Where should we deliver?">
      <form class="grid gap-5" onSubmit={(event) => event.preventDefault()}>
        <FieldGroup class="gap-3">
          {["Street address", "Apt / Suite", "City", "ZIP Code"].map((name) => (
            <Field key={name}>
              <FieldLabel>
                {name}
                <Input />
              </FieldLabel>
            </Field>
          ))}
          <Field>
            <FieldLabel>
              State
              <NativeSelect>
                <option>California</option>
                <option>New York</option>
              </NativeSelect>
            </FieldLabel>
          </Field>
          <Field>
            <FieldLabel>
              Country
              <NativeSelect>
                <option>United States</option>
                <option>New Zealand</option>
              </NativeSelect>
            </FieldLabel>
          </Field>
          <FieldLabel class="flex items-center gap-2">
            <Checkbox defaultChecked />
            Save as default address
          </FieldLabel>
        </FieldGroup>
        <div class="flex justify-end gap-2">
          <Button type="reset" variant="outline">
            Cancel
          </Button>
          <Button type="submit">Save Address</Button>
        </div>
      </form>
    </SpecimenCard>
  );
}

export function InviteCard() {
  const addresses = useSignal(["alex@example.com", "sam@example.com"]);
  const link = "https://app.co/invite/x8f2k";
  return (
    <SpecimenCard title="Invite Team" description="Add members to your workspace">
      <form class="grid gap-4" onSubmit={(event) => event.preventDefault()}>
        <FieldGroup class="gap-2.5">
          {addresses.value.map((email, index) => (
            <Field key={index} orientation="horizontal" class="gap-2">
              <Input aria-label={`Invite email ${index + 1}`} class="rounded-full" type="email" defaultValue={email} />
              <NativeSelect aria-label={`Access role ${index + 1}`} class="rounded-full" defaultValue={index === 0 ? "Editor" : "Viewer"}>
                <option>Editor</option>
                <option>Viewer</option>
              </NativeSelect>
            </Field>
          ))}
          <Button
            type="button"
            variant="outline"
            class="rounded-full"
            onClick={() => {
              addresses.value = [...addresses.peek(), ""];
            }}
          >
            <Plus aria-hidden="true" /> Add another
          </Button>
        </FieldGroup>
        <Field>
          <FieldLabel for="create-invite-link">Or share invite link</FieldLabel>
          <div class="flex gap-1">
            <Input id="create-invite-link" readOnly value={link} class="rounded-full" />
            <CodeBlockCopyButton size="icon" title="Copy link" value={link} />
          </div>
        </Field>
        <Button type="submit" class="rounded-full">
          Send Invites
        </Button>
      </form>
    </SpecimenCard>
  );
}

export function LoadingCard() {
  return (
    <Card className={createCardClass}>
      <CardContent role="group" aria-label="Skeleton example" class="grid gap-4">
        <div class="flex gap-3">
          <Skeleton class="size-10 rounded-full" />
          <div class="grid flex-1 gap-2">
            <Skeleton class="h-4 w-3/4 rounded-full" />
            <Skeleton class="h-3 w-1/2 rounded-full" />
          </div>
        </div>
        <div class="grid gap-2">
          <Skeleton class="h-3 rounded-full" />
          <Skeleton class="h-3 rounded-full" />
          <Skeleton class="h-3 w-4/5 rounded-full" />
        </div>
        <div class="flex gap-2">
          <Skeleton class="h-8 w-20 rounded-full" />
          <Skeleton class="h-8 w-20 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
}
const browsers = [
  ["Chrome", 30],
  ["Edge", 18],
  ["Firefox", 31],
  ["Safari", 21],
] as const;
export function BrowserShareCard() {
  return (
    <SpecimenCard title="Browser Share" description="January - June 2026">
      <ChartSurface>
        <CompositionChart label="Browser share" type="donut" data={browsers.map(([label, value]) => ({ id: label, label, value }))} />
      </ChartSurface>
    </SpecimenCard>
  );
}

export function NoTeamCard() {
  return (
    <Card className={createCardClass}>
      <CardContent>
        <Empty className="min-h-56 rounded-2xl border border-dashed">
          <EmptyHeader>
            <div class="flex -space-x-2">
              {["JD", "SK", "AM"].map((label) => (
                <Avatar key={label}>
                  <AvatarFallback>{label}</AvatarFallback>
                </Avatar>
              ))}
            </div>
            <EmptyTitle>No Team Members</EmptyTitle>
            <EmptyDescription>Invite your team to collaborate on this project.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button size="sm" class="rounded-full">
              Invite Members
            </Button>
          </EmptyContent>
        </Empty>
      </CardContent>
    </Card>
  );
}
export function ReportBugCard() {
  return (
    <SpecimenCard title="Report Bug" description="Help us fix issues faster.">
      <form class="grid gap-4" onSubmit={(event) => event.preventDefault()}>
        <FieldGroup class="gap-3">
          <Field>
            <FieldLabel>
              Title
              <Input placeholder="Brief description of the issue" required />
            </FieldLabel>
          </Field>
          <Field>
            <FieldLabel>
              Severity
              <NativeSelect>
                <option>Medium</option>
                <option>Low</option>
                <option>High</option>
              </NativeSelect>
            </FieldLabel>
          </Field>
          <Field>
            <FieldLabel>
              Component
              <NativeSelect>
                <option>Dashboard</option>
                <option>Settings</option>
              </NativeSelect>
            </FieldLabel>
          </Field>
          <Field>
            <FieldLabel>
              Steps to reproduce
              <Textarea />
            </FieldLabel>
          </Field>
          <Field>
            <FieldLabel>
              Attach File
              <Input type="file" />
            </FieldLabel>
          </Field>
        </FieldGroup>
        <Button type="submit">Submit Report</Button>
      </form>
    </SpecimenCard>
  );
}
export function FeedbackCard() {
  return (
    <Card className={createCardClass}>
      <CardContent>
        <form class="grid gap-5" onSubmit={(event) => event.preventDefault()}>
          <FieldGroup class="gap-4">
            <Field>
              <FieldLabel>
                Topic
                <NativeSelect class="rounded-full">
                  <option>Select a topic</option>
                  <option>AI</option>
                  <option>Accounts and Access Controls</option>
                  <option>Billing</option>
                  <option>CDN (Firewall, Caching)</option>
                  <option>CI/CD (Builds, Deployments)</option>
                </NativeSelect>
              </FieldLabel>
            </Field>
            <Field>
              <FieldLabel>
                Feedback
                <Textarea class="rounded-2xl" placeholder="Your feedback helps us improve." required />
              </FieldLabel>
            </Field>
          </FieldGroup>
          <Button type="submit" class="w-fit rounded-full">
            Submit
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
export function AppointmentCard() {
  return (
    <SpecimenCard title="Book Appointment" description="Dr. Sarah Chen · Cardiology" action={<Button class="w-full rounded-full">Book Appointment</Button>}>
      <div class="grid gap-3 text-sm">
        <p>Available on March 18, 2026</p>
        <ToggleGroup class="grid w-full grid-cols-2" spacing={2} type="single" defaultValue="9:00 AM" aria-label="Appointment time">
          {["9:00 AM", "10:30 AM", "11:00 AM", "1:30 PM"].map((time) => (
            <ToggleGroupItem value={time} key={time} class="rounded-full">
              {time}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <p class="grid gap-1 rounded-2xl border p-4">
          New patient?<span class="text-muted-foreground">Please arrive 15 minutes early.</span>
        </p>
      </div>
    </SpecimenCard>
  );
}
function SleepCard() {
  return (
    <SpecimenCard title="Sleep Report" description="Last night · 7h 24m">
      <ChartSurface>
        <CompositionChart
          type="split"
          label="Sleep stages in minutes"
          data={[
            { id: "deep", label: "Deep", value: 130 },
            { id: "light", label: "Light", value: 228 },
            { id: "rem", label: "REM", value: 86 },
          ]}
        />
      </ChartSurface>

      <Badge class="mt-6" variant="outline">
        Good
      </Badge>
    </SpecimenCard>
  );
}

const activity = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, i) => ({
  id: label,
  label,
  values: { exercise: [310, 235, 420, 165, 380, 452, 269][i]!, walking: [120, 153, 135, 89, 165, 211, 150][i]! },
}));
const waveform = Array.from({ length: 120 }, (_, i) => Math.sin(i * 1.72) * (0.2 + 0.7 * Math.sin(i * 0.09) ** 2));
const visitors = monthlyVisitors.map((count, time) => ({ id: String(time), label: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"][time]!, values: { count } }));

export function AdditionalSamples() {
  return (
    <>
      <div class={createColumnClass}>
        <LoadingCard />
        <BrowserShareCard />
        <NoTeamCard />
        <ReportBugCard />
        <SpecimenCard title="Contributors 312" description="+ 810 contributors">
          <div class="flex gap-1">
            {["JD", "SK", "AM", "SH", "LH", "PM"].map((label) => (
              <Avatar key={label}>
                <AvatarFallback>{label}</AvatarFallback>
              </Avatar>
            ))}
          </div>
        </SpecimenCard>
      </div>
      <div class={createColumnClass}>
        <FeedbackCard />
        <AppointmentCard />
        <SleepCard />
        <SpecimenCard title="Profile" description="Manage your profile information.">
          <FieldGroup>
            <Field>
              <FieldLabel>
                Name
                <Input placeholder="Your name" />
              </FieldLabel>
            </Field>
            <Field>
              <FieldLabel>
                Bio
                <Textarea />
              </FieldLabel>
            </Field>
          </FieldGroup>
        </SpecimenCard>
      </div>
      <div class={createColumnClass}>
        <SpecimenCard title="Weekly Fitness Summary" description="Active calories by day" action={<Button variant="outline">View details</Button>}>
          <ChartSurface>
            <ComparisonChart
              label="Active calories"
              data={activity}
              spec={{
                mark: "stacked",
                series: [
                  { id: "exercise", label: "Exercise" },
                  { id: "walking", label: "Walking" },
                ],
              }}
            />
          </ChartSurface>
        </SpecimenCard>
        <SpecimenCard title="File Upload" description="Drag and drop or browse">
          <Field>
            <FieldLabel>
              Upload files
              <Input type="file" accept="image/png,image/jpeg,application/pdf" />
            </FieldLabel>
            <p class="text-xs text-muted-foreground">PNG, JPG, PDF up to 10MB</p>
          </Field>
        </SpecimenCard>
        <VisitorAnalytics visitors={monthlyVisitors} />
        <SpecimenCard title="5 days remaining in cycle">
          <dl class="grid grid-cols-[1fr_auto] gap-2 text-sm">
            <dt>Edge Requests</dt>
            <dd>$1.83K</dd>
            <dt>Fast Data Transfer</dt>
            <dd>$952.51</dd>
            <dt>Monitoring data points</dt>
            <dd>$901.20</dd>
          </dl>
        </SpecimenCard>
        <SpecimenCard title="Shortcuts">
          <dl class="grid grid-cols-[1fr_auto] gap-2 text-sm">
            {[
              ["Search", "⌘K"],
              ["Quick Actions", "⌘J"],
              ["New File", "⌘N"],
              ["Save", "⌘S"],
              ["Toggle Sidebar", "⌘B"],
            ].map(([label, key]) => (
              <div class="contents" key={label}>
                <dt>{label}</dt>
                <dd>
                  <Kbd>{key}</Kbd>
                </dd>
              </div>
            ))}
          </dl>
        </SpecimenCard>
      </div>
      <div class={createColumnClass}>
        <SpecimenCard
          title="Get alerted for anomalies"
          description="Automatically monitor your projects for anomalies and get notified."
          action={<Button variant="outline">Upgrade to Observability Plus</Button>}
        />
        <SpecimenCard title="Waveform" description="Sample amplitude over time">
          <Sparkline aria-label="Sample amplitude" values={waveform} variant="signed" class="h-24 w-full text-chart-1" />
        </SpecimenCard>
        <SpecimenCard title="Visitors" description="Last 6 months">
          <ChartSurface>
            <ComparisonChart label="Monthly visitors" data={visitors} spec={{ mark: "columns", series: [{ id: "count", label: "Visitors" }] }} />
          </ChartSurface>
        </SpecimenCard>
        <SpecimenCard title="Contributions & Activity" description="Manage your contributions and activity visibility.">
          <Field>
            <FieldLabel class="flex justify-between">
              Make profile private
              <Switch />
            </FieldLabel>
          </Field>
        </SpecimenCard>
        <SpecimenCard
          title="404 - Not Found"
          description="The page you’re looking for doesn’t exist. Try searching for what you need below."
          action={
            <Button asChild>
              <a href="/">Go to home</a>
            </Button>
          }
        >
          <Input aria-label="Search" placeholder="Search…" />
        </SpecimenCard>
      </div>
    </>
  );
}
export const createColumnClass = "grid min-w-0 grid-cols-1 content-start gap-4 @min-[768px]:gap-10";
