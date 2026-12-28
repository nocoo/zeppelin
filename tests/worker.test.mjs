import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import manifest from "../package.json" with { type: "json" };
import cfConfig from "../cloudflare.config.ts";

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

test("public/_redirects permanently redirects /api/live to /live.json", () => {
  const redirects = readFileSync(path.join(repoRoot, "public/_redirects"), "utf8");
  assert.match(redirects, /^\/api\/live\s+\/live\.json\s+301$/m);
});

test("cloudflare.config.ts serves pure static assets with no Worker shim", () => {
  assert.equal(cfConfig.worker.entrypoint, undefined);
  assert.equal(cfConfig.worker.assets?.notFoundHandling, "none");
  assert.equal(cfConfig.worker.assets?.runWorkerFirst, undefined);
  assert.equal(existsSync(path.join(repoRoot, "worker.js")), false);
});

test("build output contains valid live.json, _headers, and /api/live 301 _redirects without legacy /api/live asset", () => {
  const assetsDir = path.join(repoRoot, ".cloudflare/output/v1/workers/default/assets");
  if (!existsSync(assetsDir)) return;
  const rawLive = readFileSync(path.join(assetsDir, "live.json"), "utf8");
  assert.ok(Buffer.byteLength(rawLive, "utf8") <= 4096);
  assert.equal(rawLive, JSON.stringify({ status: "ok", version: manifest.version }));
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.equal(existsSync(path.join(assetsDir, "api/live")), false);
  assert.equal(existsSync(path.join(assetsDir, "api/live.json")), false);

  const headers = readFileSync(path.join(assetsDir, "_headers"), "utf8");
  const liveBlock = headers.match(/^\/live\.json\n((?:[ \t]+.+\n?)*)/m);
  assert.ok(liveBlock);
  assert.ok(liveBlock[1].includes("Content-Type: application/json; charset=utf-8"));
  assert.ok(liveBlock[1].includes("Cache-Control: no-store"));
  assert.ok(liveBlock[1].includes("X-Robots-Tag: noindex"));

  const redirects = readFileSync(path.join(assetsDir, "_redirects"), "utf8");
  assert.match(redirects, /^\/api\/live\s+\/live\.json\s+301$/m);
});
