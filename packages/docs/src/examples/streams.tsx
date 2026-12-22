import { Hono } from "hono";
import { Deferred, page, progressive, stream } from "@0xjimmy/preact/framework";

function delay(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted();
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", cancel);
      resolve();
    }, ms);
    function cancel() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal.addEventListener("abort", cancel, { once: true });
  });
}

export function streams(assets: { exampleStyle: string; fragments: string }) {
  const styles = [assets.exampleStyle];
  const script = assets.fragments;
  return new Hono<{ Bindings: { FRAGMENT_KEY?: string } }>()
    .get("/stream", (c) =>
      stream(
        c,
        async function* (signal) {
          yield (
            <header>
              <h1>Ordered stream</h1>
              <p>Read this section while the next one loads.</p>
            </header>
          );
          await delay(600, signal);
          yield (
            <main>
              <p>Second section, after 600 ms.</p>
            </main>
          );
          await delay(300, signal);
          yield <footer>Last section, after 900 ms.</footer>;
        },
        {
          title: "Ordered stream",
          description: "Watch Hono send the header, body and footer in document order.",
          styles,
          timeout: 4000,
          fallback: <p>The request took too long. Reload to try again.</p>,
        },
      ),
    )
    .get("/progressive", (c) =>
      progressive(
        c,
        [
          {
            id: "summary",
            fallback: <h1>Today's report</h1>,
            render: async (signal) => {
              await delay(900, signal);
              return <h1>Today's report is complete</h1>;
            },
          },
          {
            id: "details",
            fallback: <p>Details are unavailable.</p>,
            render: async (signal) => {
              await delay(300, signal);
              if (c.req.query("fail")) throw new Error("Example failure");
              return <p>Details arrived before the summary.</p>;
            },
          },
        ],
        { title: "Progressive sections", description: "Read the summary and details as each section arrives from the server.", styles, script, timeout: 4000 },
      ),
    )
    .get(
      "/deferred",
      page(
        { title: "Deferred fragments", description: "Load the server time into a static article and keep the fallback for private content.", prerender: true, styles, script },
        () => (
          <main>
            <h1>Static article</h1>
            <p>This paragraph stays in the document.</p>
            <Deferred
              src="/examples/fragment/time"
              fallback={
                <p>
                  <a href="/examples/live">Check the time on the server</a>
                </p>
              }
            />
            <details>
              <summary>Check private content</summary>
              <Deferred src="/examples/fragment/private" fallback={<p>Sign in to view private content.</p>} />
            </details>
          </main>
        ),
      ),
    )
    .get("/fragment/time", (c) => {
      c.header("Cache-Control", "private, no-store");
      return c.html("<p>Server time " + new Date().toISOString() + "</p>");
    })
    .get("/fragment/private", (c) => {
      c.header("Cache-Control", "private, no-store");
      const key = c.env?.FRAGMENT_KEY;
      if (!key || c.req.header("Authorization") !== "Bearer " + key) return c.text("Sign in", 401);
      return c.html("<p>Private example</p>");
    });
}
