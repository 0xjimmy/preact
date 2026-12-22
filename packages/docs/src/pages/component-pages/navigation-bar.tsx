import { NavigationBar, NavigationBarLink, Separator } from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { Preview, SectionHeading } from "../../site/page";
import { ComponentPageLayout } from "../component-page-layout";

const code = `import { NavigationBar, NavigationBarLink } from "@/components/ui/navigation-bar";

<NavigationBar aria-label="Main">
  <NavigationBarLink href="/">Home</NavigationBarLink>
  <NavigationBarLink href="/docs">Docs</NavigationBarLink>
</NavigationBar>`;

function NavigationBarExample({ dir }: { dir?: "rtl" }) {
  return (
    <NavigationBar dir={dir} aria-label="Example main navigation">
      <NavigationBarLink href="/">{dir === "rtl" ? "الرئيسية" : "Home"}</NavigationBarLink>
      <NavigationBarLink href="/docs">{dir === "rtl" ? "التوثيق" : "Docs"}</NavigationBarLink>
      <Separator orientation="vertical" class="mx-2 h-4!" />
      <NavigationBarLink href="/components">{dir === "rtl" ? "المكونات" : "Components"}</NavigationBarLink>
    </NavigationBar>
  );
}

export const navigationBarDoc: ComponentDoc = {
  slug: "navigation-bar",
  title: "Navigation Bar",
  category: "Navigation",
  description: "Arrange compact site links in a top navigation bar.",
  exportName: "NavigationBar",
  code,
  preview: () => <NavigationBarExample />,
};

export function NavigationBarComponentPage() {
  return (
    <ComponentPageLayout
      slug="navigation-bar"
      title="Navigation Bar"
      description={navigationBarDoc.description}
      preview={<NavigationBarExample />}
      previewCode={code}
      sections={["Installation", "Usage", "RTL"]}
    >
      <SectionHeading id="usage">Usage</SectionHeading>
      <p>
        Name the navigation region. Use a link for each destination and set <code>aria-current="page"</code> on the current link.
      </p>
      <SectionHeading id="rtl">RTL</SectionHeading>
      <Preview code={'<NavigationBar dir="rtl" aria-label="Navigation">…</NavigationBar>'}>
        <NavigationBarExample dir="rtl" />
      </Preview>
    </ComponentPageLayout>
  );
}
