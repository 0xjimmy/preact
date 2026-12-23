import { hydrateIslands, prefetchLinks } from "../lib/preact/client";

hydrateIslands({ counter: () => import("./counter") });
prefetchLinks();
