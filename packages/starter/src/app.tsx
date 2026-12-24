import { Hono } from "hono";
import { validator } from "hono/validator";
import { html, island, IslandClicks, page } from "../lib/preact/server";
import type { AssetMap } from "../lib/preact/build";
import type { entries } from "../build";
import Counter from "./counter";

const Count = island("counter", Counter);
const where = { selector_matches: "a[data-speculate]" };
const speculation = JSON.stringify({ prefetch: [{ where, eagerness: "moderate" }], prerender: [{ where, eagerness: "conservative" }] });

export default function createApp(assets: AssetMap<typeof entries>, base = "") {
  const styles = [assets.style];
  return new Hono()
    .get(
      "/",
      page(
        {
          title: "Preact and Hono",
          description: "Try a counter that starts on interaction and a form that works without JavaScript.",
          prerender: true,
          styles,
          head: (
            <>
              <IslandClicks />
              <script type="speculationrules" data-hover dangerouslySetInnerHTML={{ __html: speculation }} />
            </>
          ),
          script: assets.client,
        },
        () => (
          <main>
            <h1>Preact and Hono</h1>
            <p>This page was built with Bun. The counter starts when you use it.</p>
            <Count props={{ id: "total", initial: 0 }} when="interaction" />
            <p>
              <a href={base + "/about"} data-speculate>
                About this page
              </a>
            </p>
            <form method="post" action={base + "/hello"}>
              <label>
                Name <input name="name" required maxLength={60} autoComplete="given-name" />
              </label>{" "}
              <button type="submit">Say hello</button>
            </form>
          </main>
        ),
      ),
    )
    .get(
      "/about",
      page({ title: "About", description: "See a static page with no scripts and follow its link to a server-rendered clock.", styles, prerender: true }, () => (
        <main>
          <h1>About this page</h1>
          <p>This document contains no JavaScript. Follow a link to see the time on the server.</p>
          <a href={base + "/live"}>Server time</a>
        </main>
      )),
    )
    .get("/live", (c) => {
      const name = c.req.query("name")?.slice(0, 60);
      const now = new Date().toISOString();
      return html(
        c,
        <main>
          <h1>{name ? `Hello, ${name}` : "Server time"}</h1>
          <p>
            <time dateTime={now}>{now}</time>
          </p>
          <p>The server reads the clock on every request. This page is uncached.</p>
          <a href={base || "/"}>Home</a>
        </main>,
        { title: "Server time", description: "Read the server time when Hono handles this request.", styles },
      );
    })
    .get("/api/greet/:name", (c) => c.json({ greeting: "Hello, " + c.req.param("name") }, 200, { "Cache-Control": "private, no-store" }))
    .post(
      "/hello",
      validator("form", (form, c) => {
        c.header("Cache-Control", "private, no-store");
        if (c.req.header("Origin") !== new URL(c.req.url).origin) return c.text("Invalid origin", 403);
        const name = form["name"];
        return typeof name === "string" && name.trim() && name.length <= 60 ? { name: name.trim() } : c.text("Enter a name", 400);
      }),
      (c) => c.redirect(base + "/live?" + new URLSearchParams(c.req.valid("form")), 303),
    );
}

export type App = ReturnType<typeof createApp>;
