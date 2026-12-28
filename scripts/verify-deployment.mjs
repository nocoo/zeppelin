import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import manifest from "../package.json" with { type: "json" };

const origin = new URL(process.env.DEPLOY_URL || "https://zeppelin.hexly.ai");
const get = async (path) => {
  const response = await fetch(new URL(path, origin), {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  assert.equal(response.status, 200, `${path}: HTTP ${response.status}`);
  return response;
};
const staticLive = await get("/live.json");
assert.match(staticLive.headers.get("content-type"), /^application\/json;\s*charset=utf-8$/i);
assert.match(staticLive.headers.get("cache-control"), /\bno-store\b/i);
assert.match(staticLive.headers.get("x-robots-tag"), /\bnoindex\b/i);
const rawStaticLive = await staticLive.text();
assert.ok(Buffer.byteLength(rawStaticLive, "utf8") <= 4096, "/live.json exceeds 4096 bytes");
assert.deepEqual(JSON.parse(rawStaticLive), {
  status: "ok",
  version: manifest.version,
});
const legacyLive = await fetch(new URL("/api/live", origin), {
  cache: "no-store",
  redirect: "manual",
  signal: AbortSignal.timeout(15_000),
});
assert.equal(legacyLive.status, 301, `/api/live: expected HTTP 301, got ${legacyLive.status}`);
assert.match(
  legacyLive.headers.get("location") ?? "",
  /^(?:https:\/\/[^/]+)?\/live\.json$/i,
  `Unexpected /api/live redirect location: ${legacyLive.headers.get("location")}`,
);
const html = await (await get("/")).text();
assert.ok(html.includes('id="app"'), "Homepage is missing");
const assets = [...html.matchAll(/(?:src|href)="([^"<>]+\.(?:js|css))"/g)].map((match) => match[1]);
assert.ok(
  assets.some((path) => path.endsWith(".js")) && assets.some((path) => path.endsWith(".css")),
  "Compiled assets are missing",
);
for (const path of assets) {
  const response = await get(path);
  assert.ok(
    response.headers
      .get("content-type")
      ?.includes(path.endsWith(".js") ? "javascript" : "text/css"),
  );
  await response.arrayBuffer();
}
assert.deepEqual(
  await (await get("/assets/manifest.json")).json(),
  JSON.parse(await readFile(new URL("../public/assets/manifest.json", import.meta.url))),
  "Published fleet manifest differs from this release",
);
console.info(
  `Verified ${origin.origin}: ${manifest.name} v${manifest.version} (/live.json 200, /api/live 301), homepage, compiled assets and fleet manifest`,
);
