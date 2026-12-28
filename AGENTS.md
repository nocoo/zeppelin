# Zeppelin

Fleet archive built with Vite, plain JS/CSS, and Three.js, hosted on a Cloudflare Worker (`worker.js` + `cloudflare.config.ts`, deployed with `cf` CLI + Build Output v1).
Docs: [README](README.md) · [Assets](docs/assets.md) · [Deployment](docs/deployment.md) · [Fleet Spec](docs/fleet-spec.md) · [Retrospective](Retrospective.md)

## Commands & Pitfalls

- Setup: `bun install --frozen-lockfile --ignore-scripts` and `bun run hooks:install` (sets `core.hooksPath` to `.githooks`).
- Dev/Worker: `bun run dev` (strict port `:7052`, not with `preview`); `bun run dev:worker` (`cf dev -- --host 127.0.0.1 --port 17052 --strictPort`) for local Worker runtime.
- Build/Types: `bun run cf:typegen` (`cf workers types` -> `.cloudflare/types/index.d.ts`, requires Node 22.23+/24.22+/26.12+), `bun run build` (`validate.mjs` + `cf build` -> `.cloudflare/output/v1/workers/default/`).
- Checks: `bun run check` (S1+S2 static: `format` + `lint` + `typecheck`), `bun run verify` (L1 `validate.mjs` + `bun test`), `bun run test:coverage` (LCOV in `coverage/`), `bun run lint` / `bun run format` (S2 `bun lint` + `bun fmt`), `bun run typecheck` (S1 `cf workers types` + `bun check` across `tsconfig.json` & `tsconfig.worker.json`), `bun run deploy:check` (P1 `cf deploy --prebuilt --dry-run`).
- `bun run verify:production` is a post-deploy live probe only.

## Invariants

- `src/fleet.js`, `public/assets/manifest.json`, and `docs/assets/**` own catalogue facts; [docs/assets.md](docs/assets.md) owns media policy.
- Blender sources live in Google Drive, masters stay external; models/HD renders publish to `https://h.no.mt`, loaded directly.
- Commit only source, config, receipts, and `<= 640x640` (`<= 100 KB`) WebP thumbnails; never commit GLB/Blender/HD files or bundle GLB.
- Preserve published asset URLs, hashes, receipts, and changelog history; keep known and planned vessel statuses distinct.
- Keep `sharp` devDep: `publish-assets.mjs` and `publish-background.mjs` use `webp({ quality: 90, effort: 6 })` and `resize({ fit: "inside" })` for SHA-pinned CDN outputs; `tests/assets.test.mjs` synthesizes WebP fixtures via `sharp({ create })`; `guard-files.mjs`/`validate.mjs`/`verify-cdn.mjs` inspect arbitrary file metadata.
- Keep `bun.lock` free of mirror URLs (`rg -c '", "https://' bun.lock` must be `0`); never inject `Bun.*` into browser/Worker runtime code.
- Keep CI lean (critical smoke checks only; no vessel/view matrix) with full 40-char SHA workflow pins.
- Pushing `main` auto-deploys via [pipeline.yml](.github/workflows/pipeline.yml) (`D1`–`D5` with `deploy-cli: cf`, reusing B1 `.cloudflare/output` artifact `cf-output-<sha>`); releases/CDN need auth.

## Quality Exceptions

Follows `system1-quality` ([quality-slots.yml](.github/workflows/quality-slots.yml)); `quality / Z1: Gate` gates `D1`–`D5` Worker deploy.

- `L2`/`L3`: `N/A` (static site); `L4`: `N/A` (browser E2E removed); `L1` enforces aggregate `>= 90%` LF/LH and FNF/FNH via `base-ci` `bun-test` without `source-globs` (browser Three.js views and operator scripts are excluded from unit imports).
- `S2` uses `bunfig.toml` (`bun lint` + `bun fmt`); `docs/fleet-spec.md`, `docs/**`, `public/**`, and `index.html` are excluded from `bun fmt` to preserve receipt/spec SHA-256 hashes; `no-console` allows `console.error` in client catch handlers.
- Local `.githooks/pre-commit` runs `bun fmt --staged`, `bun lint --staged`, `bun scripts/guard-files.mjs --staged`, staged-snapshot `bun check` + `bun test`, and `gitleaks git --staged`; no tracked `pre-push` hook exists.

## Skills

- `zeppelin-vessel-release` ([SKILL.md](.agents/skills/zeppelin-vessel-release/SKILL.md)): run before editing specs, 3D models, IDs, or CDN assets.
- `zeppelin-standard-views` ([SKILL.md](.agents/skills/zeppelin-standard-views/SKILL.md)): render and publish seven HD Blender standard views.

## Resources & Isolation

- Dev: `https://zeppelin.dev.hexly.ai` (`:7052`), Vite `strictPort: true`.
- Worker: `127.0.0.1:17052` (`cf dev`, Build Output v1 at `.cloudflare/output/v1/workers/default/`), serves static assets including `/live.json` (per `system1-live`, `runWorkerFirst: ["/api/live"]`, `Cache-Control: no-store`, `X-Robots-Tag: noindex`) and keeps `/api/live` active.
- Prod/CDN: `https://zeppelin.hexly.ai` & `https://h.no.mt`, read-only unless authorized.
