import { generateRegistry } from "../../scripts/registry";
import { defineConfig, type Plugin } from "vite";
import preact from "@preact/preset-vite";
import tailwindcss from "@tailwindcss/vite";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

/** Inline the built CSS into the HTML to remove the render-blocking request. */
function inlineCss(): Plugin {
  return {
    name: "inline-css",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      const html = Object.values(bundle).find((file) => file.type === "asset" && file.fileName.endsWith(".html"));
      if (html === undefined || html.type !== "asset") return;
      let source = String(html.source);
      for (const [name, file] of Object.entries(bundle)) {
        if (file.type !== "asset" || !name.endsWith(".css")) continue;
        const href = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        source = source.replace(
          new RegExp(`<link[^>]+href="[^"]*${href}"[^>]*>`),
          `<style>${String(file.source)}</style>`,
        );
        delete bundle[name];
      }
      html.source = source;
    },
  };
}

export default defineConfig(({ mode, isSsrBuild }) => ({
  ...(isSsrBuild && { publicDir: false }),
  ...(mode === "bench" && {
    esbuild: { keepNames: true },
  }),
  server: { watch: { ignored: ["**/public/r/*.json"] } },
  plugins: [
    preact(),
    tailwindcss(),
    mode !== "bench" && inlineCss(),
    {
      name: "bench-entry",
      configureServer(server) {
        server.middlewares.use("/bench/results", async (req, res, next) => {
          const file = req.url?.slice(1);
          if (!file || !/^[a-z0-9-]+\.(json|png)$/.test(file)) return next();
          try {
            const data = await readFile(new URL("../../bench/results/" + file, import.meta.url));
            res.setHeader("Content-Type", file.endsWith(".png") ? "image/png" : "application/json");
            res.setHeader("Cache-Control", "no-store");
            res.end(data);
          } catch {
            res.writeHead(404).end();
          }
        });
      },
      transformIndexHtml: {
        order: "pre",
        handler(html, ctx) {
          if (mode === "bench" || (ctx.server && /^\/bench(?:\.html|\/)?(?:\?|$)/.test(ctx.originalUrl ?? ""))) {
            return html
              .replace("/src/main.tsx", mode === "bench" ? "/bench/entry.tsx" : "/bench/lab.tsx")
              .replace(/<title>.*?<\/title>/, "<title>Component inspector</title>");
          }
          return html;
        },
      },
    },
    {
      name: "sync-manual-sources",
      apply: "serve",
      handleHotUpdate({ file, server }) {
        if (file.startsWith(fileURLToPath(new URL("../ui/src/", import.meta.url)))) {
          generateRegistry(server.config.publicDir + "/r");
        }
      },
    },
  ],
  resolve: {
    dedupe: ["preact", "preact/hooks"],
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  ssr: {
    noExternal: ["@0xjimmy/preact-ui-components"],
  },
}));
