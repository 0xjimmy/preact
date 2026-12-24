import { hydrateIslands } from "../lib/preact/client";

hydrateIslands({ counter: () => import("./counter") });
