import { distribution } from "./config";
import { mainLinks, sectionFor } from "./navigation";
import icon from "../../.generated/icon.json";
import { useSignal, type ReadonlySignal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef } from "preact/hooks";
import { usePath } from "./location";
import {
  Button,
  CommandDialog,
  CommandEmpty,
  CommandInput,
  CommandList,
  Menu,
  NavigationBar,
  NavigationBarLink,
  Separator,
  Moon,
  Search,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Sun,
  theme,
} from "@0xjimmy/preact-ui-components";
import { SearchResults } from "./search";
import { SidebarNav } from "./sidebar";

export function ThemeToggle() {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      class="size-8"
      aria-label="Toggle light or dark theme"
      onClick={() => {
        theme.value = document.documentElement.classList.contains("dark") ? "light" : "dark";
      }}
    >
      <Moon class="dark:hidden" />
      <Sun class="hidden dark:block" />
    </Button>
  );
}

// Mount each dialog on demand. Keep the native dialog for focus return, but release its list on close.
function WhenOpen({ open, keep, children }: { open: ReadonlySignal<boolean>; keep?: boolean; children: ComponentChildren }) {
  const mounted = useRef(false);
  if (mounted.current || open.value) {
    mounted.current = !!keep;
    return children;
  }
  return null;
}

export function Header() {
  const path = usePath();
  const active = sectionFor(path) ?? path;
  const searchOpen = useSignal(false);
  const menuOpen = useSignal(false);
  // An early shortcut can start hydration in the capture phase. Subscribe before the key reaches window.
  useLayoutEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchOpen.value = !searchOpen.peek();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);
  return (
    <header class="sticky top-0 z-50 w-full bg-background shadow-[0_1px_var(--border)]" data-slot="site-header">
      <div class="flex h-14 items-center gap-2 px-4 sm:h-16 md:px-6">
        <a
          class="me-1 inline-flex shrink-0 items-center gap-2 rounded-md font-semibold tracking-tight focus-visible:ring-2 xl:me-4"
          href="/"
          aria-label="Preact home"
          aria-current={path === "/" ? "page" : undefined}
        >
          <img width={26} height={26} src={icon} class="dark:invert" alt="" />
          <span>Preact</span>
        </a>
        <Sheet open={menuOpen}>
          <SheetTrigger variant="ghost" class="h-9 gap-2 px-2 text-base lg:hidden" aria-label="Open navigation">
            <Menu aria-hidden="true" /> Menu
          </SheetTrigger>
          <WhenOpen open={menuOpen} keep>
            <SheetContent side="left" class="w-72 p-4">
              <SheetHeader class="px-2 pb-2">
                <SheetTitle>Navigation</SheetTitle>
              </SheetHeader>
              <Button
                type="button"
                variant="outline"
                class="mx-2 mb-3 justify-start sm:hidden"
                onClick={() => {
                  menuOpen.value = false;
                  searchOpen.value = true;
                }}
              >
                <Search aria-hidden="true" /> Search documentation
              </Button>
              <WhenOpen open={menuOpen}>
                <SidebarNav onNavigate={() => (menuOpen.value = false)} />
              </WhenOpen>
            </SheetContent>
          </WhenOpen>
        </Sheet>

        <NavigationBar aria-label="Main" class="hidden lg:flex">
          {mainLinks.map(([label, href]) => (
            <NavigationBarLink
              key={href}
              href={href}
              class={active === href ? "bg-muted" : "text-muted-foreground"}
              aria-current={active === href ? (path === href ? "page" : "location") : undefined}
            >
              {label}
            </NavigationBarLink>
          ))}
        </NavigationBar>

        <div class="ms-auto flex items-center gap-1 sm:gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Search documentation"
            class="hidden size-8 shrink-0 justify-center sm:inline-flex rounded-lg border-none bg-muted p-0 font-medium text-foreground shadow-none hover:bg-muted/50 sm:w-48 sm:justify-start sm:ps-3 lg:w-40 xl:w-56 dark:bg-card"
            onClick={() => (searchOpen.value = true)}
          >
            <Search aria-hidden="true" class="size-3.5 text-muted-foreground" />
            <span class="hidden sm:inline">Search docs</span>
            <kbd class="ms-auto hidden pe-1 text-[11px] text-muted-foreground xl:inline">Ctrl K</kbd>
          </Button>
          <Separator orientation="vertical" class="mx-1 hidden h-4! sm:block" />
          {distribution.repository && (
            <a
              href={distribution.repository}
              target="_blank"
              rel="noreferrer"
              class="inline-flex h-8 w-8 shrink-0 items-center justify-center gap-1 rounded-md px-2 text-xs font-medium hover:bg-accent sm:w-[71px]"
              aria-label="Project repository"
            >
              <svg viewBox="0 0 24 24" class="size-4" fill="currentColor" aria-hidden="true">
                <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3Z" />
              </svg>
              <span class="hidden sm:inline">GitHub</span>
            </a>
          )}
          {distribution.repository && <Separator orientation="vertical" class="mx-0.5 h-4! sm:mx-0" />}
          <ThemeToggle />
        </div>
      </div>

      <WhenOpen open={searchOpen} keep>
        <CommandDialog open={searchOpen} title="Search documentation" description="Find a guide, component or tool">
          <CommandInput aria-label="Search documentation" placeholder="Search documentation..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <WhenOpen open={searchOpen}>
              <SearchResults
                onSelect={(href) => {
                  searchOpen.value = false;
                  location.assign(href);
                }}
              />
            </WhenOpen>
          </CommandList>
        </CommandDialog>
      </WhenOpen>
    </header>
  );
}
