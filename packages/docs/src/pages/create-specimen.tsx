import { useSignal } from "@preact/signals";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
  ArrowLeft,
  ArrowRight,
  Badge,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  ChartSurface,
  ComparisonChart,
  Check,
  Checkbox,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Ellipsis,
  Empty,
  EnvironmentVariables,
  IconPreviewGrid,
  ThemeSwatches,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Field,
  FieldGroup,
  FieldLabel,
  Info,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
  Loader,
  Minus,
  NativeSelect,
  Plus,
  RadioGroup,
  RadioGroupItem,
  Search,
  Settings,
  Share,
  ShoppingBag,
  Slider,
  STYLE_PRESETS,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Terminal,
  Textarea,
  Trash,
  Typography,
  buttonVariants,
  cn,
} from "@0xjimmy/preact-ui-components";
import type { Preset } from "@0xjimmy/preact-ui-components/preset";
import { createCardClass as card, createColumnClass as grid, InviteCard, InvoiceCard, AdditionalSamples, ShippingCard } from "./create-specimen-extras";

export const fontLabels = { default: "Geist", sans: "Sans", serif: "Serif", mono: "Mono" } satisfies Record<Preset["body"], string>;

const colorTokens = ["background", "foreground", "primary", "secondary", "muted", "accent", "border", "chart-1", "chart-2", "chart-3", "chart-4", "chart-5"];
const swatches = colorTokens.map((token) => ({ label: `--${token}`, color: `var(--${token})` }));
const icons = [
  ["Copy", Copy],
  ["Information", Info],
  ["Delete", Trash],
  ["Share", Share],
  ["Shopping bag", ShoppingBag],
  ["More options", Ellipsis],
  ["Loading", Loader],
  ["Add", Plus],
  ["Remove", Minus],
  ["Back", ArrowLeft],
  ["Forward", ArrowRight],
  ["Check", Check],
  ["Down", ChevronDown],
  ["Right", ChevronRight],
  ["Search", Search],
  ["Settings", Settings],
] as const;
const iconSamples = icons.map(([name, Icon]) => ({ name, icon: <Icon aria-hidden="true" /> }));

function Feedback() {
  const open = useSignal(false);
  return (
    <Dialog open={open}>
      <DialogTrigger class="w-full rounded-full" variant="outline">
        Share Feedback
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Share Feedback</DialogTitle>
        <DialogDescription>Let us know how we can improve your experience.</DialogDescription>
        <form
          class="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            open.value = false;
          }}
        >
          <FieldGroup>
            <div class="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel for="create-feedback-name">Name</FieldLabel>
                <Input id="create-feedback-name" placeholder="Your name" />
              </Field>
              <Field>
                <FieldLabel for="create-feedback-email">Email</FieldLabel>
                <Input id="create-feedback-email" placeholder="you@example.com" type="email" />
              </Field>
            </div>
            <Field>
              <FieldLabel for="create-feedback-category">Category</FieldLabel>
              <NativeSelect id="create-feedback-category">
                <option>General</option>
                <option>Bug Report</option>
                <option>Feature Request</option>
                <option>Improvement</option>
              </NativeSelect>
            </Field>
            <Field>
              <FieldLabel for="create-feedback-message">Message</FieldLabel>
              <Textarea id="create-feedback-message" placeholder="Tell us what's on your mind..." required />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose variant="outline">Cancel</DialogClose>
            <Button type="submit">Submit</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TypographySamples({ preset }: { preset: Preset }) {
  const heading = preset.heading === "default" || preset.heading === preset.body ? fontLabels[preset.body] : fontLabels[preset.heading];
  const typeLabel = preset.heading === "default" || preset.heading === preset.body ? "Inherit" : heading;
  return (
    <>
      <Card className={cn(card, "py-6 @min-[768px]:py-5")}>
        <CardContent class="grid gap-6">
          <div class="grid gap-1">
            <CardTitle class="text-2xl leading-[1.2] font-medium">
              {STYLE_PRESETS[preset.style].label} - {heading}
            </CardTitle>
            <Typography variant="muted" class="line-clamp-2 text-base leading-6">
              Designers love packing quirky glyphs into test phrases. This is a preview of the typography styles.
            </Typography>
          </div>
          <ThemeSwatches swatches={swatches} className="[&_code]:hidden @min-[768px]:[&_code]:block" />
        </CardContent>
      </Card>
      <Card className={card}>
        <CardContent class="grid gap-2">
          <p class="text-xs font-medium text-muted-foreground uppercase">
            {typeLabel} - {fontLabels[preset.body]}
          </p>
          <CardTitle class="text-2xl leading-8 font-medium">Designing with rhythm and hierarchy.</CardTitle>
          <Typography variant="muted" class="leading-relaxed">
            A strong body style keeps long-form content readable and balances the visual weight of headings.
          </Typography>
          <Typography variant="muted" class="leading-relaxed">
            Thoughtful spacing and cadence help paragraphs scan quickly without feeling dense.
          </Typography>
        </CardContent>
        <CardFooter>
          <Feedback />
        </CardFooter>
      </Card>
    </>
  );
}

function ControlSamples() {
  const enabled = useSignal(false);
  return (
    <Card className={card}>
      <CardContent class="grid gap-6">
        <div class="grid gap-4">
          <div class="flex flex-wrap gap-2 [&_button]:rounded-full">
            <Button>Button</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
          </div>
          <Item variant="outline" class="rounded-2xl p-4">
            <ItemContent>
              <ItemTitle>Two-factor authentication</ItemTitle>
              <ItemDescription>Verify via email or phone number.</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button
                variant="secondary"
                size="sm"
                class="rounded-full"
                aria-pressed={enabled.value}
                onClick={() => {
                  enabled.value = !enabled.value;
                }}
              >
                {enabled.value ? "Enabled" : "Enable"}
              </Button>
            </ItemActions>
          </Item>
        </div>
        <Slider aria-label="Slider" defaultValue={500} max={1000} step={10} />
        <FieldGroup class="gap-6">
          <Field>
            <InputGroup class="rounded-full">
              <InputGroupInput aria-label="Name" placeholder="Name" />
              <InputGroupAddon align="inline-end">
                <Search aria-hidden="true" />
              </InputGroupAddon>
            </InputGroup>
          </Field>
          <Field>
            <Textarea aria-label="Message" placeholder="Message" class="resize-none rounded-2xl" />
          </Field>
        </FieldGroup>
        <div class="flex flex-wrap items-center gap-2">
          <Badge>Badge</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <RadioGroup aria-label="Sample fruit" defaultValue="apple" class="ms-auto flex w-fit gap-3">
            <RadioGroupItem aria-label="Apple" value="apple" />
            <RadioGroupItem aria-label="Banana" value="banana" />
          </RadioGroup>
          <Checkbox aria-label="First option" defaultChecked />
          <Checkbox aria-label="Second option" />
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <AlertDialog>
            <AlertDialogTrigger variant="outline" class="rounded-full">
              Alert Dialog
            </AlertDialogTrigger>
            <AlertDialogContent size="sm">
              <AlertDialogTitle>Allow accessory to connect?</AlertDialogTitle>
              <AlertDialogDescription>Do you want to allow the USB accessory to connect to this device and your data?</AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogCancel>Don’t allow</AlertDialogCancel>
                <AlertDialogAction>Allow</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <ButtonGroup>
            <Button variant="outline" class="rounded-s-full">
              Button Group
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="Quick actions" className={buttonVariants({ variant: "outline", size: "icon", className: "rounded-e-full" })}>
                <ChevronUp />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" class="w-44">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
                  <DropdownMenuItem>Mute Conversation</DropdownMenuItem>
                  <DropdownMenuItem>Mark as Read</DropdownMenuItem>
                  <DropdownMenuItem>Block User</DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Conversation</DropdownMenuLabel>
                  <DropdownMenuItem>Share Conversation</DropdownMenuItem>
                  <DropdownMenuItem>Copy Conversation</DropdownMenuItem>
                  <DropdownMenuItem>Report Conversation</DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">Delete Conversation</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </ButtonGroup>
          <Switch aria-label="Example switch" defaultChecked class="ms-auto" />
        </div>
      </CardContent>
    </Card>
  );
}

const traffic = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((label, i) => ({
  id: label,
  label,
  values: { desktop: [162, 188, 206, 194, 218, 256][i]!, mobile: [107, 134, 129, 151, 174, 165][i]! },
}));
const totals = [
  ["Desktop", "1,224"],
  ["Mobile", "860"],
  ["Mix Delta", "+42%"],
] as const;
function Traffic() {
  return (
    <Card className={card}>
      <CardHeader>
        <CardTitle class="text-lg">Traffic channels</CardTitle>
        <CardDescription class="line-clamp-2 leading-snug">
          Monthly desktop and mobile traffic for the last six months—compare volume and mix across platforms and devices at a glance.
        </CardDescription>
      </CardHeader>
      <CardContent class="grid gap-4">
        <ChartSurface>
          <ComparisonChart
            label="Monthly traffic by device"
            data={traffic}
            spec={{
              mark: "grouped",
              series: [
                { id: "desktop", label: "Desktop" },
                { id: "mobile", label: "Mobile" },
              ],
            }}
          />
        </ChartSurface>
        <dl class="grid grid-cols-3 divide-x divide-border/60 text-center">
          {totals.map(([label, value]) => (
            <div key={label}>
              <dt class="text-[0.65rem] text-muted-foreground uppercase">{label}</dt>
              <dd class="text-sm font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
      <CardFooter>
        <Button class="w-full rounded-full">View report</Button>
      </CardFooter>
    </Card>
  );
}

function Codespaces() {
  const creating = useSignal(false);
  return (
    <Card className={card}>
      <CardContent>
        <Tabs defaultValue="codespaces">
          <TabsList class="flex w-full rounded-full [&>button]:flex-1 [&>button]:rounded-full">
            <TabsTrigger value="codespaces">Codespaces</TabsTrigger>
            <TabsTrigger value="local">Local</TabsTrigger>
          </TabsList>
          <TabsContent value="codespaces">
            <Item class="px-0">
              <ItemContent>
                <ItemTitle>Codespaces</ItemTitle>
                <ItemDescription>Your workspaces in the cloud</ItemDescription>
              </ItemContent>
            </Item>
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No codespaces</EmptyTitle>
                <EmptyDescription>You don’t have any codespaces with this repository checked out.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  size="sm"
                  disabled={creating.value}
                  onClick={() => {
                    creating.value = true;
                    window.setTimeout(() => {
                      creating.value = false;
                    }, 900);
                  }}
                >
                  {creating.value ? "Creating…" : "Create Codespace"}
                </Button>
              </EmptyContent>
            </Empty>
          </TabsContent>
          <TabsContent value="local">
            <Item class="px-0">
              <ItemContent>
                <ItemTitle>Clone locally</ItemTitle>
                <ItemDescription>Open the project in your local workspace.</ItemDescription>
              </ItemContent>
            </Item>
            <Item variant="outline">
              <ItemContent>
                <ItemTitle>
                  <code>git clone https://example.com/project.git</code>
                </ItemTitle>
              </ItemContent>
              <Terminal aria-hidden="true" class="size-4" />
            </Item>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
function Observability() {
  return (
    <Card className={cn(card, "overflow-hidden")}>
      <div
        aria-hidden="true"
        class="-mt-5 aspect-[16/9] bg-[radial-gradient(ellipse_at_85%_45%,var(--muted-foreground),transparent_50%),radial-gradient(ellipse_at_10%_10%,var(--muted-foreground),var(--background)_65%)] opacity-65"
      />
      <CardHeader>
        <CardTitle class="leading-snug">Observability Plus is replacing Monitoring</CardTitle>
        <CardDescription>
          Switch to the improved way to explore your data, with natural language. Monitoring will no longer be available on the Pro plan in November, 2025.
        </CardDescription>
      </CardHeader>
      <CardFooter class="justify-between">
        <Button class="rounded-full">
          Create Query <Plus />
        </Button>
        <Badge variant="secondary">Warning</Badge>
      </CardFooter>
    </Card>
  );
}

export function ComponentSamples({ preset }: { preset: Preset }) {
  return (
    <div
      class={cn(
        "grid grid-cols-7 items-start gap-4 p-4 @min-[768px]:gap-10 @min-[768px]:p-10",
        preset.style === "lyra" || preset.style === "mira" ? "w-[2400px] @min-[768px]:w-[2600px]" : "w-[2400px] @min-[768px]:w-[3000px]",
      )}
    >
      <div class={grid}>
        <TypographySamples preset={preset} />
        <div class="@min-[768px]:hidden">
          <ControlSamples />
        </div>
        <Codespaces />
        <InvoiceCard />
      </div>
      <div class={grid}>
        <Card className={card}>
          <CardContent>
            <IconPreviewGrid icons={iconSamples} />
          </CardContent>
        </Card>
        <div class="hidden @min-[768px]:block">
          <ControlSamples />
        </div>
        <Observability />
        <ShippingCard />
      </div>
      <div class={grid}>
        <EnvironmentVariables
          className={card}
          description="Production · 8 variables"
          variables={[
            { name: "DATABASE_URL", masked: true },
            { name: "SITE_PUBLIC_API", value: "https://api.example.com" },
            { name: "STRIPE_SECRET", masked: true },
          ]}
          actions={
            <>
              <Button variant="outline" class="rounded-full">
                Edit
              </Button>
              <Button class="rounded-full">Deploy</Button>
            </>
          }
        />
        <Traffic />
        <InviteCard />
        <Card className={card}>
          <CardHeader>
            <CardTitle>Release preview</CardTitle>
            <CardDescription>Check your theme on a small screen before you publish.</CardDescription>
          </CardHeader>
        </Card>
      </div>
      <AdditionalSamples />
    </div>
  );
}
