# Team backlog — hiai-sdk

Source audit: **2026-09-13**, rechecked **2026-09-15**. Kind: **library**.
Baseline HEAD: `507c7deca63c4a9e9e17550ebb290bf296559cf5` on `main` (origin in sync). Tagged release `v0.1.3` remains `f0bfc22eeefb6b16004dd6bd5129059a046bf3e9`.

Coordination and acceptance: [TEAM_HANDOFF.md](../TEAM_HANDOFF.md). Night packet: [docs/acceptance/NEXT-NIGHT-20260915.md](docs/acceptance/NEXT-NIGHT-20260915.md).

## Current reconciliation

No roadmap existed. Package 0.1.3 has wire contract 0.1.0; HMAC, fail-closed approval trust, freshness, and consumed-proof replay are implemented on `main`.

2026-09-15 recheck (do not treat the 00:08Z registry as live): annotated tag `v0.1.3` exists remotely; GitHub Actions `contract` run `34765501899` succeeded on `507c7de` at 2026-09-15T20:49:41Z (41 pass / 0 fail). This tree is a library, not a website.

Recent local commits:

- `507c7de Harden approval replay and expiry checks; add contract verification`
- `f0bfc22 Document the file:/github:#tag pin strategy and the human push step for package 0.1.3.`
- `b14c1f6 Re-sign the mock write sequence approval after re-binding action, resource, and revision.`
- `6115dac Fail-close the approval trust boundary: fixture proof needs PROJECT_MACHINE_TRUST_MODE=fixture; add isRejected guard and package 0.1.3.`

## Read first

- [README.md](README.md)
- [src/contract.ts](src/contract.ts)
- [src/contract.test.ts](src/contract.test.ts)
- [src/mock.ts](src/mock.ts)
- [fixtures](fixtures)

## Dependencies and scope

No cross-project implementation dependency assigned in this pass.
Use isolated fixtures. No production change, DNS, publishing, real messages or financial action is implied.

## Task ledger

Effort is a planning estimate, not a deadline. Confirm the first task baseline before implementation; already implemented work becomes verification.

### PROJECT-MACHINE-CONTRACT-T01 — Audit approval binding and replay trust boundary

- [x] **P1** · status: **accepted** · owner: **grok-cli** · effort: M: about 0.5-1 day
- Depends on: current baseline and cited source inspection.
- Acceptance: Changing action/resource/revision, expired/replayed or missing proof fails closed; fixture mode cannot accidentally become production trust.
- Evidence: [docs/acceptance/GROK-20260913.md](docs/acceptance/GROK-20260913.md). HMAC + fixture/production split were already present; store now also fail-closes expired `decidedAt` and consumed proofs.
- Delivery: dated acceptance report. Coordinator marks accepted.

### PROJECT-MACHINE-CONTRACT-T02 — Verify all consumer contract/version pins

- [x] **P2** · status: **accepted** · owner: **grok-cli** · effort: M-L: about 1-2 day
- Depends on: PROJECT-MACHINE-CONTRACT-T01.
- Acceptance: Wire 0.1.0 versus package 0.1.3 distinguished; consumers negotiate consistently; release pins immutable and lockfiles paired.
- Evidence: [docs/acceptance/GROK-20260913.md](docs/acceptance/GROK-20260913.md), [docs/CONSUMER-PINS.md](docs/CONSUMER-PINS.md), [docs/acceptance/NEXT-NIGHT-20260915.md](docs/acceptance/NEXT-NIGHT-20260915.md). Sibling specs were read-only. `v0.1.3` exists at `f0bfc22`; SHA consumers already freeze that commit. Unreleased `main` (`507c7de`) needs a future package version.
- Delivery: dated acceptance report. Coordinator marks accepted.

### PROJECT-MACHINE-CONTRACT-T03 — Add contract CI and prepare a human-release checklist

- [x] **P2** · status: **accepted** · owner: **grok-cli** · effort: M-L: about 1-2 days
- Depends on: PROJECT-MACHINE-CONTRACT-T01.
- Acceptance: test/typecheck clean-source evidence; no duplicate library copies; owner alone performs remote push/tag per README.
- Evidence: [docs/acceptance/GROK-20260913.md](docs/acceptance/GROK-20260913.md), `.github/workflows/ci.yml`, [docs/RELEASE.md](docs/RELEASE.md), [docs/acceptance/NEXT-NIGHT-20260915.md](docs/acceptance/NEXT-NIGHT-20260915.md). Local 2026-09-15: `bun test` 41 pass / 0 fail exit 0; `bun run typecheck` exit 0; `bun install --frozen-lockfile` exit 0. Remote CI re-run on `507c7de`: success, https://github.com/HiAi-gg/project-machine-contract/actions/runs/34765501899
- Delivery: dated acceptance report. Coordinator marks accepted.

## Verification entry points

Available script names read from manifests (not executed and not automatically safe):

- `.`: `bun run test`, `bun run typecheck`.

CI definitions: `.github/workflows/ci.yml` (test + typecheck). Presence does not prove a passing remote run.

Before acceptance attach actual test/typecheck/build evidence and explicitly record pending runtime/visual checks.

Independent local acceptance: [COORDINATOR-20260913.md](docs/acceptance/COORDINATOR-20260913.md). Source commit is authorized; release tags and downstream adoption are separate.


## hiai-sdk 0.2.0 implementation

- [x] Split contract, client, server verification, and testing entrypoints while preserving root exports.
- [x] Add bounded HTTP calls, typed errors, response validation, and terminal-aware polling.
- [ ] Owner: rename the private GitHub repository and publish tag v0.2.0 after review.
- [ ] Migrate consumers after the immutable tag is available.
