import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "zeppelin",
    compatibilityDate: "2026-09-19",
    workersDev: false,
    previewUrls: false,
    assets: {
      notFoundHandling: "none",
    },
    domains: ["zeppelin.hexly.ai"],
  },
});
