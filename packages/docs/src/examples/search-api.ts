import { Hono } from "hono";
import { validator } from "hono/validator";

const topics = ["Static HTML", "Server rendering", "Streaming", "Server fragments", "Islands", "Caching", "Prefetch"];
export function search(text: string) {
  return topics.filter((topic) => topic.toLowerCase().includes(text.trim().toLowerCase()));
}

export const api = new Hono().get(
  "/api/search",
  validator("query", (query, c) => {
    c.header("Cache-Control", "private, no-store");
    const q = query["q"];
    return typeof q === "string" && q.length <= 60 ? { q } : c.json({ error: "Use up to 60 characters" }, 400);
  }),
  (c) => c.json({ topics: search(c.req.valid("query").q) }, 200),
);
