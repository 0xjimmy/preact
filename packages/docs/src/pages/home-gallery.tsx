import {
  BuyInvestment,
  ClaimableBalance,
  DistributeTrack,
  NewMilestone,
  NotificationSettings,
  PaymentsPreview,
  PayoutThreshold,
  PowerUsage,
  SavingsTargets,
} from "@0xjimmy/preact/ui";
import { homePowerReadings } from "./home-data";

const column = "flex min-w-0 flex-col gap-4 lg:gap-6";
const cards =
  "[&_[data-slot=card]]:w-full [&_[data-slot=card]]:gap-5 [&_[data-slot=card]]:rounded-2xl [&_[data-slot=card]]:border [&_[data-slot=card]]:border-foreground/10 [&_[data-slot=card]]:shadow-none";

export default function HomeExamples() {
  return (
    <div
      data-slot="landing-preview"
      inert
      class="relative mx-auto max-h-[42rem] max-w-[110rem] scroll-mt-14 overflow-clip bg-linear-to-b from-background via-muted/60 to-background [contain-intrinsic-block-size:auto_42rem] [content-visibility:auto] sm:scroll-mt-16"
    >
      <div
        class={`grid grid-cols-[repeat(3,min(19rem,73vw))] justify-center gap-3 pt-1 [mask-image:linear-gradient(to_right,transparent,black_11%,black_89%,transparent)] lg:grid-cols-[repeat(5,21rem)] lg:gap-6 lg:[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] ${cards}`}
      >
        <div class={`${column} pt-16 max-lg:hidden`}>
          <PaymentsPreview />
          <DistributeTrack />
        </div>
        <div class={`${column} pt-8`}>
          <ClaimableBalance />
          <NewMilestone />
        </div>
        <div class={column} data-slot="landing-center">
          <PowerUsage readings={homePowerReadings} current={3.4} solar={1.2} />
          <NotificationSettings />
        </div>
        <div class={`${column} pt-12`}>
          <PayoutThreshold />
          <SavingsTargets />
        </div>
        <div class={`${column} pt-20 max-lg:hidden`}>
          <BuyInvestment />
        </div>
      </div>
      <div class="absolute inset-x-0 bottom-0 h-36 bg-linear-to-t from-background to-transparent" />
    </div>
  );
}
