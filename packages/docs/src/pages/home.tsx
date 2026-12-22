import {
  AccountAccess, Badge, Button, ChevronRight, ClaimableBalance, ContributionHistory, DistributeTrack, DividendIncome, NewMilestone, PayoutThreshold,
  PaymentsPreview, SavingsTargets,
} from "@0xjimmy/preact-ui-components";
import { HomeGallery } from "./home-gallery";

export function HomePage() {
  return (
    <div class="min-w-0">
      <section class="mx-auto flex w-full max-w-[1600px] flex-col items-center gap-2 px-8 py-8 pt-8 text-center sm:pt-6 md:px-6 md:pt-16 lg:pt-20 lg:pb-12 xl:gap-4">
        <Badge variant="secondary" class="bg-muted text-xs" asChild>
          <a href="/docs/ai-elements">Explore AI Elements <ChevronRight aria-hidden="true" /></a>
        </Badge>
        <h1 class="max-w-4xl text-3xl leading-[1.2] font-semibold tracking-tight text-balance text-primary lg:leading-[1.1] xl:text-5xl xl:tracking-tighter">
          The Foundation for your Design System
        </h1>
        <p class="max-w-4xl text-base text-balance text-foreground sm:text-lg">
          Composable, accessible components with thoughtful defaults. Build your own component library with code you can customize, extend, and make your own.
        </p>
        <div class="flex w-full items-center justify-center gap-2 pt-2">
          <Button asChild class="h-[35px] rounded-full px-3! shadow-none"><a href="/docs/installation">Get Started</a></Button>
          <Button asChild variant="secondary" class="rounded-full px-3! shadow-none"><a href="/docs/components">View Components</a></Button>
        </div>
      </section>
      <HomeGallery savings={<SavingsTargets />} contribution={<ContributionHistory />} balance={<ClaimableBalance />}
        dividends={<DividendIncome />} milestone={<NewMilestone />} payout={<PayoutThreshold />}
        account={<AccountAccess />} payments={<PaymentsPreview />} extra={<DistributeTrack />} />
    </div>
  );
}
