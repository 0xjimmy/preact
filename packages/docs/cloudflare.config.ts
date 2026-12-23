import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "preact-docs",
    domains: ["preact.0xjimmy.xyz"],
    compatibilityDate: "2026-12-01",
    entrypoint: "./dist/server/index.js",
    cache: { enabled: true },
    assets: { htmlHandling: "drop-trailing-slash", notFoundHandling: "none" },
  },
});
