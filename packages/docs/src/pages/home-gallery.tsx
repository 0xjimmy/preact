import {
  AccountAccess,
  Card,
  NotificationSettings,
  PowerUsage,
  Skeleton,
  VisitorAnalytics,
  ClaimableBalance,
  ContributionHistory,
  DistributeTrack,
  DividendIncome,
  NewMilestone,
  PayoutThreshold,
  PaymentsPreview,
  SavingsTargets,
} from "@0xjimmy/preact/ui";
import { homePowerReadings } from "./home-data";
import { ChatSample, PairingCodeSample, FormControlSamples, SidebarMenuSamples } from "./home-preview";

const grid =
  "relative mx-auto grid w-max grid-cols-[repeat(4,20rem)] items-start gap-4 p-4 [zoom:.53] md:w-full md:max-w-3xl md:grid-cols-2 md:gap-8 md:p-12 md:[zoom:1] lg:max-w-none lg:grid-cols-3 lg:gap-6 lg:p-6 min-[1400px]:grid-cols-4! xl:max-w-[1600px] min-[1900px]:max-w-[1948px]! min-[1900px]:grid-cols-5! min-[1900px]:gap-10! min-[1900px]:px-6!";
const cards =
  "[&_.landing-column>[data-slot=card]]:w-full [&_.landing-column>[data-slot=card]]:gap-5 [&_.landing-column>[data-slot=card]]:rounded-3xl [&_.landing-column>[data-slot=card]]:border [&_.landing-column>[data-slot=card]]:border-foreground/8 [&_.landing-column>[data-slot=card]]:py-5 max-md:[&_.landing-column>[data-slot=card]]:py-4 [&_.landing-column>[data-slot=card]]:shadow-none [&_.landing-column_[data-slot=card-header]]:px-5 [&_.landing-column_[data-slot=card-content]]:px-5 [&_.landing-column_[data-slot=card-footer]]:px-5 [&_[data-slot=card-title]:not(.text-5xl)]:text-base [&_[data-slot=card-title]]:font-medium [&_[data-slot=input]]:h-8 [&_[data-slot=input]]:rounded-full [&_[data-slot=input]]:border-transparent [&_[data-slot=input]]:bg-secondary [&_[data-slot=input]]:text-sm [&_[data-slot=input]]:shadow-none dark:[&_[data-slot=input]]:bg-secondary [&_[data-slot=card-footer]_[data-slot=button]]:rounded-full";

const railShapes = {
  controls: { height: "h-[296px]", widths: ["w-full", "w-1/2", "w-full", "w-3/4", "w-full"] },
  contributions: { height: "h-[480px]", widths: ["w-3/4", "w-1/2", "w-full", "w-full"] },
  balance: { height: "h-[367px]", widths: ["w-1/2", "w-2/3", "w-1/3", "w-full"] },
  dividends: { height: "h-[380px]", widths: ["w-3/4", "w-full", "w-3/4", "w-full"] },
  savings: { height: "h-[326px]", widths: ["w-3/4", "w-full", "w-full", "w-3/5"] },
  milestone: { height: "h-[176px]", widths: ["w-2/3", "w-1/3", "w-1/2", "w-full"] },
  payout: { height: "h-[228px]", widths: ["w-2/3", "w-1/2", "w-3/5", "w-1/3", "w-full"] },
  account: { height: "h-[184px]", widths: ["w-1/2", "w-1/3", "w-1/2", "w-full"] },
  pairing: { height: "h-[318px]", widths: ["w-2/3", "w-3/4", "w-1/2"] },
  transfer: { height: "h-[184px]", widths: ["w-2/3", "w-full", "w-1/3"] },
  payments: { height: "h-[276px]", widths: ["w-1/2", "w-full", "w-3/4", "w-full"] },
  distribute: { height: "h-[266px]", widths: ["w-1/3", "w-3/4", "w-full"] },
  analytics: { height: "h-52", widths: ["w-2/3", "w-1/3", "w-full"] },
} satisfies Readonly<Record<string, { height: string; widths: readonly string[] }>>;

const railCards = {
  start: [
    ["contributions", "balance", "dividends", "payout"],
    ["controls", "savings", "milestone", "payout", "account"],
  ],
  end: [
    ["milestone", "payout", "account", "pairing", "transfer", "payments", "distribute"],
    ["pairing", "transfer", "payments", "distribute", "analytics"],
  ],
} satisfies Readonly<Record<string, readonly (readonly (keyof typeof railShapes)[])[]>>;

function GalleryRail({ side }: { side: keyof typeof railCards }) {
  const position = side === "start" ? "end-[calc(50%+990px)]" : "start-[calc(50%+990px)]";
  return (
    <div
      aria-hidden="true"
      data-slot="gallery-rail"
      class={`pointer-events-none absolute top-12 hidden grid-cols-[repeat(2,20rem)] gap-10 opacity-40 min-[2200px]:grid ${position}`}
    >
      {railCards[side].map((column, columnIndex) => (
        <div key={columnIndex} class="flex flex-col gap-10">
          {column.map((card) => {
            const { height, widths } = railShapes[card];
            return (
              <Card key={card} class={`rounded-3xl border-foreground/8 p-5 shadow-none ${height}`}>
                {widths.map((width, index) => (
                  <Skeleton
                    key={index}
                    class={`animate-none! rounded-full bg-muted/70 dark:bg-secondary/50 ${width} ${index === 0 || index === widths.length - 1 ? "h-5" : "h-2.5"}`}
                  />
                ))}
              </Card>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function HomeExamples() {
  return (
    <section
      aria-label="Component previews"
      class="relative w-full overflow-x-auto bg-muted [contain-intrinsic-block-size:auto_66rem] [content-visibility:auto] md:overflow-clip dark:bg-background"
    >
      <div class="pointer-events-none absolute inset-x-0 top-0 hidden h-120 bg-linear-to-b from-background via-muted to-transparent md:block dark:md:hidden" />
      <GalleryRail side="start" />
      <GalleryRail side="end" />
      <div class={`${grid} ${cards} [--chart-1:oklch(.87_0_0)] [--chart-2:oklch(.556_0_0)] [--chart-3:oklch(.439_0_0)] [--chart-4:oklch(.371_0_0)] [--chart-5:oklch(.269_0_0)]`}>
        <div class="landing-column flex min-w-0 flex-col gap-4 md:gap-8 lg:gap-6 min-[1900px]:gap-10!">
          <FormControlSamples />
          <SidebarMenuSamples />
          <SavingsTargets />
        </div>
        <div class="landing-column flex min-w-0 flex-col gap-4 md:hidden lg:flex lg:gap-6 min-[1900px]:gap-10!">
          <ContributionHistory />
          <ClaimableBalance />
          <DividendIncome />
        </div>
        <div class="landing-column flex min-w-0 flex-col gap-4 md:hidden min-[1400px]:flex! lg:gap-6 min-[1900px]:gap-10!">
          <NewMilestone />
          <PayoutThreshold />
          <AccountAccess />
        </div>
        <div class="landing-column flex min-w-0 flex-col gap-4 md:gap-8 lg:gap-6 min-[1900px]:gap-10!">
          <PairingCodeSample />
          <ChatSample />
          <PaymentsPreview />
        </div>
        <div class="landing-column hidden min-w-0 flex-col gap-10 min-[1900px]:flex">
          <DistributeTrack />
          <VisitorAnalytics />
          <NotificationSettings />
          <PowerUsage readings={homePowerReadings} current={3.4} solar={1.2} />
        </div>
      </div>
      <div
        aria-hidden="true"
        data-slot="gallery-bottom-fade"
        class="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-48 bg-linear-to-t from-background via-muted/80 to-transparent lg:h-80 xl:h-64 dark:via-background/80"
      />
    </section>
  );
}
