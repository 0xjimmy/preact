import {
  CodeBlock,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuDisclosure,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { Preview, SectionHeading } from "../../site/page";
import { ComponentPageLayout } from "../component-page-layout";

function NavigationExample({ dir }: { dir?: "ltr" | "rtl" }) {
  return (
    <NavigationMenu dir={dir} class="min-h-28" aria-label="Project navigation">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuLink href="/">Home</NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuDisclosure>
            <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="/docs">Introduction</NavigationMenuLink>
              <NavigationMenuLink href="/components/installation">Installation</NavigationMenuLink>
              <NavigationMenuLink href="/components/theming">Theming</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuDisclosure>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/components">Components</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

const code = `<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuDisclosure>
        <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
        <NavigationMenuContent>
          <NavigationMenuLink href="/docs">Introduction</NavigationMenuLink>
        </NavigationMenuContent>
      </NavigationMenuDisclosure>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>`;
export const navigationMenuDoc: ComponentDoc = {
  slug: "navigation-menu",
  title: "Navigation Menu",
  category: "Navigation",
  description: "A list of site links with optional groups.",
  exportName: "NavigationMenu",
  preview: () => <NavigationExample />,
  code,
};
export function NavigationMenuComponentPage() {
  return (
    <ComponentPageLayout
      slug="navigation-menu"
      title="Navigation Menu"
      description={navigationMenuDoc.description}
      sections={["Installation", "Usage", "Composition", "Link Component", "Keyboard", "RTL", "API Reference"]}
      previewCode={code}
      preview={<NavigationExample />}
    >
      <SectionHeading id="usage">Usage</SectionHeading>
      <p>Use a link to navigate directly. Use a disclosure with a trigger and content to reveal related links.</p>
      <SectionHeading id="composition">Composition</SectionHeading>
      <CodeBlock code={code} />
      <SectionHeading id="link-component">Link Component</SectionHeading>
      <p>
        Use a native anchor with an <code>href</code>. The docs automatically prepare public page links on hover when the browser supports prefetch.
      </p>
      <SectionHeading id="keyboard">Keyboard</SectionHeading>
      <p>Use the arrow keys to move between top-level entries. Press Escape to close an open group and return to its trigger.</p>
      <SectionHeading id="rtl">RTL</SectionHeading>
      <Preview code={'<NavigationMenu dir="rtl">…</NavigationMenu>'}>
        <NavigationExample dir="rtl" />
      </Preview>
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <p>The menu accepts native navigation attributes. The disclosure accepts native details attributes. The links accept anchor attributes.</p>
    </ComponentPageLayout>
  );
}
