import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import manifest from "../package.json" with { type: "json" };
import cfConfig from "../cloudflare.config.ts";
import worker from "../worker.js";

const repoRoot = path.resolve(import.meta.dirname, "..");

test("public/_headers configures required headers for /live.json", () => {
  const headers = readFileSync(path.join(repoRoot, "public/_headers"), "utf8");
  const liveBlock = headers.match(/^\/live\.json\n((?:[ \t]+.+\n?)*)/m);
  assert.ok(liveBlock, "Expected /live.json block in public/_headers");
  const block = liveBlock[1];
  assert.ok(block.includes("Content-Type: application/json; charset=utf-8"));
  assert.ok(block.includes("Cache-Control: no-store"));
  assert.ok(block.includes("X-Robots-Tag: noindex"));
});

test("cloudflare.config.ts routes /live.json directly to static assets while keeping /api/live", () => {
  const rules = cfConfig.worker.assets?.runWorkerFirst;
  assert.ok(Array.isArray(rules));
  assert.ok(rules.includes("/api/live"));
  assert.ok(!rules.includes("/live.json"));
  assert.ok(!rules.includes("/*"));
});

test("build output contains valid live.json and _headers when built", () => {
  const assetsDir = path.join(repoRoot, ".cloudflare/output/v1/workers/default/assets");
  if (!existsSync(assetsDir)) return;
  const rawLive = readFileSync(path.join(assetsDir, "live.json"), "utf8");
  assert.ok(Buffer.byteLength(rawLive, "utf8") <= 4096);
  assert.equal(rawLive, JSON.stringify({ status: "ok", version: manifest.version }));
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);

  const headers = readFileSync(path.join(assetsDir, "_headers"), "utf8");
  const liveBlock = headers.match(/^\/live\.json\n((?:[ \t]+.+\n?)*)/m);
  assert.ok(liveBlock);
  assert.ok(liveBlock[1].includes("Content-Type: application/json; charset=utf-8"));
  assert.ok(liveBlock[1].includes("Cache-Control: no-store"));
  assert.ok(liveBlock[1].includes("X-Robots-Tag: noindex"));
});

test("worker serves /api/live JSON, rejects unsupported methods, and passes through other routes", async () => {
  const body = JSON.stringify({ status: "ok", name: manifest.name, version: manifest.version });
  const env = {
    ASSETS: {
      fetch: async (input) => {
        const pathname = input instanceof URL ? input.pathname : new URL(input.url).pathname;
        if (pathname === "/api/live.json") {
          return new Response(body, {
            status: 200,
            headers: { "Content-Type": "application/json; charset=utf-8" },
          });
        }
        return new Response("ok", { status: 200 });
      },
    },
  };

  const getRes = await worker.fetch(new Request("https://zeppelin.hexly.ai/api/live"), env);
  assert.equal(getRes.status, 200);
  assert.equal(getRes.headers.get("Content-Type"), "application/json; charset=utf-8");
  assert.equal(getRes.headers.get("Cache-Control"), "no-store");
  assert.equal(await getRes.text(), body);

  const headRes = await worker.fetch(
    new Request("https://zeppelin.hexly.ai/api/live", { method: "HEAD" }),
    env,
  );
  assert.equal(headRes.status, 200);
  assert.equal(await headRes.text(), "");

  const postRes = await worker.fetch(
    new Request("https://zeppelin.hexly.ai/api/live", { method: "POST" }),
    env,
  );
  assert.equal(postRes.status, 405);
  assert.equal(postRes.headers.get("Allow"), "GET, HEAD");

  const passRes = await worker.fetch(new Request("https://zeppelin.hexly.ai/"), env);
  assert.equal(passRes.status, 200);
  assert.equal(await passRes.text(), "ok");
});

test("health fails closed when release metadata is missing or replaced with HTML", async () => {
  for (const status of [404, 200]) {
    for (const method of ["GET", "HEAD"]) {
      const env = {
        ASSETS: {
          fetch: async () =>
            new Response("<html>Fallback</html>", {
              status,
              headers: { "Content-Type": "text/html" },
            }),
        },
      };
      const response = await worker.fetch(
        new Request("https://zeppelin.hexly.ai/api/live", { method }),
        env,
      );
      assert.equal(response.status, 503);
      assert.equal(response.headers.get("Cache-Control"), "no-store");
      if (method === "HEAD") assert.equal(await response.text(), "");
      else assert.equal((await response.json()).status, "error");
    }
  }
});
