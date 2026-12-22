import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "preact-starter",
    compatibilityDate: "2026-12-01",
    entrypoint: "./dist/server/index.js",
    assets: { htmlHandling: "drop-trailing-slash", notFoundHandling: "none" },
  },
});
