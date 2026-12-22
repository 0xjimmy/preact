import { dev, preview } from "@0xjimmy/preact/build";
import { config } from "./build";

const production = Bun.argv.includes("--preview");
const hostname = Bun.env["HOST"] || "127.0.0.1";
const port = Number(Bun.env["PORT"] || (production ? 4173 : 5173));
const server = production ? await preview({ hostname, port }) : (await dev({ ...config, hostname, port })).server;
console.log(server.url.href);
