import { batch, useComputed, useSignal, useSignalEffect } from "@preact/signals";

export function useFixtureReplay(total: number, interval: number) {
  const step = useSignal(total);
  const cycle = useSignal(0);
  const running = useComputed(() => step.value < total);
  useSignalEffect(() => {
    if (!running.value) return;
    const id = window.setInterval(() => { step.value = Math.min(total, step.peek() + 1); }, interval);
    return () => window.clearInterval(id);
  });
  const start = () => batch(() => { cycle.value = cycle.peek() + 1; step.value = 0; });
  return { step, cycle, running, start };
}
