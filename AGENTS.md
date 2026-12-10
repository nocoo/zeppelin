# Zeppelin

Fleet archive built with Vite, plain JS/CSS, and Three.js, hosted on a Cloudflare Worker (`worker.js` + `cloudflare.config.ts`, deployed with `cf` CLI + Build Output v1).
Docs: [README](README.md) · [Assets](docs/assets.md) · [Deployment](docs/deployment.md) · [Fleet Spec](docs/fleet-spec.md) · [Retrospective](Retrospective.md)

## Commands & Pitfalls

- Setup: `npm ci` and `npm run hooks:install` (sets `core.hooksPath` to `.githooks`).
- Dev/Worker: `npm run dev` (strict port `:7052`, not with `preview`); `npm run dev:worker` (`cf dev -- --host 127.0.0.1 --port 17052 --strictPort`) for local Worker runtime.
- Build/Types: `npm run cf:typegen` (`cf workers types` -> `.cloudflare/types/index.d.ts`), `npm run build` (`validate.mjs` + `cf build` -> `.cloudflare/output/v1/workers/default/`).
- Checks: `npm run check` (L1), `npm run lint` (S2), `npm run typecheck` (S1 `cf workers types` + `checkJs` across `tsconfig.json` & `tsconfig.worker.json`), `npm run deploy:check` (P1 `cf deploy --prebuilt --dry-run`).
- `npm run verify:production` is a post-deploy live probe only.

## Invariants

- `src/fleet.js`, `public/assets/manifest.json`, and `docs/assets/**` own catalogue facts; [docs/assets.md](docs/assets.md) owns media policy.
- Blender sources live in Google Drive, masters stay external; models/HD renders publish to `https://h.no.mt`, loaded directly.
- Commit only source, config, receipts, and `<= 640x640` (`<= 100 KB`) WebP thumbnails; never commit GLB/Blender/HD files or bundle GLB.
- Preserve published asset URLs, hashes, receipts, and changelog history; keep known and planned vessel statuses distinct.
- Keep CI lean (critical smoke checks only; no vessel/view matrix) with full 40-char SHA workflow pins.
- Pushing `main` auto-deploys via [pipeline.yml](.github/workflows/pipeline.yml) (`D1`–`D5` with `deploy-cli: cf`, reusing B1 `.cloudflare/output` artifact `cf-output-<sha>`); releases/CDN need auth.

## Quality Exceptions

Follows `system1-quality` ([quality-slots.yml](.github/workflows/quality-slots.yml)); `quality / Z1: Gate` gates `D1`–`D5` Worker deploy.

- `L2`/`L3`: `N/A` (static site); `L4`: `N/A` (browser E2E removed); `L1` has no coverage floor.
- Local `pre-commit` runs `node scripts/guard-files.mjs --staged`; no tracked `pre-push` hook exists.

## Skills

- `zeppelin-vessel-release` ([SKILL.md](.agents/skills/zeppelin-vessel-release/SKILL.md)): run before editing specs, 3D models, IDs, or CDN assets.
- `zeppelin-standard-views` ([SKILL.md](.agents/skills/zeppelin-standard-views/SKILL.md)): render and publish seven HD Blender standard views.

## Resources & Isolation

- Dev: `https://zeppelin.dev.hexly.ai` (`:7052`), Vite `strictPort: true`.
- Worker: `127.0.0.1:17052` (`cf dev`, Build Output v1 at `.cloudflare/output/v1/workers/default/`), serves static assets + `/api/live`.
- Prod/CDN: `https://zeppelin.hexly.ai` & `https://h.no.mt`, read-only unless authorized.
