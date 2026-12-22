import { defineConfig, type Plugin } from "vite";
import preact from "@preact/preset-vite";
import tailwindcss from "@tailwindcss/vite";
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
        source = source.replace(new RegExp(`<link[^>]+href="[^"]*${href}"[^>]*>`), `<style>${String(file.source)}</style>`);
        delete bundle[name];
      }
      html.source = source;
    },
  };
}

export default defineConfig(({ mode }) => ({
  ...(mode === "bench" && {
    build: { rollupOptions: { input: "bench.html" }, copyPublicDir: false },
    esbuild: { keepNames: true },
  }),
  plugins: [preact(), tailwindcss(), inlineCss()],
  resolve: {
    dedupe: ["preact", "preact/hooks"],
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  ssr: {
    noExternal: ["@preact-shad/ui"],
  },
}));
