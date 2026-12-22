import { createContext, type ComponentChildren } from "preact";
import { useContext, useEffect } from "preact/hooks";
import { useSignal } from "@preact/signals";

// The path belongs to the current request. Only the Create editor changes its query in place.
const Path = createContext("/");
export function SitePath({ path, children }: { path: string; children: ComponentChildren }) {
  return <Path.Provider value={path}>{children}</Path.Provider>;
}

export function usePath() {
  return useContext(Path);
}

export function useQuery() {
  const query = useSignal<Record<string, string>>({});
  // Hydrate the build-time markup first, then read the browser URL and follow Back and Forward.
  useEffect(() => {
    const read = () => {
      query.value = Object.fromEntries(new URLSearchParams(location.search));
    };
    if (location.search) read();
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, [query]);
  function route(url: string) {
    history.pushState(null, "", url);
    query.value = Object.fromEntries(new URLSearchParams(location.search));
  }
  return { query: query.value, route };
}
