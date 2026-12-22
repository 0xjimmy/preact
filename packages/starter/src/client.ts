import { hydrateIslands, prefetchLinks } from "@0xjimmy/preact/client";

hydrateIslands({ counter: () => import("./counter") });
prefetchLinks();
