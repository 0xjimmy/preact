import { useSignal } from "@preact/signals";
import {
  Bookmark, Card, ChevronRight, Copy, DevicePairingCard, Info, Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, Terminal,
} from "@0xjimmy/preact-ui-components";

const navGroups = [
  { title: "Overview", items: ["Analytics", "Transactions", "Investments", "Accounts", "Spending"], selection: "Analytics", placement: "max-md:col-start-1 max-md:row-start-2 xl:col-start-1 xl:row-start-2" },
  { title: "Planning", items: ["Documents", "Budget", "Reports", "Goals", "Calendar"], selection: "", placement: "max-md:col-start-1 max-md:row-start-1 xl:col-start-1 xl:row-start-1" },
  { title: "Support", items: ["Help Center", "Docs", "Contact Us", "Status", "Community"], selection: "", placement: "max-md:col-start-2 max-md:row-start-1 xl:col-start-2 xl:row-start-1" },
  { title: "Account", items: ["Profile", "Billing", "Notifications", "Security", "Appearance"], selection: "Billing", placement: "max-md:col-start-2 max-md:row-start-2 xl:col-start-2 xl:row-start-2" },
] as const;
const navIcons = [Info, Bookmark, Terminal, Copy, ChevronRight] as const;

function PreviewNav({ title, items, selection, placement }: (typeof navGroups)[number]) {
  const current = useSignal<(typeof navGroups)[number]["items"][number] | "">(selection);
  return (
    <Card class={`overflow-hidden rounded-3xl py-2 max-md:py-1 ${placement}`}>
      <SidebarProvider>
        <Sidebar aria-label={title} class="w-full border-0 bg-transparent sm:w-full">
          <SidebarContent class="gap-0 overflow-hidden px-2 py-0 text-foreground">
            <SidebarGroup>
              <SidebarGroupLabel class="px-2">{title}</SidebarGroupLabel>
              <SidebarMenu class="max-md:gap-0.5">{items.map((item, index) => {
                const Icon = navIcons[index];
                return <SidebarMenuItem key={item}>
                  <SidebarMenuButton type="button" aria-current={current.value === item ? "page" : undefined} class="h-8 rounded-full px-2 text-sm max-md:h-7"
                    onClick={() => { current.value = item; }}>
                    {Icon && <Icon class="size-3.5 text-muted-foreground" aria-hidden="true" />}{item}
                  </SidebarMenuButton>
                </SidebarMenuItem>;
              })}</SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </Card>
  );
}
export function SidebarMenuSamples() {
  return <div class="grid grid-cols-2 gap-4 max-md:gap-4 lg:gap-6">{navGroups.map((group) => <PreviewNav key={group.title} {...group} />)}</div>;
}

export const pairingMatrix = [
  "111111100101101111111", "100000101001001000001", "101110101111101011101", "101110100100001011101",
  "101110101010101011101", "100000100111001000001", "111111101010101111111", "000000001101000000000",
  "101011111001111010110", "010100001110010101001", "111010111011101111010", "001101000101000010101",
  "110111101111010111011", "000000001001010001010", "111111101101111101001", "100000100010001001111",
  "101110101011101110100", "101110100110100010011", "101110101000111101110", "100000101101000011001",
  "111111101011101101111",
] as const;
export function PairingCodeSample() {
  return <DevicePairingCard rows={pairingMatrix} codeLabel="Example device pairing code"
    title="Scan to connect your mobile device"
    description="This example shows the Ledger mobile pairing screen. The code does not link a device." />;
}
