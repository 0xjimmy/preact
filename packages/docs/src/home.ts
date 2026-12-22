import { hydrateIslands } from "@0xjimmy/preact/client";
import { start } from "./main";
import pages from "./sections/home";

start(pages);
hydrateIslands({ gallery: () => import("./pages/home-gallery") });
