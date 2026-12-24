import { useSignal } from "@preact/signals";
import type { ComponentChildren, JSX } from "preact";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  AlertTriangle,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardLink,
  CardTitle,
  Chart,
  Check,
  CheckCircle,
  ChevronDown,
  CodeBlock,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Field,
  FieldLabel,
  Input,
  Info,
  Spinner,
  Progress,
  Separator,
  Skeleton,
  Slider,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@0xjimmy/preact-ui-components";
import { ApiSection, ComponentPageLayout, type ComponentPageLayoutProps } from "../component-page-layout";
import { Preview, SectionHeading } from "../../site/page";

const sections = {
  alert: [
    "Installation",
    "Usage",
    "Composition",
    "Basic",
    "Destructive",
    "Action",
    "Custom Colors",
    "RTL",
    "API Reference",
    "Alert",
    "AlertTitle",
    "AlertDescription",
    "AlertAction",
  ],
  avatar: [
    "Installation",
    "Usage",
    "Composition",
    "Basic",
    "Badge",
    "Badge with Icon",
    "Avatar Group",
    "Avatar Group Count",
    "Avatar Group with Icon",
    "Sizes",
    "Dropdown",
    "RTL",
    "API Reference",
    "Avatar",
    "AvatarImage",
    "AvatarFallback",
  ],
  badge: ["Installation", "Usage", "Variants", "With Icon", "With Spinner", "Link", "Custom Colors", "RTL", "API Reference", "Badge"],
  breadcrumb: [
    "Installation",
    "Usage",
    "Composition",
    "Basic",
    "Custom separator",
    "Dropdown",
    "Collapsed",
    "Link component",
    "RTL",
    "API Reference",
    "Breadcrumb",
    "BreadcrumbList",
    "BreadcrumbItem",
    "BreadcrumbLink",
    "BreadcrumbPage",
    "BreadcrumbSeparator",
    "BreadcrumbEllipsis",
  ],
  card: [
    "Installation",
    "Usage",
    "Composition",
    "Size",
    "Spacing",
    "Image",
    "Link",
    "RTL",
    "API Reference",
    "Card",
    "CardHeader",
    "CardTitle",
    "CardDescription",
    "CardAction",
    "CardContent",
    "CardFooter",
  ],
  chart: ["Component", "Installation", "Your First Chart", "Chart Config", "Theming", "Tooltip", "Legend", "Accessibility", "RTL", "API Reference", "Chart"],
  progress: ["Installation", "Usage", "Composition", "Label", "Controlled", "RTL", "API Reference", "Progress"],
  separator: ["Installation", "Usage", "Vertical", "Menu", "List", "RTL", "API Reference", "Separator"],
  skeleton: ["Installation", "Usage", "Avatar", "Card", "Text", "Form", "Table", "RTL"],
  table: [
    "Installation",
    "Usage",
    "Composition",
    "Footer",
    "Actions",
    "Data Table",
    "RTL",
    "API Reference",
    "Table",
    "TableHeader",
    "TableBody",
    "TableFooter",
    "TableRow",
    "TableHead",
    "TableCell",
    "TableCaption",
  ],
} as const satisfies Record<string, ComponentPageLayoutProps["sections"]>;

const chartData = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "Jun", desktop: 214, mobile: 140 },
];
const visitorSeries = [
  { key: "desktop", label: "Desktop" },
  { key: "mobile", label: "Mobile" },
] as const;
const previewCode: Record<keyof typeof sections, string> = {
  alert: `import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";\n\n<Alert><AlertTitle>Heads up</AlertTitle><AlertDescription>You can add components to your app.</AlertDescription></Alert>`,
  avatar: `import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";\n\n<Avatar><AvatarImage src="/demo-avatars/02.png" alt="Olivia Martin" /><AvatarFallback>OM</AvatarFallback></Avatar>`,
  badge: `import { Badge } from "@/components/ui/badge";\n\n<Badge>Badge</Badge>`,
  breadcrumb: `import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";\n\n<Breadcrumb><BreadcrumbList><BreadcrumbItem><BreadcrumbLink href="#">Home</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>Components</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>`,
  card: `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";\n\n<Card><CardHeader><CardTitle as="h2">Create project</CardTitle><CardDescription>Deploy your new project in one-click.</CardDescription></CardHeader><CardContent>Project settings</CardContent></Card>`,
  chart: `import { Chart } from "@/components/ui/chart";\n\nconst data = ${JSON.stringify(chartData)};\nconst visitorSeries = ${JSON.stringify(visitorSeries)} as const;\n\n<Chart data={data} xKey="month" series={visitorSeries} />`,
  progress: `import { Progress } from "@/components/ui/progress";\n\n<Progress value={60} aria-label="60% complete" />`,
  separator: `import { Separator } from "@/components/ui/separator";\n\n<div><span>Blog</span><Separator /><span>Docs</span></div>`,
  skeleton: `import { Skeleton } from "@/components/ui/skeleton";\n\n<Skeleton class="h-4 w-48" />`,
  table: `import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";\n\n<Table><TableHeader><TableRow><TableHead>Invoice</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>INV001</TableCell><TableCell>Paid</TableCell></TableRow></TableBody></Table>`,
};

function Heading({ id, children }: { id: string; children: ComponentChildren }) {
  return <SectionHeading id={id}>{children}</SectionHeading>;
}
function Example({ children, code, height = "min-h-40" }: { children: ComponentChildren; code: string; height?: string }) {
  return (
    <Preview code={code} minHeight={height} className="mt-4 mb-12">
      {children}
    </Preview>
  );
}
function Usage({ slug, code }: { slug: string; code: string }) {
  return (
    <>
      <Heading id="usage">Usage</Heading>
      <div class="flex flex-col gap-3 pt-3">
        <CodeBlock variant="muted" code={`import { ${slug[0]?.toUpperCase()}${slug.slice(1)} } from "@/components/ui/${slug}";`} />
        <CodeBlock variant="muted" code={code} />
      </div>
    </>
  );
}
function Api({ id, title, description, rows }: { id: string; title: string; description: string; rows: readonly (readonly [string, string, string])[] }) {
  return (
    <>
      <Heading id="api-reference">API Reference</Heading>
      <ApiSection id={id} title={title} description={description} rows={rows} />
    </>
  );
}

function DisplayPage({
  slug,
  title,
  description,
  children,
  preview,
}: {
  slug: keyof typeof sections;
  title: string;
  description: string;
  children: ComponentChildren;
  preview: ComponentChildren;
}) {
  return (
    <ComponentPageLayout slug={slug} title={title} description={description} sections={sections[slug]} previewCode={previewCode[slug]} preview={preview}>
      {children}
    </ComponentPageLayout>
  );
}

function AlertPage() {
  const code = `<Alert><CheckCircle class="text-emerald-500" /><AlertTitle>Payment successful</AlertTitle><AlertDescription>Your payment of $29.99 has been processed.</AlertDescription></Alert>`;
  return (
    <DisplayPage
      slug="alert"
      title="Alert"
      description="Displays a callout for user attention."
      preview={
        <Alert class="w-full max-w-md">
          <CheckCircle class="text-emerald-500" />
          <AlertTitle>Payment successful</AlertTitle>
          <AlertDescription>Your payment of $29.99 has been processed.</AlertDescription>
        </Alert>
      }
    >
      <Usage slug="alert" code={previewCode.alert} />
      <Heading id="composition">Composition</Heading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Use the alert parts to compose a title, description, and optional action.</p>
      <Heading id="basic">Basic</Heading>
      <Example code={code}>
        <Alert class="w-full max-w-md">
          <CheckCircle class="text-emerald-500" />
          <AlertTitle>Payment successful</AlertTitle>
          <AlertDescription>Your payment of $29.99 has been processed.</AlertDescription>
        </Alert>
      </Example>
      <Heading id="destructive">Destructive</Heading>
      <Example
        code={
          '<Alert variant="destructive"><AlertTriangle /><AlertTitle>Payment failed</AlertTitle><AlertDescription>Please check your payment method and try again.</AlertDescription></Alert>'
        }
      >
        <Alert variant="destructive" class="w-full max-w-md">
          <AlertTriangle />
          <AlertTitle>Payment failed</AlertTitle>
          <AlertDescription>Please check your payment method and try again.</AlertDescription>
        </Alert>
      </Example>
      <Heading id="action">Action</Heading>
      <Example
        code={
          '<Alert><AlertTitle>Dark mode is now available</AlertTitle><AlertDescription>Enable it under profile settings.</AlertDescription><AlertAction><Button size="xs">Enable</Button></AlertAction></Alert>'
        }
      >
        <Alert class="w-full max-w-md">
          <AlertTitle>Dark mode is now available</AlertTitle>
          <AlertDescription>Enable it under profile settings.</AlertDescription>
          <AlertAction>
            <Button size="xs">Enable</Button>
          </AlertAction>
        </Alert>
      </Example>
      <Heading id="custom-colors">Custom Colors</Heading>
      <Example code={'<Alert class="border-amber-900 bg-amber-950 text-amber-50"><AlertTriangle /><AlertTitle>Subscription expires in 3 days</AlertTitle></Alert>'}>
        <Alert class="w-full max-w-md border-amber-900 bg-amber-950 text-amber-50">
          <AlertTriangle />
          <AlertTitle>Subscription expires in 3 days</AlertTitle>
          <AlertDescription>Renew now to avoid service interruption.</AlertDescription>
        </Alert>
      </Example>
      <Heading id="rtl">RTL</Heading>
      <Example code={'<div dir="rtl"><Alert>...</Alert></div>'}>
        <div dir="rtl" class="w-full max-w-md">
          <Alert>
            <CheckCircle />
            <AlertTitle>تم الدفع بنجاح</AlertTitle>
            <AlertDescription>تمت معالجة دفعتك وإرسال الإيصال إلى بريدك الإلكتروني.</AlertDescription>
          </Alert>
        </div>
      </Example>
      <Api id="alert" title="Alert" description="The Alert displays a callout for user attention." rows={[["variant", '"default" | "destructive"', '"default"']]} />
    </DisplayPage>
  );
}

function AvatarPage() {
  const avatar = (initials: string, color = "bg-muted") => (
    <Avatar>
      <AvatarImage src="/demo-avatars/02.png" alt="Olivia Martin" />
      <AvatarFallback class={color}>{initials}</AvatarFallback>
    </Avatar>
  );
  const group = (
    <div class="flex -space-x-3 [&_[data-slot=avatar]]:ring-2 [&_[data-slot=avatar]]:ring-background">
      {["OM", "JL", "ER", "+3"].map((n, i) => (
        <Avatar key={n}>
          {i < 3 && <AvatarImage src={i === 1 ? "/demo-avatars/10.png" : "/demo-avatars/02.png"} alt="Team member" />}
          <AvatarFallback class={i === 3 ? "bg-muted text-xs" : "bg-muted"}>{n}</AvatarFallback>
        </Avatar>
      ))}
    </div>
  );
  return (
    <DisplayPage
      slug="avatar"
      title="Avatar"
      description="An image element with a fallback for representing the user."
      preview={
        <div class="flex items-center gap-4">
          {avatar("OM")}
          <Avatar class="size-12">
            <AvatarImage src="/demo-avatars/02.png" alt="Olivia Martin" />
            <AvatarFallback>OM</AvatarFallback>
          </Avatar>
          {group}
        </div>
      }
    >
      <Usage slug="avatar" code={previewCode.avatar} />
      <Heading id="composition">Composition</Heading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">
        Place AvatarImage and AvatarFallback directly inside Avatar. The fallback appears while an image loads or if the image fails.
      </p>
      <Heading id="basic">Basic</Heading>
      <Example code={previewCode.avatar}>{avatar("OM")}</Example>
      <Heading id="badge">Badge</Heading>
      <Example code={'<span class="relative"><Avatar>...</Avatar><span class="absolute end-0 bottom-0 size-3 rounded-full border-2 border-background bg-emerald-500" /></span>'}>
        <span class="relative">
          {avatar("OM")}
          <span class="absolute end-0 bottom-0 size-3 rounded-full border-2 border-background bg-emerald-500" />
        </span>
      </Example>
      <Heading id="badge-with-icon">Badge with Icon</Heading>
      <Example
        code={
          '<span class="relative"><Avatar>...</Avatar><span class="absolute end-0 bottom-0 grid size-4 place-items-center rounded-full border-2 border-background bg-primary text-primary-foreground"><Check /></span></span>'
        }
      >
        <span class="relative">
          {avatar("OM")}
          <span class="absolute end-0 bottom-0 grid size-4 place-items-center rounded-full border-2 border-background bg-primary text-primary-foreground">
            <Check class="size-2" />
          </span>
        </span>
      </Example>
      <Heading id="avatar-group">Avatar Group</Heading>
      <Example code={'<div class="flex -space-x-3">{users.map(user => <Avatar>...</Avatar>)}</div>'}>{group}</Example>
      <Heading id="avatar-group-count">Avatar Group Count</Heading>
      <Example code={'<div class="flex -space-x-3">...<AvatarFallback>+3</AvatarFallback></div>'}>{group}</Example>
      <Heading id="avatar-group-with-icon">Avatar Group with Icon</Heading>
      <Example code={"<Avatar><AvatarImage ... /><AvatarFallback><User /></AvatarFallback></Avatar>"}>
        <div class="flex -space-x-3 ring-2 ring-background">
          {avatar("OM")}
          <Avatar>
            <AvatarFallback class="bg-primary text-primary-foreground">
              <Info class="size-4" />
            </AvatarFallback>
          </Avatar>
        </div>
      </Example>
      <Heading id="sizes">Sizes</Heading>
      <Example code={'<Avatar class="size-6">...</Avatar><Avatar class="size-8">...</Avatar><Avatar class="size-12">...</Avatar>'}>
        <div class="flex items-center gap-3">
          <Avatar class="size-6">
            <AvatarFallback>OM</AvatarFallback>
          </Avatar>
          {avatar("OM")}
          <Avatar class="size-12">
            <AvatarFallback>OM</AvatarFallback>
          </Avatar>
        </div>
      </Example>
      <Heading id="dropdown">Dropdown</Heading>
      <Example code={"<DropdownMenu><DropdownMenuTrigger>{avatar}</DropdownMenuTrigger><DropdownMenuContent floating>...</DropdownMenuContent></DropdownMenu>"}>
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="Account actions">{avatar("OM")}</DropdownMenuTrigger>
          <DropdownMenuContent floating>
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Settings</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Example>
      <Heading id="rtl">RTL</Heading>
      <Example code={'<div dir="rtl">...</div>'}>
        <div dir="rtl" class="flex gap-3">
          {avatar("م")}
          <span class="self-center text-sm">أوليفيا مارتن</span>
        </div>
      </Example>
      <Api
        id="avatar"
        title="Avatar"
        description="The Avatar is an image element with a fallback."
        rows={[
          ["src", "string", "-"],
          ["alt", "string", "-"],
          ["fallback", "ComponentChildren", "-"],
          ["class", "string", "-"],
        ]}
      />
    </DisplayPage>
  );
}

function BadgePage() {
  return (
    <DisplayPage
      slug="badge"
      title="Badge"
      description="Displays a badge or a component that looks like a badge."
      preview={
        <div class="flex flex-wrap items-center justify-center gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Badge variant="outline">Outline</Badge>
        </div>
      }
    >
      <Usage slug="badge" code={previewCode.badge} />
      <Heading id="variants">Variants</Heading>
      <Example
        code={
          '<Badge>Default</Badge><Badge variant="secondary">Secondary</Badge><Badge variant="destructive">Destructive</Badge><Badge variant="outline">Outline</Badge><Badge variant="ghost">Ghost</Badge><Badge variant="link">Link</Badge>'
        }
      >
        <div class="flex flex-wrap gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="ghost">Ghost</Badge>
          <Badge variant="link">Link</Badge>
        </div>
      </Example>
      <Heading id="with-icon">With Icon</Heading>
      <Example code={"<Badge><Check /> Verified</Badge>"}>
        <Badge>
          <Check /> Verified
        </Badge>
      </Example>
      <Heading id="with-spinner">With Spinner</Heading>
      <Example code={'<Badge variant="secondary"><Spinner aria-hidden="true" /> Processing</Badge>'}>
        <Badge variant="secondary">
          <Spinner aria-hidden="true" /> Processing
        </Badge>
      </Example>
      <Heading id="link">Link</Heading>
      <Example code={'<Badge asChild variant="outline"><a href="/docs">Documentation</a></Badge>'}>
        <Badge asChild variant="outline">
          <a href="/docs">Documentation</a>
        </Badge>
      </Example>
      <Heading id="custom-colors">Custom Colors</Heading>
      <Example
        code={'<Badge class="bg-blue-600 text-white">Blue</Badge><Badge class="bg-emerald-700 text-white">Green</Badge><Badge class="bg-amber-500 text-black">Amber</Badge>'}
      >
        <div class="flex gap-2">
          <Badge class="bg-blue-600 text-white">Blue</Badge>
          <Badge class="bg-emerald-700 text-white">Green</Badge>
          <Badge class="bg-amber-500 text-black">Amber</Badge>
        </div>
      </Example>
      <Heading id="rtl">RTL</Heading>
      <Example code={'<div dir="rtl"><Badge><Check /> تم التحقق</Badge></div>'}>
        <div dir="rtl">
          <Badge>
            <Check /> تم التحقق
          </Badge>
        </div>
      </Example>
      <Api
        id="badge"
        title="Badge"
        description="The Badge displays a short status or category."
        rows={[
          ["variant", '"default" | "secondary" | "destructive" | "outline" | "ghost" | "link"', '"default"'],
          ["asChild", "boolean", "false"],
        ]}
      />
    </DisplayPage>
  );
}

function BreadcrumbComponentPage() {
  const basic = (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#home">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#components">Components</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
  return (
    <DisplayPage slug="breadcrumb" title="Breadcrumb" description="Displays the path to the current resource using a hierarchy of links." preview={basic}>
      <Usage slug="breadcrumb" code={previewCode.breadcrumb} />
      <Heading id="composition">Composition</Heading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Use BreadcrumbList to arrange items, links, separators, and the current page.</p>
      <Heading id="basic">Basic</Heading>
      <Example code={previewCode.breadcrumb}>{basic}</Example>
      <Heading id="custom-separator">Custom separator</Heading>
      <Example code={"<BreadcrumbSeparator> / </BreadcrumbSeparator>"}>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#home">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbPage>Components</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Example>
      <Heading id="dropdown">Dropdown</Heading>
      <Example code={"<DropdownMenu><DropdownMenuTrigger>Products</DropdownMenuTrigger><DropdownMenuContent floating>...</DropdownMenuContent></DropdownMenu>"}>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#home">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <DropdownMenu>
                <DropdownMenuTrigger class="items-center gap-1 underline underline-offset-4">
                  Products <ChevronDown class="size-3" />
                </DropdownMenuTrigger>
                <DropdownMenuContent floating>
                  <DropdownMenuItem>Components</DropdownMenuItem>
                  <DropdownMenuItem>Blocks</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Example>
      <Heading id="collapsed">Collapsed</Heading>
      <Example code={"<BreadcrumbEllipsis />"}>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#home">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbEllipsis />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="#components">Components</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Example>
      <Heading id="link-component">Link component</Heading>
      <Example code={'<BreadcrumbLink asChild><a href="/docs">Docs</a></BreadcrumbLink>'}>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#docs">Docs</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Components</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Example>
      <Heading id="rtl">RTL</Heading>
      <Example code={'<div dir="rtl">...</div>'}>
        <div dir="rtl">{basic}</div>
      </Example>
      <Api id="breadcrumb" title="Breadcrumb" description="The Breadcrumb displays the path to the current resource." rows={[["aria-label", "string", '"breadcrumb"']]} />
    </DisplayPage>
  );
}

function CardPage() {
  const card = (
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle as="h2">Create project</CardTitle>
        <CardDescription>Deploy your new project in one-click.</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm" aria-label="Project actions">
            ⋯
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel>
            Project name
            <Input defaultValue="preact-app" />
          </FieldLabel>
        </Field>
      </CardContent>
      <CardFooter class="justify-between">
        <Button variant="outline">Cancel</Button>
        <Button>Deploy</Button>
      </CardFooter>
    </Card>
  );
  return (
    <DisplayPage slug="card" title="Card" description="Displays a card with header, content, and footer." preview={card}>
      <Usage slug="card" code={previewCode.card} />
      <Heading id="composition">Composition</Heading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">
        Use CardTitle inside CardHeader. Set its as prop to the heading level that fits the page. The default element is a div.
      </p>
      <Heading id="size">Size</Heading>
      <Example code={'<Card class="max-w-sm">...</Card>'}>{card}</Example>
      <Heading id="spacing">Spacing</Heading>
      <Example code={"<Card><CardHeader>...</CardHeader><CardContent>...</CardContent></Card>"}>
        <div class="grid w-full max-w-lg gap-4 sm:grid-cols-2">
          {["Personal", "Team"].map((name) => (
            <Card key={name} class="gap-4 py-4">
              <CardHeader class="px-4">
                <CardTitle>{name}</CardTitle>
                <CardDescription>Manage your workspace.</CardDescription>
              </CardHeader>
              <CardContent class="px-4 text-sm text-muted-foreground">Invite members and manage settings.</CardContent>
            </Card>
          ))}
        </div>
      </Example>
      <Heading id="image">Image</Heading>
      <Example code={'<Card class="overflow-hidden"><img src="..." alt="..." /><CardContent>...</CardContent></Card>'}>
        <Card class="w-full max-w-sm gap-0 overflow-hidden py-0">
          <img
            class="h-36 w-full object-cover"
            src="https://images.unsplash.com/photo-1519681393784-d120267933ba?w=640&auto=format&fit=crop"
            alt="Snowy mountain under a starry sky"
          />
          <CardContent class="space-y-2 p-5">
            <CardTitle>Mountain Escape</CardTitle>
            <CardDescription>Explore the quiet of the mountains.</CardDescription>
          </CardContent>
        </Card>
      </Example>
      <Heading id="link">Link</Heading>
      <Example code={'<CardLink href="/components/installation"><CardHeader><CardTitle>Installation</CardTitle></CardHeader></CardLink>'}>
        <CardLink href="/components/installation" class="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Installation</CardTitle>
            <CardDescription>Choose the setup for your Preact project.</CardDescription>
          </CardHeader>
        </CardLink>
      </Example>
      <Heading id="rtl">RTL</Heading>
      <Example code={'<div dir="rtl"><Card>...</Card></div>'}>
        <div dir="rtl" class="w-full max-w-sm">
          <Card>
            <CardHeader>
              <CardTitle>إنشاء مشروع</CardTitle>
              <CardDescription>انشر مشروعك الجديد بنقرة واحدة.</CardDescription>
            </CardHeader>
            <CardContent>إعدادات المشروع</CardContent>
            <CardFooter>
              <Button>نشر</Button>
            </CardFooter>
          </Card>
        </div>
      </Example>
      <Api
        id="card"
        title="Card"
        description="The Card displays content and actions in a contained surface."
        rows={[
          ["class", "string", "-"],
          ["children", "ComponentChildren", "-"],
        ]}
      />
    </DisplayPage>
  );
}

function ChartPage() {
  return (
    <DisplayPage slug="chart" title="Chart" description="Plot typed rows with SVG and Preact Signals." preview={<Chart data={chartData} xKey="month" series={visitorSeries} />}>
      <Heading id="component">Component</Heading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">
        Chart maps categorical rows to the same line, area and bar plots as the{" "}
        <a href="/charts" class="underline">
          chart gallery
        </a>
        . Use{" "}
        <a href="/charts/trends" class="underline">
          TrendChart
        </a>{" "}
        for proportional time spacing and{" "}
        <a href="/charts/comparison" class="underline">
          ComparisonChart
        </a>{" "}
        for grouped or stacked bars.
      </p>
      <Heading id="your-first-chart">Your First Chart</Heading>
      <Example code={previewCode.chart}>
        <Chart data={chartData} xKey="month" series={visitorSeries} />
      </Example>
      <Heading id="chart-config">Chart Config</Heading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Set a key and optional label and color for each data series.</p>
      <Heading id="theming">Theming</Heading>
      <Example code={'<Chart data={data} xKey="month" type="area" series={[{ key: "desktop", label: "Desktop", color: "var(--chart-1)" }]} />'}>
        <Chart data={chartData} xKey="month" type="area" series={[{ key: "desktop", label: "Desktop", color: "var(--chart-1)" }]} />
      </Example>
      <Heading id="tooltip">Tooltip</Heading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">
        Hover or tap a mark to inspect its value. For a fixed tooltip or a custom format, wrap the underlying plot in{" "}
        <a class="underline" href="/charts/trends#customize">
          ChartSurface
        </a>
        .
      </p>
      <Heading id="legend">Legend</Heading>
      <Example code={'<Chart showLegend data={data} xKey="month" type="bar" series={visitorSeries} />'}>
        <Chart data={chartData} xKey="month" type="bar" showLegend series={visitorSeries} />
      </Example>
      <Heading id="accessibility">Accessibility</Heading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">
        Use Tab to enter the plot and the arrow keys to inspect values. Supply an aria-label or let the chart use the series names.
      </p>
      <Heading id="rtl">RTL</Heading>
      <Example code={'<Chart dir="rtl" data={data} xKey="month" series={[{ key: "desktop", label: "سطح المكتب" }]} />'}>
        <div dir="rtl" class="w-full">
          <Chart dir="rtl" data={chartData} xKey="month" series={[{ key: "desktop", label: "سطح المكتب" }]} />
        </div>
      </Example>
      <Api
        id="chart"
        title="Chart"
        description="The Chart renders typed data in an accessible SVG."
        rows={[
          ["data", "readonly T[] | Signal<readonly T[]>", "-"],
          ["xKey", "Extract<keyof T, string>", "-"],
          ["series", "readonly ChartSeries<T>[]", "-"],
          ["type", '"line" | "area" | "bar"', '"line"'],
          ["height", "number", "240"],
          ["showGrid", "boolean", "true"],
          ["showLegend", "boolean", "true"],
        ]}
      />
    </DisplayPage>
  );
}

function ProgressPage() {
  const value = useSignal(56);
  return (
    <DisplayPage
      slug="progress"
      title="Progress"
      description="Displays the completion of a task."
      preview={<Progress value={60} aria-label="60% complete" class="w-full max-w-md" />}
    >
      <Usage slug="progress" code={previewCode.progress} />
      <Heading id="composition">Composition</Heading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Set a value between zero and max. Pass a signal directly to update the indicator and its accessible value.</p>
      <Heading id="label">Label</Heading>
      <Example
        code={`<div class="w-full max-w-md space-y-2">
  <div class="flex justify-between text-sm"><span>Downloading...</span><span>60%</span></div>
  <Progress value={60} aria-label="60% complete" />
</div>`}
      >
        <div class="w-full max-w-md space-y-2">
          <div class="flex justify-between text-sm">
            <span>Downloading...</span>
            <span>60%</span>
          </div>
          <Progress value={60} aria-label="60% complete" />
        </div>
      </Example>
      <Heading id="controlled">Controlled</Heading>
      <Example
        code={`import { useSignal } from "@preact/signals";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";

function UploadProgress() {
  const value = useSignal(56);
  return <div class="w-full max-w-md space-y-4">
    <div class="flex justify-between text-sm"><span>Upload progress</span><span>{value}%</span></div>
    <Progress value={value} aria-label="Upload progress" />
    <Slider value={value} aria-label="Progress value" />
  </div>;
}`}
      >
        <div class="w-full max-w-md space-y-4">
          <div class="flex justify-between text-sm">
            <span>Upload progress</span>
            <span>{value}%</span>
          </div>
          <Progress value={value} aria-label="Upload progress" />
          <Slider value={value} aria-label="Progress value" />
        </div>
      </Example>
      <Heading id="rtl">RTL</Heading>
      <Example code={'<Progress dir="rtl" value={60} />'}>
        <Progress dir="rtl" class="w-full max-w-md" value={60} />
      </Example>
      <Api
        id="progress"
        title="Progress"
        description="Shows completion for a task."
        rows={[
          ["value", "number | null | ReadonlySignal<number | null | undefined>", "0"],
          ["max", "number", "100"],
          ["indicatorClassName", "string", "-"],
          ["aria-label", "string", '"Progress"'],
        ]}
      />
    </DisplayPage>
  );
}

function SeparatorPage() {
  return (
    <DisplayPage
      slug="separator"
      title="Separator"
      description="Visually or semantically separates content."
      preview={
        <div class="w-full max-w-md space-y-4 text-sm">
          <div>Blog</div>
          <Separator />
          <div>Docs</div>
        </div>
      }
    >
      <Usage slug="separator" code={previewCode.separator} />
      <Heading id="vertical">Vertical</Heading>
      <Example code={'<Separator orientation="vertical" decorative={false} />'}>
        <div class="flex h-5 items-center gap-4 text-sm">
          <span>Blog</span>
          <Separator orientation="vertical" decorative={false} />
          <span>Docs</span>
          <Separator orientation="vertical" />
          <span>Source</span>
        </div>
      </Example>
      <Heading id="menu">Menu</Heading>
      <Example code={'<nav class="flex items-center gap-4">...</nav>'}>
        <nav class="flex items-center gap-4 text-sm">
          <a href="#overview">Overview</a>
          <Separator orientation="vertical" />
          <a href="#features">Features</a>
          <Separator orientation="vertical" />
          <a href="#pricing">Pricing</a>
        </nav>
      </Example>
      <Heading id="list">List</Heading>
      <Example
        code={
          '<ul class="w-full max-w-md space-y-3 text-sm"><li>Recent activity<Separator class="mt-3" /></li><li>Project settings<Separator class="mt-3" /></li><li>Team members</li></ul>'
        }
      >
        <ul class="w-full max-w-md space-y-3 text-sm">
          <li>
            Recent activity
            <Separator class="mt-3" />
          </li>
          <li>
            Project settings
            <Separator class="mt-3" />
          </li>
          <li>Team members</li>
        </ul>
      </Example>
      <Heading id="rtl">RTL</Heading>
      <Example code={'<div dir="rtl"><Separator /></div>'}>
        <div dir="rtl" class="w-full max-w-md">
          <div class="mb-3">الإعدادات</div>
          <Separator />
          <div class="mt-3">أعضاء الفريق</div>
        </div>
      </Example>
      <Api
        id="separator"
        title="Separator"
        description="The Separator visually or semantically separates content."
        rows={[
          ["orientation", '"horizontal" | "vertical"', '"horizontal"'],
          ["decorative", "boolean", "true"],
        ]}
      />
    </DisplayPage>
  );
}

function SkeletonPage() {
  return (
    <DisplayPage
      slug="skeleton"
      title="Skeleton"
      description="Use to show a placeholder while content loads."
      preview={
        <div class="flex w-full max-w-md items-center gap-4">
          <Skeleton class="size-12 rounded-full" />
          <div class="flex flex-1 flex-col gap-2">
            <Skeleton class="h-4 w-3/4" />
            <Skeleton class="h-4 w-1/2" />
          </div>
        </div>
      }
    >
      <Usage slug="skeleton" code={previewCode.skeleton} />
      <Heading id="avatar">Avatar</Heading>
      <Example
        code={
          '<div class="flex items-center gap-4"><Skeleton class="size-12 rounded-full" /><div class="space-y-2"><Skeleton class="h-4 w-40" /><Skeleton class="h-4 w-28" /></div></div>'
        }
      >
        <div class="flex items-center gap-4">
          <Skeleton class="size-12 rounded-full" />
          <div class="space-y-2">
            <Skeleton class="h-4 w-40" />
            <Skeleton class="h-4 w-28" />
          </div>
        </div>
      </Example>
      <Heading id="card">Card</Heading>
      <Example code={'<div class="space-y-3"><Skeleton class="h-40 w-full" /><Skeleton class="h-4 w-3/4" /></div>'}>
        <div class="w-full max-w-sm space-y-3">
          <Skeleton class="h-40 w-full" />
          <Skeleton class="h-4 w-3/4" />
          <Skeleton class="h-4 w-1/2" />
        </div>
      </Example>
      <Heading id="text">Text</Heading>
      <Example code={'<div class="space-y-2"><Skeleton class="h-4 w-full" /><Skeleton class="h-4 w-5/6" /></div>'}>
        <div class="w-full max-w-md space-y-2">
          <Skeleton class="h-4 w-full" />
          <Skeleton class="h-4 w-5/6" />
          <Skeleton class="h-4 w-4/6" />
        </div>
      </Example>
      <Heading id="form">Form</Heading>
      <Example code={'<div class="space-y-4"><Skeleton class="h-4 w-24" /><Skeleton class="h-10 w-full" /></div>'}>
        <div class="w-full max-w-sm space-y-4">
          <Skeleton class="h-4 w-24" />
          <Skeleton class="h-10 w-full" />
          <Skeleton class="h-4 w-28" />
          <Skeleton class="h-10 w-full" />
          <Skeleton class="h-9 w-24" />
        </div>
      </Example>
      <Heading id="table">Table</Heading>
      <Example code={'<div class="space-y-3">{Array.from({ length: 4 }, () => <Skeleton class="h-10 w-full" />)}</div>'}>
        <div class="w-full max-w-md space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} class="h-10 w-full" />
          ))}
        </div>
      </Example>
      <Heading id="rtl">RTL</Heading>
      <Example code={'<div dir="rtl"><Skeleton class="h-4 w-40" /></div>'}>
        <div dir="rtl" class="w-full max-w-md space-y-3">
          <Skeleton class="h-4 w-40" />
          <Skeleton class="h-4 w-24" />
        </div>
      </Example>
    </DisplayPage>
  );
}

function TablePage() {
  const rows = [
    ["INV001", "Paid", "$250.00"],
    ["INV002", "Pending", "$150.00"],
    ["INV003", "Unpaid", "$350.00"],
  ] as const;
  const table = (
    <Table>
      <TableCaption>A list of your recent invoices.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead class="text-end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(([invoice, status, amount]) => (
          <TableRow key={invoice}>
            <TableCell class="font-medium">{invoice}</TableCell>
            <TableCell>{status}</TableCell>
            <TableCell class="text-end">{amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell class="text-end">$750.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
  return (
    <DisplayPage slug="table" title="Table" description="A responsive table component." preview={table}>
      <Usage slug="table" code={previewCode.table} />
      <Heading id="composition">Composition</Heading>
      <p class="pt-2 text-sm leading-6 text-muted-foreground">Use semantic table elements to structure headers, rows, cells, and captions.</p>
      <Heading id="footer">Footer</Heading>
      <Example code={"<TableFooter><TableRow><TableCell colSpan={2}>Total</TableCell><TableCell>$750.00</TableCell></TableRow></TableFooter>"}>{table}</Example>
      <Heading id="actions">Actions</Heading>
      <Example code={'<TableCell><Button variant="ghost" size="icon-sm" aria-label="Open invoice actions">…</Button></TableCell>'}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>
                <span class="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.slice(0, 2).map(([invoice, status]) => (
              <TableRow key={invoice}>
                <TableCell>{invoice}</TableCell>
                <TableCell>{status}</TableCell>
                <TableCell class="text-end">
                  <Button variant="ghost" size="sm">
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Example>
      <Heading id="data-table">Data Table</Heading>
      <Example code={"<Table>{rows.map(row => <TableRow key={row.id}>...</TableRow>)}</Table>"}>{table}</Example>
      <Heading id="rtl">RTL</Heading>
      <Example code={'<div dir="rtl"><Table>...</Table></div>'}>
        <div dir="rtl">{table}</div>
      </Example>
      <Api
        id="table"
        title="Table"
        description="The Table provides semantic, responsive tabular layout."
        rows={[
          ["children", "ComponentChildren", "-"],
          ["caption", "ComponentChildren", "-"],
          ["class", "string", "-"],
        ]}
      />
    </DisplayPage>
  );
}

export const displayComponentPages: Record<string, () => JSX.Element> = {
  alert: AlertPage,
  avatar: AvatarPage,
  badge: BadgePage,
  breadcrumb: BreadcrumbComponentPage,
  card: CardPage,
  chart: ChartPage,
  progress: ProgressPage,
  separator: SeparatorPage,
  skeleton: SkeletonPage,
  table: TablePage,
};
