import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "zeppelin",
    compatibilityDate: "2026-09-19",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "worker.js",
    workersDev: false,
    previewUrls: false,
    observability: {
      enabled: true,
      headSamplingRate: 1,
    },
    assets: {
      notFoundHandling: "none",
      runWorkerFirst: ["/api/live"],
    },
    domains: ["zeppelin.hexly.ai"],
    env: {
      ASSETS: bindings.assets(),
    },
  },
});
