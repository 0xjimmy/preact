import { useSignal } from "@preact/signals";
import { hc } from "hono/client";
import type { api } from "./search-api";

const client = hc<typeof api>("/examples");

export function Search() {
  const results = useSignal("Enter a topic, such as server.");
  return (
    <main>
      <h1>Find a topic</h1>
      <form
        method="get"
        action="/examples/results"
        onSubmit={async (event) => {
          event.preventDefault();
          const q = String(new FormData(event.currentTarget).get("q") ?? "");
          results.value = "Searching…";
          try {
            const response = await client.api.search.$get({ query: { q } });
            if (response.status === 200) {
              const { topics } = await response.json();
              results.value = topics.join(", ") || "No matches";
            } else {
              await response.body?.cancel();
              results.value = "Check the search text.";
            }
          } catch {
            results.value = "Search is unavailable. Try again later.";
          }
        }}
      >
        <label>
          Topic <input name="q" type="search" maxLength={60} />
        </label>
        <button type="submit">Search</button>
      </form>
      <p role="status">{results}</p>
    </main>
  );
}
