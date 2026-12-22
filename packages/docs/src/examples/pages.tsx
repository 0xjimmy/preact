import { Hono } from "hono";
import { html, island, IslandClicks, page, staticRoute, type Activation } from "@0xjimmy/preact/framework";
import { cacheBypassReason, createCache } from "@0xjimmy/preact/cache";
import Counter from "../../../starter/src/counter";
import { Article } from "./article";
import Editor from "./editor";
import { Search } from "./search";
import { api, search } from "./search-api";

const Count = island("counter", Counter);
const Edit = island("editor", Editor);
const modes: Activation[] = ["interaction", "visible", "load", "idle", "hover", "focus", { media: "(min-width: 30rem)" }];

export function examples(assets: { exampleStyle: string; interactive: string; search: string }, refresh: (request: Request) => Response | Promise<Response>) {
  const styles = [assets.exampleStyle];
  const interactive = { styles, head: <IslandClicks />, script: assets.interactive };
  const cache = createCache({ version: "example-1" });
  const policy = { revalidate: 10, stale: 15, staleIfError: 60, tags: ["example"] };
  const app = new Hono();
  // Cloudflare uses the HTTP policy at the edge. The standalone preview owns its memory store.
  const local = cache.response(policy, refresh);
  app.use("/cached/:item", async (c, next) => {
    const edge = "cf" in c.req.raw;
    if (edge) await next();
    else await local(c, next);
    // The local store sets Age on reuse, including hits in the first second. Only the edge knows its own status.
    const directives = c.res.headers.get("CDN-Cache-Control");
    if (!directives) return;
    const age = c.res.headers.get("Age");
    const metrics = ['policy;desc="' + directives + '"'];
    if (!edge) {
      const status = age === null ? "Miss" : Number(age) < policy.revalidate ? "Hit" : "Stale";
      metrics.push('cache;desc="' + status + '"');
      if (age !== null) metrics.push('age;desc="' + age + '"');
    }
    c.header("Server-Timing", metrics.join(", "));
  });
  return app
    .route("/", api)
    .get(
      "/article",
      page({ title: "Workspace", description: "See how the browser selects a responsive image and opens a disclosure without JavaScript.", styles, prerender: true }, () => (
        <Article />
      )),
    )
    .get(
      "/cached/:item",
      page<"/cached/:item">(
        {
          title: "On-demand generation",
          description: "Compare the generation time and cache status for two paths with independent cache entries.",
          styles,
          cache: policy,
          prerender: { params: () => [], fallback: "generate" },
        },
        (c) => {
          const item = c.req.param("item");
          if (!["one", "two"].includes(item)) return c.notFound();
          const bypass = cacheBypassReason(c.req.raw);
          const time = new Date().toISOString();
          return (
            <main>
              <h1>Cached page {item}</h1>
              <p>
                Generated at <time dateTime={time}>{time}</time>
              </p>
              {bypass ? (
                <p data-cache-bypass>
                  <strong>Page cache bypassed.</strong>{" "}
                  {bypass === "cookie"
                    ? "This request includes a cookie. Try a private window."
                    : bypass === "request-policy"
                      ? "The browser requested a fresh page. Turn off Disable cache and use Read again."
                      : "This request cannot use a shared response."}
                </p>
              ) : (
                <p>Use Read again within {policy.revalidate} seconds. The server reuses the generated page.</p>
              )}
              <a href={"/examples/cached/" + item}>Read again</a>
              {" · "}
              <a href={"/examples/cached/" + (item === "one" ? "two" : "one")}>Other page</a>
              <p>
                <a href="/examples/data">Compare the data cache</a>
              </p>
            </main>
          );
        },
      ),
    )
    .get(
      "/data",
      page({ title: "Public data cache", description: "Reload the page to compare a fresh document with cached public data.", styles }, async () => {
        // This value is public. It has no inputs from the request or the user's session.
        const time = await cache.data("public-clock", { revalidate: 10 }, async () => new Date().toISOString());
        const now = new Date().toISOString();
        return (
          <main>
            <h1>Public data cache</h1>
            <p>
              Cached for 10 seconds <time dateTime={time}>{time}</time>
            </p>
            <p>
              Rendered for this request <time dateTime={now}>{now}</time>
            </p>
            <a href="/examples/data">Read again</a>
            {" · "}
            <a href="/examples/cached/one">Page cache</a>
          </main>
        );
      }),
    )
    .get(
      "/islands",
      page(
        { ...interactive, title: "Independent counters", description: "Compare activation on load, on interaction and on request in separate Preact islands.", prerender: true },
        () => (
          <main>
            <h1>Independent counters</h1>
            <p id="article">Each button changes one number.</p>
            {modes.map((when, index) => {
              const label = typeof when === "string" ? when : "media";
              return (
                <section key={label}>
                  <h2>{label}</h2>
                  <Count when={when} props={{ id: "count-" + label, initial: index * 10 }} />
                </section>
              );
            })}
            <h2>Browser only</h2>
            <Count clientOnly when="load" fallback={<p>Enable JavaScript to use this counter.</p>} props={{ id: "client", initial: 2 }} />
            <h2>Manual activation</h2>
            <p>Change the draft, then activate the editor. The field keeps your text.</p>
            <Edit when="manual" props={{ initial: "First draft" }} />
            <button id="activate" type="button">
              Activate editor
            </button>
          </main>
        ),
      ),
    )
    .get("/articles/:slug", staticRoute({ params: () => [{ slug: "one" }, { slug: "two" }] }), (c) => {
      const slug = c.req.param("slug");
      const other = slug === "one" ? "two" : "one";
      const title = "Article " + slug;
      return html(
        c,
        <>
          <header>
            <label>
              Reading note <input name="note" />
            </label>
          </header>
          <main>
            <h1>{title}</h1>
            <p>Type a note. Follow the link and check that your note stays in the header.</p>
            <Count props={{ id: "article-count", initial: slug === "one" ? 0 : 10 }} />
            <a href={"/examples/articles/" + other} data-prefetch="intent" data-navigate>
              Read article {other}
            </a>
          </main>
        </>,
        { ...interactive, title, description: title + " shows how to keep a reading note across page changes." },
      );
    })
    .get(
      "/search",
      page(
        {
          title: "Hydrated search",
          description: "Search the guides with a server-rendered form that also works without JavaScript.",
          styles,
          script: assets.search,
          prerender: true,
        },
        () => (
          <div id="search">
            <Search />
          </div>
        ),
      ),
    )
    .get(
      "/client",
      page(
        { title: "Client search", description: "Mount a search form in the browser or follow the link to its HTML version.", styles, script: assets.search, prerender: true },
        () => (
          <>
            <div id="search" data-client-only />
            <noscript>
              <a href="/examples/search">Use the HTML form</a>
            </noscript>
          </>
        ),
      ),
    )
    .get("/results", (c) => {
      const q = c.req.query("q")?.slice(0, 60) ?? "";
      return html(
        c,
        <main>
          <h1>Search results</h1>
          <p>{search(q).join(", ") || "No matches"}</p>
          <a href="/examples/search">Search again</a>
        </main>,
        { styles, title: "Search results", description: "Read matching topics from the framework guides and start another search." },
      );
    });
}
