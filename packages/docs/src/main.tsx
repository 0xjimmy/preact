import { hydrate } from "preact";
import { prefetchLinks } from "@0xjimmy/preact/client";
import { view } from "./app";

const root = document.getElementById("app");
if (!root) throw new Error("Missing #app root element");
hydrate(await view(location.pathname.replace(/\/$/, "") || "/"), root);
prefetchLinks();
