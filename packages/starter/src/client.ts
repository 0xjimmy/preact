import { hoverPrefetch, hydrateIslands } from "../lib/preact/client";

hoverPrefetch();
hydrateIslands({ counter: () => import("./counter") });
