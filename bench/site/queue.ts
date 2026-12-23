// Each worker owns one browser. Keep all samples for a page and device together.
export async function runQueue<T, W>(jobs: T[], workers: W[], check: (worker: W, job: T) => Promise<void>, save: () => Promise<void>) {
  const queue = jobs.values();
  let writing = Promise.resolve();
  let stopped = false;
  const results = await Promise.allSettled(
    workers.map(async (worker) => {
      try {
        for (const job of queue) {
          if (stopped) break;
          await check(worker, job);
          // Only one writer can replace the offline report at a time.
          writing = writing.then(save);
          await writing;
        }
      } catch (error) {
        stopped = true;
        throw error;
      }
    }),
  );
  for (const result of results) if (result.status === "rejected") throw result.reason;
}
