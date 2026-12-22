import { dev, preview } from "@0xjimmy/preact/build";
import { config, prepareSite } from "./build";
import { inspector } from "./bench/build";
import { generateRegistry } from "../../scripts/registry";

const production = Bun.argv.includes("--preview");
const hostname = Bun.env["HOST"] || "127.0.0.1";
const port = Number(Bun.env["PORT"] || (production ? 4173 : 5173));
const server = production
  ? await preview({ hostname, port })
  : (
      await dev({
        ...config,
        hostname,
        port,
        intercept: inspector,
        watch: ["src", "../ui/src", "../starter/src"],
        async prepare() {
          generateRegistry("public/r");
          await prepareSite();
        },
      })
    ).server;
console.log(server.url.href);
