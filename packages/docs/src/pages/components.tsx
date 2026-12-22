import { distribution } from "../site/config";
import { CatalogPage } from "./catalog";
import { powerUsagePages } from "./component-pages/power-usage";
import { BlockPreviewPage } from "./component-pages/block-preview";
import { PresetPickerPage } from "./component-pages/preset-picker";
import { designerControlsPages } from "./component-pages/designer-controls";
import { PortfolioPreviewPage } from "./component-pages/portfolio-preview";
import { NavigationBarComponentPage } from "./component-pages/navigation-bar";
import { DirectionComponentPage } from "./component-pages/direction";
import { expandedPrerequisitePages } from "./component-pages/prerequisite-details";
import { ContextMenuComponentPage, MenubarComponentPage } from "./component-pages/menu-family";
import { DocsControlsPage } from "./component-pages/docs-controls";
import { choiceOverlayPages } from "./component-pages/combobox-drawer";
import { NavigationMenuComponentPage } from "./component-pages/navigation-menu";
import { QuestionnaireComponentPage } from "./component-pages/questionnaire";
import { MessageScrollerComponentPage } from "./component-pages/message-scroller";
import { SidebarComponentPage } from "./component-pages/sidebar";
import { scrollDisplayPages } from "./component-pages/scroll-display";
import { dateComponentPages } from "./component-pages/dates";
import { DataTablePage } from "./component-pages/data-table";
import { TracePage } from "./component-pages/trace";
import { AttachmentComponentPage, BubbleComponentPage, MessageComponentPage } from "./component-pages/conversation";
import { browserControlComponentPages } from "./component-pages/browser-controls";
import { compactComponentPages } from "./component-pages/compact";
import { MarkerComponentPage } from "./component-pages/marker";
import { nativeDisplayPages } from "./component-pages/native-display";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  AlertTriangle,
  Button,
  ButtonGroup,
  CheckCircle,
  CircleArrowUp,
  CodeBlock,
  GitBranch,
  GitFork,
  Info,
  Loader,
  MoveUp,
  NativeSelect,
  buttonVariants,
} from "@0xjimmy/preact-ui-components";
import { useSignal } from "@preact/signals";
import type { JSX } from "preact";
import { CatalogLinks, ApiSection, ComponentPageActions as PageActions, OnThisPage, PagePagination } from "./component-page-layout";
import { DOCS, docCode, getDoc } from "../docs/registry";
import { Installation, Page, PageHeader, Preview, SectionHeading } from "../site/page";
import { ToggleComponentPage } from "./component-pages/prerequisites";
import { displayComponentPages } from "./component-pages/display";
import { formComponentPages } from "./component-pages/forms";
import { interactionComponentPages } from "./component-pages/interaction";
import { CodeBlockComponentPage } from "./component-pages/code-block";
import { NotFoundPage } from "./docs";

const componentDetailPages: Record<string, () => JSX.Element> = {
  ...nativeDisplayPages,
  ...compactComponentPages,
  ...browserControlComponentPages,
  ...dateComponentPages,
  ...scrollDisplayPages,
  ...choiceOverlayPages,
  marker: MarkerComponentPage,
  attachment: AttachmentComponentPage,
  bubble: BubbleComponentPage,
  message: MessageComponentPage,
  trace: TracePage,
  "data-table": DataTablePage,
  sidebar: SidebarComponentPage,
  direction: DirectionComponentPage,
  "navigation-menu": NavigationMenuComponentPage,
  "navigation-bar": NavigationBarComponentPage,
  "portfolio-preview": PortfolioPreviewPage,
  ...designerControlsPages,
  ...powerUsagePages,
  "preset-picker": PresetPickerPage,
  "block-preview": BlockPreviewPage,
  "docs-controls": DocsControlsPage,
  "context-menu": ContextMenuComponentPage,
  menubar: MenubarComponentPage,
  questionnaire: QuestionnaireComponentPage,
  "message-scroller": MessageScrollerComponentPage,
  ...displayComponentPages,
  ...formComponentPages,
  ...interactionComponentPages,
  ...expandedPrerequisitePages,
  "code-block": CodeBlockComponentPage,
};

export function ComponentsIndexPage() {
  return <CatalogPage entries={DOCS} family="components" />;
}

const links = { entries: DOCS, path: "/docs/components", prefix: "" };

export function ComponentPage({ slug }: { slug: string }) {
  return (
    <CatalogLinks.Provider value={links}>
      <Detail slug={slug} />
    </CatalogLinks.Provider>
  );
}

function Detail({ slug }: { slug: string }) {
  const doc = getDoc(slug);
  if (doc === undefined) return <NotFoundPage />;
  if (slug === "alert") return <AlertComponentPage />;
  const DetailPage = componentDetailPages[slug];
  if (DetailPage !== undefined) return <DetailPage />;
  if (slug === "button") return <ButtonComponentPage />;
  if (slug === "toggle") return <ToggleComponentPage />;
  const Example = doc.preview;
  const code = docCode(doc);
  return (
    <Page class="max-w-6xl pt-12">
      <div class="grid grid-cols-1 gap-10 min-[900px]:grid-cols-[minmax(0,1fr)_160px] min-[900px]:gap-9 xl:grid-cols-[640px_240px] xl:gap-36 xl:px-0 xl:pl-18 xl:pr-14 2xl:pl-20">
        <article class="min-w-0">
          <div class="relative">
            <PageHeader title={doc.title} description={doc.description} />
            <PageActions slug={doc.slug} />
          </div>
          <Preview code={code} minHeight="min-h-72" className="mb-12">
            <Example />
          </Preview>

          <SectionHeading id="installation">Installation</SectionHeading>
          <div class="pt-3">
            <Installation slug={doc.slug} />
          </div>

          <SectionHeading id="usage">Usage</SectionHeading>
          <div class="flex flex-col gap-3 pt-3">
            <CodeBlock variant="muted" code={`import { ${doc.exportName} } from "@/components/ui/${doc.slug}";`} />
            <CodeBlock variant="muted" code={code} />
          </div>

          <SectionHeading id="api-reference">API Reference</SectionHeading>
          <p class="pt-3 text-base leading-6 text-muted-foreground">
            Props follow the native HTML element for each part and add a small set of variants. Every stateful prop accepts a value or a signal. Read the source at{" "}
            <code class="rounded bg-muted px-1 wrap-anywhere">packages/ui/src/components/ui/{doc.slug}.tsx</code>.
          </p>
          <PagePagination slug={doc.slug} />
        </article>
        <OnThisPage sections={["Installation", "Usage", "API Reference"]} />
      </div>
    </Page>
  );
}

const ALERT_SECTIONS = [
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
] as const;

function AlertComponentPage() {
  const arabic = useSignal(true);
  const code = `import { CheckCircle, Info } from "${distribution.packageName}";\nimport {\n  Alert,\n  AlertDescription,\n  AlertTitle,\n} from "@/components/ui/alert";\n\nexport function AlertDemo() {\n  return (\n    <>\n      <Alert>\n        <CheckCircle />\n        <AlertTitle>Payment successful</AlertTitle>\n        <AlertDescription>Your payment of $29.99 has been processed.</AlertDescription>\n      </Alert>\n      <Alert>\n        <Info />\n        <AlertTitle>New feature available</AlertTitle>\n        <AlertDescription>We've added dark mode support.</AlertDescription>\n      </Alert>\n    </>\n  );\n}`;
  const basicCode = `import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";\nimport { CheckCircle } from "${distribution.packageName}";\n\n<Alert>\n  <CheckCircle class="text-emerald-500" />\n  <AlertTitle>Account updated successfully</AlertTitle>\n  <AlertDescription>Your profile information has been saved.</AlertDescription>\n</Alert>`;
  const destructiveCode = `<Alert variant="destructive">\n  <Info />\n  <AlertTitle>Payment failed</AlertTitle>\n  <AlertDescription>Your payment could not be processed. Please check your payment method and try again.</AlertDescription>\n</Alert>`;
  const actionCode = `<Alert>\n  <AlertTitle>Dark mode is now available</AlertTitle>\n  <AlertDescription>Enable it under your profile settings to get started.</AlertDescription>\n  <AlertAction><Button size="xs">Enable</Button></AlertAction>\n</Alert>`;
  const colorsCode = `<Alert class="border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50">\n  <AlertTriangle />\n  <AlertTitle>Your subscription will expire in 3 days.</AlertTitle>\n  <AlertDescription>Renew now to avoid service interruption or upgrade to a paid plan to continue using the service.</AlertDescription>\n</Alert>`;
  const rtlCode = `<div dir="rtl">\n  <Alert>\n    <CheckCircle />\n    <AlertTitle>تم الدفع بنجاح</AlertTitle>\n    <AlertDescription>تمت معالجة دفعتك البالغة 29.99 دولارًا. تم إرسال إيصال إلى عنوان بريدك الإلكتروني.</AlertDescription>\n  </Alert>\n</div>`;
  return (
    <Page class="max-w-6xl pt-12">
      <div class="grid grid-cols-1 gap-10 min-[900px]:grid-cols-[minmax(0,640px)_160px] min-[900px]:gap-9 xl:grid-cols-[640px_240px] xl:gap-36 xl:px-0 xl:pl-18 xl:pr-14 2xl:pl-20">
        <article class="min-w-0">
          <div class="relative">
            <PageHeader title="Alert" description="Displays a callout for user attention." />
            <PageActions slug="alert" />
          </div>
          <Preview code={code} minHeight="min-h-72" className="mb-12">
            <div class="flex w-full max-w-md flex-col gap-4">
              <Alert>
                <CheckCircle class="text-emerald-500" />
                <AlertTitle>Payment successful</AlertTitle>
                <AlertDescription>Your payment of $29.99 has been processed. A receipt has been sent to your email address.</AlertDescription>
              </Alert>
              <Alert>
                <Info />
                <AlertTitle>New feature available</AlertTitle>
                <AlertDescription>We've added dark mode support. You can enable it in your account settings.</AlertDescription>
              </Alert>
            </div>
          </Preview>

          <SectionHeading id="installation">Installation</SectionHeading>
          <div class="pt-3">
            <Installation slug="alert" />
          </div>
          <SectionHeading id="usage">Usage</SectionHeading>
          <div class="flex flex-col gap-3 pt-3">
            <CodeBlock variant="muted" code={'import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";'} />
            <CodeBlock variant="muted" code={code} />
          </div>
          <SectionHeading id="composition">Composition</SectionHeading>
          <p class="mt-4 text-sm leading-5 text-muted-foreground">Use the following composition to build an Alert:</p>
          <CodeBlock className="mt-4 mb-12" code={"Alert\n├── Icon\n├── AlertTitle\n├── AlertDescription\n└── AlertAction"} />
          <SectionHeading id="basic">Basic</SectionHeading>
          <p class="mt-4 text-sm leading-5 text-muted-foreground">A basic alert with an icon, title and description.</p>
          <Preview code={basicCode} minHeight="min-h-72" className="mt-4 mb-12">
            <div class="w-full max-w-md">
              <Alert>
                <CheckCircle class="text-emerald-500" />
                <AlertTitle>Account updated successfully</AlertTitle>
                <AlertDescription>Your profile information has been saved. Changes will be reflected immediately.</AlertDescription>
              </Alert>
            </div>
          </Preview>
          <SectionHeading id="destructive">Destructive</SectionHeading>
          <p class="mt-4 text-sm leading-5 text-muted-foreground">Use variant="destructive" to create a destructive alert.</p>
          <Preview code={destructiveCode} minHeight="min-h-72" className="mt-4 mb-12">
            <div class="w-full max-w-md">
              <Alert variant="destructive">
                <Info />
                <AlertTitle>Payment failed</AlertTitle>
                <AlertDescription>Your payment could not be processed. Please check your payment method and try again.</AlertDescription>
              </Alert>
            </div>
          </Preview>
          <SectionHeading id="action">Action</SectionHeading>
          <p class="mt-4 text-sm leading-5 text-muted-foreground">Use AlertAction to add a button or other action element to the alert.</p>
          <Preview code={actionCode} minHeight="min-h-72" className="mt-4 mb-12">
            <div class="w-full max-w-md">
              <Alert>
                <AlertTitle>Dark mode is now available</AlertTitle>
                <AlertDescription>Enable it under your profile settings to get started.</AlertDescription>
                <AlertAction>
                  <Button size="xs">Enable</Button>
                </AlertAction>
              </Alert>
            </div>
          </Preview>
          <SectionHeading id="custom-colors">Custom Colors</SectionHeading>
          <p class="mt-4 text-sm leading-5 text-muted-foreground">
            You can customize the alert colors by adding custom classes such as <code class="rounded bg-muted px-1">bg-amber-50 dark:bg-amber-950</code> to the{" "}
            <code class="rounded bg-muted px-1">Alert</code> component.
          </p>
          <Preview code={colorsCode} minHeight="min-h-72" className="mt-4 mb-12">
            <div class="w-full max-w-md">
              <Alert class="border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50">
                <AlertTriangle />
                <AlertTitle>Your subscription will expire in 3 days.</AlertTitle>
                <AlertDescription>Renew now to avoid service interruption or upgrade to a paid plan to continue using the service.</AlertDescription>
              </Alert>
            </div>
          </Preview>
          <SectionHeading id="rtl">RTL</SectionHeading>
          <p class="mt-4 text-sm leading-5 text-muted-foreground">
            Set <code>dir="rtl"</code> on the page or the parent element.
          </p>
          <Preview code={rtlCode} minHeight="min-h-72" className="mt-4 mb-12">
            <div class="flex w-full flex-col gap-4">
              <div class="flex items-center justify-end gap-2">
                <label class="sr-only" for="alert-language">
                  Language
                </label>
                <NativeSelect
                  id="alert-language"
                  class="h-8"
                  value={arabic.value ? "ar" : "en"}
                  onChange={(event) => {
                    arabic.value = event.currentTarget.value === "ar";
                  }}
                >
                  <option value="ar">Arabic (العربية)</option>
                  <option value="en">English</option>
                </NativeSelect>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    arabic.value = !arabic.value;
                  }}
                >
                  Toggle
                </Button>
              </div>
              <div dir={arabic.value ? "rtl" : "ltr"} class="mx-auto flex w-full max-w-md flex-col gap-3">
                <Alert>
                  <CheckCircle class="text-emerald-500" />
                  <AlertTitle>{arabic.value ? "تم الدفع بنجاح" : "Payment successful"}</AlertTitle>
                  <AlertDescription>
                    {arabic.value
                      ? "تمت معالجة دفعتك البالغة 29.99 دولارًا. تم إرسال إيصال إلى عنوان بريدك الإلكتروني."
                      : "Your payment of $29.99 has been processed. A receipt has been sent to your email address."}
                  </AlertDescription>
                </Alert>
                <Alert>
                  <Info />
                  <AlertTitle>{arabic.value ? "ميزة جديدة متاحة" : "New feature available"}</AlertTitle>
                  <AlertDescription>
                    {arabic.value ? "لقد أضفنا دعم الوضع الداكن. يمكنك تفعيله في إعدادات حسابك." : "We've added dark mode support. You can enable it in your account settings."}
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          </Preview>
          <SectionHeading id="api-reference">API Reference</SectionHeading>
          <ApiSection
            id="alert"
            title="Alert"
            description="The Alert component displays a callout for user attention."
            rows={[["variant", '"default" | "destructive"', '"default"']]}
          />
          <ApiSection id="alerttitle" title="AlertTitle" description="The AlertTitle component displays the title of the alert." rows={[["class", "string", "-"]]} />
          <ApiSection
            id="alertdescription"
            title="AlertDescription"
            description="The AlertDescription component displays the description or content of the alert."
            rows={[["class", "string", "-"]]}
          />
          <ApiSection
            id="alertaction"
            title="AlertAction"
            description="The AlertAction component displays an action element (like a button) positioned absolutely in the top-right corner of the alert."
            rows={[["class", "string", "-"]]}
          />
          <PagePagination slug="alert" />
        </article>
        <OnThisPage sections={ALERT_SECTIONS} />
      </div>
    </Page>
  );
}

const BUTTON_SECTIONS = [
  "Installation",
  "Usage",
  "Cursor",
  "Size",
  "Default",
  "Outline",
  "Secondary",
  "Ghost",
  "Destructive",
  "Link",
  "Icon",
  "With Icon",
  "Rounded",
  "Spinner",
  "Button Group",
  "As Link",
  "RTL",
  "API Reference",
  "Button",
] as const;
const BUTTON_VARIANTS = [
  ["default", "Default", "default", "ButtonDefault"],
  ["outline", "Outline", "outline", "ButtonOutline"],
  ["secondary", "Secondary", "secondary", "ButtonSecondary"],
  ["ghost", "Ghost", "ghost", "ButtonGhost"],
  ["destructive", "Destructive", "destructive", "ButtonDestructive"],
  ["link", "Link", "link", "ButtonLink"],
] as const;
function ButtonComponentPage() {
  const buttonCode = `import { Button } from "@/components/ui/button";\nimport { MoveUp } from "lucide-preact";\n\nexport function ButtonDemo() {\n  return (\n    <>\n      <Button variant="outline">Button</Button>\n      <Button variant="outline" size="icon" aria-label="Move up">\n        <MoveUp />\n      </Button>\n    </>\n  );\n}`;
  const sizeCode = `import { Button } from "@/components/ui/button";\n\nexport function ButtonSize() {\n  return (\n    <div class="flex items-center gap-2">\n      <Button size="xs">Extra Small</Button>\n      <Button size="sm">Small</Button>\n      <Button>Default</Button>\n      <Button size="lg">Large</Button>\n    </div>\n  );\n}`;
  const iconCode = `import { CircleArrowUp } from "lucide-preact";\nimport { Button } from "@/components/ui/button";\n\n<Button size="icon" aria-label="Move up"><CircleArrowUp /></Button>`;
  const withIconCode = `import { GitBranch, GitFork } from "lucide-preact";\nimport { Button } from "@/components/ui/button";\n\n<Button><GitBranch data-icon="inline-start" /> New Branch</Button>\n<Button variant="outline"><GitFork data-icon="inline-start" /> Fork</Button>`;
  const roundedCode = `import { MoveUp } from "lucide-preact";\nimport { Button } from "@/components/ui/button";\n\n<Button class="rounded-full">Get Started <MoveUp data-icon="inline-end" /></Button>`;
  const spinnerCode = `import { Button } from "@/components/ui/button";\nimport { Loader } from "lucide-preact";\n\n<Button disabled><Loader class="animate-spin" data-icon="inline-start" /> Generating</Button>\n<Button disabled><Loader class="animate-spin" data-icon="inline-start" /> Downloading</Button>`;
  const groupCode = `import { Button } from "@/components/ui/button";\nimport { ButtonGroup } from "@/components/ui/button-group";\n\n<ButtonGroup aria-label="Archive actions">\n  <Button>Archive</Button>\n  <Button variant="outline">Report</Button>\n  <Button variant="outline">Snooze</Button>\n</ButtonGroup>`;
  const asLinkCode = `import { buttonVariants } from "@/components/ui/button";\n\n<a class={buttonVariants({ variant: "outline" })} href="/blocks/login">Login</a>`;
  const rtlCode = `import { Button } from "@/components/ui/button";\nimport { Loader } from "lucide-preact";\n\n<div dir="rtl" class="flex flex-wrap gap-2">\n  <Button>زر</Button>\n  <Button variant="destructive">حذف</Button>\n  <Button variant="outline">إرسال</Button>\n  <Button disabled><Loader class="animate-spin" /> جاري التحميل</Button>\n</div>`;
  return (
    <Page class="max-w-6xl pt-12">
      <div class="grid grid-cols-1 gap-10 min-[900px]:grid-cols-[minmax(0,640px)_240px] min-[900px]:gap-9 xl:grid-cols-[640px_240px] xl:gap-36 xl:px-0 xl:pl-18 xl:pr-14 2xl:pl-20">
        <article class="min-w-0">
          <div class="relative">
            <PageHeader title="Button" description="Displays a button or a component that looks like a button." />
            <PageActions slug="button" />
          </div>
          <Preview code={buttonCode} minHeight="min-h-72" className="mb-12">
            <div class="flex items-center gap-2">
              <Button variant="outline">Button</Button>
              <Button variant="outline" size="icon" aria-label="Move up">
                <MoveUp />
              </Button>
            </div>
          </Preview>

          <SectionHeading id="installation">Installation</SectionHeading>
          <div class="pt-3">
            <Installation slug="button" />
          </div>

          <SectionHeading id="usage">Usage</SectionHeading>
          <div class="flex flex-col gap-3 pt-3">
            <CodeBlock variant="muted" code={'import { Button } from "@/components/ui/button"'} />
            <CodeBlock variant="muted" code={'<Button variant="outline">Button</Button>'} />
          </div>

          <SectionHeading id="cursor">Cursor</SectionHeading>
          <p class="pt-2 text-sm leading-6 text-muted-foreground">
            Tailwind v4 sets the default button cursor to <code>default</code>. Add this CSS to use a pointer cursor:
          </p>
          <CodeBlock className="mt-3 mb-12" label="globals.css" code={`button:not(:disabled),\n[role="button"]:not(:disabled) {\n  cursor: pointer;\n}`} />

          <SectionHeading id="size">Size</SectionHeading>
          <p class="pt-2 text-sm leading-6 text-muted-foreground">Use the size prop to change the size of the button.</p>
          <Preview code={sizeCode} minHeight="min-h-40" className="mt-4 mb-12">
            <div class="flex flex-wrap items-center gap-2">
              <Button size="xs">Extra Small</Button>
              <Button size="sm">Small</Button>
              <Button>Default</Button>
              <Button size="lg">Large</Button>
            </div>
          </Preview>

          {BUTTON_VARIANTS.map(([id, title, variant, exampleName]) => {
            const code = `import { Button } from "@/components/ui/button";\n\nexport function ${exampleName}() {\n  return <Button${variant === "default" ? "" : ` variant="${variant}"`}>${variant === "default" ? "Button" : title}</Button>;\n}`;
            return (
              <section key={id}>
                <SectionHeading id={id}>{title}</SectionHeading>
                <Preview code={code} minHeight="min-h-40" className="mt-4 mb-12">
                  <Button variant={variant}>{variant === "default" ? "Button" : title}</Button>
                </Preview>
              </section>
            );
          })}
          <SectionHeading id="icon">Icon</SectionHeading>
          <Preview code={iconCode} minHeight="min-h-40" className="mt-4 mb-12">
            <Button size="icon" aria-label="Move up">
              <CircleArrowUp />
            </Button>
          </Preview>
          <SectionHeading id="with-icon">With Icon</SectionHeading>
          <p class="pt-2 text-sm leading-6 text-muted-foreground">Use the inline-start and inline-end icon positions to keep button spacing consistent.</p>
          <Preview code={withIconCode} minHeight="min-h-40" className="mt-4 mb-12">
            <div class="flex flex-wrap gap-2">
              <Button>
                <GitBranch data-icon="inline-start" /> New Branch
              </Button>
              <Button variant="outline">
                <GitFork data-icon="inline-start" /> Fork
              </Button>
            </div>
          </Preview>
          <SectionHeading id="rounded">Rounded</SectionHeading>
          <p class="pt-2 text-sm leading-6 text-muted-foreground">Use the rounded-full class to make the button rounded.</p>
          <Preview code={roundedCode} minHeight="min-h-40" className="mt-4 mb-12">
            <Button class="rounded-full">
              Get Started <MoveUp data-icon="inline-end" />
            </Button>
          </Preview>
          <SectionHeading id="spinner">Spinner</SectionHeading>
          <p class="pt-2 text-sm leading-6 text-muted-foreground">Render a spinner inside the button to show a loading state.</p>
          <Preview code={spinnerCode} minHeight="min-h-40" className="mt-4 mb-12">
            <div class="flex flex-wrap gap-2">
              <Button disabled aria-busy="true">
                <Loader class="animate-spin" /> Generating
              </Button>
              <Button variant="outline" disabled aria-busy="true">
                <Loader class="animate-spin" /> Downloading
              </Button>
            </div>
          </Preview>
          <SectionHeading id="button-group">Button Group</SectionHeading>
          <p class="pt-2 text-sm leading-6 text-muted-foreground">Use a button group to join related actions.</p>
          <Preview code={groupCode} minHeight="min-h-40" className="mt-4 mb-12">
            <ButtonGroup aria-label="Archive actions">
              <Button>Archive</Button>
              <Button variant="outline">Report</Button>
              <Button variant="outline">Snooze</Button>
            </ButtonGroup>
          </Preview>
          <SectionHeading id="as-link">As Link</SectionHeading>
          <p class="pt-2 text-sm leading-6 text-muted-foreground">Use the buttonVariants helper to make a link look like a button.</p>
          <Preview code={asLinkCode} minHeight="min-h-40" className="mt-4 mb-12">
            <a href="/docs/components" class={buttonVariants({ variant: "outline" })}>
              Login
            </a>
          </Preview>
          <SectionHeading id="rtl">RTL</SectionHeading>
          <p class="pt-2 text-sm leading-6 text-muted-foreground">Button text and inline icons follow the text direction of their parent.</p>
          <Preview code={rtlCode} minHeight="min-h-40" className="mt-4 mb-12">
            <div dir="rtl" class="flex flex-wrap gap-2">
              <Button>زر</Button>
              <Button variant="destructive">حذف</Button>
              <Button variant="outline">إرسال</Button>
              <Button disabled>
                <Loader class="animate-spin" /> جاري التحميل
              </Button>
            </div>
          </Preview>
          <SectionHeading id="api-reference">API Reference</SectionHeading>
          <ApiSection
            id="button"
            title="Button"
            description="The Button component displays a button or a component that looks like a button."
            rows={[
              ["variant", '"default" | "outline" | "ghost" | "destructive" | "secondary" | "link"', '"default"'],
              ["size", '"default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg"', '"default"'],
            ]}
          />
          <PagePagination slug="button" />
        </article>

        <OnThisPage sections={BUTTON_SECTIONS} />
      </div>
    </Page>
  );
}
