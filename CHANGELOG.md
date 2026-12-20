# Changelog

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
