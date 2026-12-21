import { useSignal } from "@preact/signals";
import {
  AiChat, PromptInput, type ChatMessage, AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger, Badge, Bookmark,
  Button, ButtonGroup, Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle, Checkbox,
  ChevronRight, ChevronUp, CircleArrowUp, Copy, DevicePairingCard, DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
  CardFooter, Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle, Info, InputGroup, InputGroupAddon, InputGroupInput,
  RadioGroup, RadioGroupItem,
  Search, Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, Switch, Terminal, Textarea, toast,
} from "@preact-shad/ui";

const shortButton = "h-8 rounded-full px-3! shadow-none max-md:h-7 max-md:px-2!";

export function FormControlSamples() {
  return (
    <Card aria-label="Component controls">
      <CardContent class="flex flex-col gap-6 max-md:gap-3.5">
        <div class="flex flex-wrap gap-2 max-md:gap-1.5">
          <Button type="button" class={shortButton} onClick={() => toast("Button selected")}>Button <ChevronRight aria-hidden="true" /></Button>
          <Button type="button" variant="secondary" class={shortButton} onClick={() => toast("Secondary selected")}>Secondary</Button>
          <Button type="button" variant="outline" class={shortButton} onClick={() => toast("Outline selected")}>Outline</Button>
        </div>
        <InputGroup class="h-8 rounded-full border-transparent bg-secondary max-md:h-7 dark:bg-secondary">
          <InputGroupInput aria-label="Preview name" placeholder="Name" />
          <InputGroupAddon align="inline-end"><Search aria-hidden="true" /></InputGroupAddon>
        </InputGroup>
        <Textarea aria-label="Preview message" placeholder="Message" class="min-h-16 resize-none rounded-2xl border-transparent bg-secondary px-3 max-md:min-h-12 dark:bg-secondary" />
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2"><Badge>Badge</Badge><Badge variant="secondary">Secondary</Badge><Badge variant="outline" class="hidden min-[2200px]:flex">Outline</Badge></div>
          <div class="flex items-center gap-2">
            <RadioGroup name="home-choice" aria-label="Fruit preference" defaultValue="apple" class="flex items-center">
              <RadioGroupItem value="apple" aria-label="Apple" />
              <RadioGroupItem value="banana" aria-label="Banana" />
            </RadioGroup>
            <Checkbox defaultChecked aria-label="Enable email alerts" class="dark:checked:bg-primary" />
            <Checkbox aria-label="Enable push alerts" class="hidden min-[2200px]:inline-flex" />
            <Switch defaultChecked aria-label="Enable compact notifications" class="min-[2200px]:hidden" />
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <AlertDialog>
            <AlertDialogTrigger variant="outline" class={shortButton}>Alert Dialog</AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Allow accessory to connect?</AlertDialogTitle>
                <AlertDialogDescription>Do you want to allow the USB accessory to connect to this device and your data?</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Don't allow</AlertDialogCancel>
                <AlertDialogAction>Allow</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <ButtonGroup aria-label="Example actions">
            <Button type="button" variant="outline" class={shortButton} onClick={() => toast("Button group selected")}>Button Group</Button>
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="Open quick actions" class="flex size-8 items-center justify-center rounded-e-full border text-foreground max-md:size-7 focus-visible:ring-2 focus-visible:ring-ring">
                <ChevronUp class="size-4" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" aria-label="Quick Actions" class="bottom-full mb-1 w-40">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
                  <DropdownMenuItem>Mute Conversation</DropdownMenuItem>
                  <DropdownMenuItem>Mark as Read</DropdownMenuItem>
                  <DropdownMenuItem>Block User</DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">Delete Conversation</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </ButtonGroup>
          <Switch defaultChecked aria-label="Enable advanced setting" class="hidden min-[2200px]:inline-flex" />
        </div>
      </CardContent>
    </Card>
  );
}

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

const chatTurns = [
  [
    "I'm building a chat for our app and the scroll behavior is driving me nuts. Every time the AI streams a reply, the whole thread jumps around.",
    "Turn on auto-scroll in Message Scroller. The viewport follows new text while the reader is at the bottom. It preserves their position if they scroll up.",
  ],
  [
    "What if the view jumps when someone sends a new message?",
    "Use a message item as a scroll anchor. The new turn starts in view, with part of the previous turn above it.",
  ],
  [
    "What if they scroll up to read an older answer?",
    "Keep their position. When a newer message is out of view, the scroll button can take them back to it.",
  ],
  [
    "Does this work with assistive technology?",
    "The transcript is a live log. A keyboard user can activate the scroll button when there are newer messages.",
  ],
] as const;

export function ChatSample() {
  const messages = useSignal<readonly ChatMessage[]>([]);
  const draft = useSignal<string>(chatTurns[0][0]);
  const count = messages.value.length / 2;
  const next = chatTurns[count];
  return (
    <Card class="h-140 min-h-0">
      <CardHeader class="border-b pb-4">
        <CardTitle>New Chat</CardTitle>
        <CardDescription>Try a local sample conversation.</CardDescription>
        <CardAction><Button type="button" size="icon-sm" variant="outline" class="rounded-full" aria-label="Reset conversation"
          onClick={() => { messages.value = []; draft.value = chatTurns[0][0]; }}><CircleArrowUp class="rotate-90" aria-hidden="true" /></Button></CardAction>
      </CardHeader>
      <CardContent class="min-h-0 flex-1 overflow-hidden">
        {count === 0 ? <Empty class="h-full border-0 p-0">
          <EmptyHeader>
            <EmptyMedia variant="icon"><Info aria-hidden="true" /></EmptyMedia>
            <EmptyTitle>Morning, shadcn!</EmptyTitle>
            <EmptyDescription>Press send to start the sample conversation.</EmptyDescription>
          </EmptyHeader>
        </Empty> : <AiChat messages={messages.value} label="Preview chat transcript" className="h-full min-h-0"
          scrollerClassName="h-full min-h-0 rounded-none border-0" showScrollButton />}
      </CardContent>
      <CardFooter class="[&>form]:w-full">
        <PromptInput draft={draft} disabled={next === undefined}
          placeholder={next === undefined ? "Reset the conversation to start again." : "Enter a sample prompt"}
          onSend={({ text, files }) => {
            if (!next) return;
            messages.value = [...messages.peek(),
              { id: `question-${count}`, role: "user", content: files.length === 0 ? text : `${text}\n${files.map(({ name }) => name).join(", ")}`.trim(), scrollAnchor: true },
              { id: `answer-${count}`, role: "assistant", content: next[1] },
            ];
            draft.value = chatTurns[count + 1]?.[0] ?? "";
          }} />
      </CardFooter>
    </Card>
  );
}
