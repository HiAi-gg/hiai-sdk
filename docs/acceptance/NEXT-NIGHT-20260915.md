# NEXT-NIGHT-20260915 — project-machine-contract

- Project: `project-machine-contract` (library, not a website)
- Worker: Grok implementation; Codex reviews/accepts
- Owner start: `docs/dispatch/next-night-20260915/START_AUTHORIZATION.md` (overrides PAUSED plan text)
- Worked in place at `/mnt/data/projects/project-machine-contract` (no worktrees, no copies)
- Status for controller: **review** — not `accepted-live`

## Task

Reconcile recorded 00:08Z gaps against current source, reproduce the trust-boundary scenario, keep the smallest responsible path, re-run project checks, and hand an exact source candidate to the controller. Historical registry (`NIGHT_EXECUTION_STATUS.json` 2026-09-15T00:08Z) is not live evidence.

Recorded gaps (stale unless reproduced):

| Recorded | 2026-09-15 fact |
|---|---|
| Owner tag `v0.1.3` not done | **Stale.** Annotated tag exists locally and on `origin`. Tag object `362c57d407f8a299df9cf6a780fc6d34f7a1e959` peels to `f0bfc22eeefb6b16004dd6bd5129059a046bf3e9`. Do not move it. |
| Remote CI not re-run from later executor tree | **Stale, then re-proven tonight.** Later tree is `507c7deca63c4a9e9e17550ebb290bf296559cf5` (`main` / `origin/main`). Actions run `34765501899` succeeded 2026-09-13T15:24:41Z and was re-run 2026-09-15T20:49:41Z: **success**, 41 pass / 0 fail. |

No contract/runtime bug was reproduced. No library source change was required. This packet is documentation + evidence + consumer-pin refresh.

## Before / after

**Before (this session):** clean tree, `HEAD` = `origin/main` = `507c7de`. Working tree had no dirty owner edits. Package `0.1.3`, wire `0.1.0`. Unreleased freshness/replay already on `main` after the tag.

**Reproduced scenario (before any edit):** fail-closed approval trust in `src/approval-trust.test.ts` — bind mismatch (`approval_stale`), missing proof (`forbidden`), expired `decidedAt` (`approval_stale`), consumed-proof replay (`forbidden` on a new idempotency key, same key still replays), `PROJECT_MACHINE_TRUST_MODE=fixture` refused when `NODE_ENV=production`. Local `bun test`: **41 pass / 0 fail / 216 expect**, exit 0, 2026-09-15T20:44:45Z.

**After:** same `507c7de` library source. Docs/evidence only. Tag `v0.1.3` unchanged. No DNS, proxy, production, payment, or sibling-library edits.

## Commands

Heavy commands used `flock /tmp/portfolio-next-night-heavy.lock` and released it after each command. `PATH` must include `~/.bun/bin`.

| Command | Exit | Summary |
|---|---|---|
| `flock /tmp/portfolio-next-night-heavy.lock -c 'bun test'` | 0 | 41 pass, 0 fail, 216 expect, 3 files; bun 1.4.0; 2026-09-15T20:44:45Z |
| `flock /tmp/portfolio-next-night-heavy.lock -c 'bun run typecheck'` | 0 | `tsc --noEmit` clean; 2026-09-15T20:48:23Z |
| `flock /tmp/portfolio-next-night-heavy.lock -c 'bun install --frozen-lockfile'` | 0 | 5 installs / 6 packages, no changes; 2026-09-15T20:46:09Z |
| `gh run rerun 34765501899 --repo HiAi-gg/project-machine-contract` | 0 | Re-run of SHA `507c7de`; completed success 2026-09-15T20:49:41Z |
| `git diff --check` | 0 | no whitespace errors |

This package has no `build` script and no `test:e2e`.

## SHA / URL

| Item | Value |
|---|---|
| Source SHA (release candidate) | `507c7deca63c4a9e9e17550ebb290bf296559cf5` |
| Origin | `https://github.com/HiAi-gg/project-machine-contract.git` `main` (in sync before this docs commit) |
| Tag `v0.1.3` | `f0bfc22eeefb6b16004dd6bd5129059a046bf3e9` |
| Remote CI | https://github.com/HiAi-gg/project-machine-contract/actions/runs/34765501899 |
| Product URL | none (library) |
| Hub catalog (DEV-01) | `http://127.0.0.1:5188/` search `project-machine-contract` → group LIBS, status `исходники` |
| Advertised LAN | `https://192.168.1.111/project-machine-contract/` — **not a product**; Caddy has no `file_server` handle (unlike `webs-ui` / `webs-sdk`). Browser: `ERR_ADDRESS_UNREACHABLE`. `http://127.0.0.1/project-machine-contract/` → HTTP 502. `http://project-machine-contract.localhost/` → empty 200. Shared Caddy was not mutated. |

## Graphical interaction

Named session `pmc-next-night-20260915`. This library has no app UI, forms, or theme. HTTP 200 on `.localhost` is a blank page, not a product.

| Check | Result |
|---|---|
| Hub search (desktop light/dark) | Card visible: LIBS / `project-machine-contract` / GitHub / `исходники` |
| Hub search (mobile 390×844, both themes) | Same card; theme toggle works on the hub, not this package |
| Keyboard | Tab on hub search; Reload on the 502 interstitial |
| Click advertised LAN URL | `ERR_ADDRESS_UNREACHABLE` on `https://192.168.1.111/project-machine-contract/` |
| Touch | No touch-only controls on this library; mobile viewport used on hub |
| Console/network of a product app | N/A — no app |

Screenshots: `docs/acceptance/evidence-20260915/hub-*.png`, `lan-path-502*.png`, `localhost-*.png`, `hub-click-lib-url.png`.

## Remaining blockers

- Coordinator/Codex independent review of this packet. Do not mark `accepted-live`.
- Project rules: owner alone pushes and tags. This worker did not `git push` or retag. The docs commit is local until the controller pushes.
- `webs` vendors a forked `vendor/project-machine-contract` (older than `0.1.3` surface). Canonical pin is this repo; consumer owner must drop the fork. Not edited here.
- SHA consumers remain on `f0bfc22` / equivalent `v0.1.3`. They do **not** have unreleased freshness/replay (`507c7de`). A future package version is an owner/coordinator release, not this night.
- Durable sibling stores must call the same freshness/replay helpers themselves.
- LAN browse of this folder is not provisioned; that is not a website deploy.

## Rollback

- Library source rollback: keep `v0.1.3` at `f0bfc22`; `git revert` of `507c7de` only if the controller rejects freshness/replay (not requested).
- This docs commit: revert it; does not change wire or package version.
- No production host, Coolify app, or DNS was changed. Old-host disposition: **N/A** (library, `dev01Only`, hub health `browse`).

## Shared dependency requests (not implemented here)

1. **webs** owner: replace `file:../../vendor/project-machine-contract` with the canonical `file:` sibling or `github:HiAi-gg/project-machine-contract#v0.1.3`, delete the vendor copy, re-pair `bun.lock`. The vendor tree lacks `PACKAGE_VERSION` / freshness / consumed-proof replay.
2. Optional: SHA consumers (`hiai-kit`, `hiai-admin`, `hiai-post`, `croco`, `expatflow`) may switch the spec string to `#v0.1.3` (same commit as `f0bfc22`) and re-pair lockfiles. Adopting unreleased `507c7de` requires a new tagged package version first.

## Deploy candidate

Not a website. Hand off source SHA `507c7deca63c4a9e9e17550ebb290bf296559cf5` plus this documentation commit after controller push. No Coolify/sslip/branded-domain switch.
