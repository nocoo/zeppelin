# Changelog

## 1.2.9 — 2026-12-28

- Retire legacy `/api/live` shim Worker (`worker.js`), `runWorkerFirst`, `tsconfig.worker.json`, and static `api/live.json`; `/api/live` now returns HTTP `301` to `/live.json` via `public/_redirects` at Cloudflare Static Assets with zero Worker invocations.
- Update `scripts/verify-deployment.mjs` and unit tests to verify `/live.json` (`200`) and `/api/live` (`301 -> /live.json`).

## 1.2.8 — 2026-12-28

- Emit static `GET /live.json` health endpoint at build output root with `Content-Type: application/json; charset=utf-8`, `Cache-Control: no-store`, and `X-Robots-Tag: noindex`, served directly by Cloudflare Static Assets (`runWorkerFirst: ["/api/live"]`) while keeping `/api/live` active.
- Extend `scripts/verify-deployment.mjs` and unit tests to verify `/live.json` alongside `/api/live`.
- Include routine dependency upgrades (`three` 0.188.0, `@types/three` 0.188.0, `@cloudflare/vite-plugin` 2.2.3) since `v1.2.7`.

## 1.2.7 — 2026-12-20

- Migrate tooling and CI to Bun 1.5.0 and `nocoo/base-ci` `v2026.29`.
- Align `scripts.check` to pure static S1+S2 verification (`format` + `lint` + `typecheck`) and move `bun scripts/validate.mjs && bun test tests/*.test.mjs` to `scripts.verify`.

## 1.2.6 — 2026-12-19

- Bump pinned `nocoo/base-ci` workflows and actions to `v2026.27` (`a8a318475855`) and Node.js to `26.15.1` (addresses CVE-2026-143945).

## 1.1.0 — 2026-09-19

- Publish finalized YS-01A and YS-02A specifications, standard images and Blender-based 3D previews, including interior and loading scenes.
- Deliver models directly from the CDN, keeping large binaries out of Git and site deployment bundles.
- Add a reusable vessel release Skill and its CLAUDE.md discovery index.

## 1.0.1 — 2026-09-19

- Adopt the titanium spacecraft identity, transparent header mark and favicon, with immutable CDN provenance.
- Add accessible GitHub and Hexly project links to the homepage desktop/mobile header.
- Display the package version and retain the public uncached `/api/live` health contract.

## 1.0.0

- Publish the original mission-based fleet archive and Cloudflare website.
