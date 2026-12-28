import { defineConfig } from "vite";
import manifest from "./package.json" with { type: "json" };

import { cloudflare } from "@cloudflare/vite-plugin";

function staticLive() {
  const body = () =>
    JSON.stringify({
      status: "ok",
      version: manifest.version,
    });
  return {
    name: "static-live",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname = new URL(request.url, "http://localhost").pathname;
        if (pathname === "/api/live") {
          response.statusCode = 301;
          response.setHeader("Location", "/live.json");
          return response.end();
        }
        if (pathname !== "/live.json") return next();
        response.setHeader("Content-Type", "application/json; charset=utf-8");
        response.setHeader("Cache-Control", "no-store");
        response.setHeader("X-Robots-Tag", "noindex");
        response.end(request.method === "HEAD" ? undefined : body());
      });
    },
    generateBundle() {
      if (this.environment?.name !== "client") return;
      this.emitFile({
        type: "asset",
        fileName: "live.json",
        source: body(),
      });
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [staticLive(), cloudflare()],
  server: {
    host: "127.0.0.1",
    port: 7052,
    strictPort: true,
    allowedHosts: ["zeppelin.dev.hexly.ai"],
  },
  preview: {
    host: "127.0.0.1",
    port: 7052,
    strictPort: true,
    allowedHosts: ["zeppelin.dev.hexly.ai"],
  },
});
