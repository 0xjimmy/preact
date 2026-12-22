import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "preact-starter",
    compatibilityDate: "2026-12-01",
    entrypoint: "./dist/server/index.js",
    cache: { enabled: false },
    assets: { htmlHandling: "drop-trailing-slash", notFoundHandling: "none" },
  },
});
