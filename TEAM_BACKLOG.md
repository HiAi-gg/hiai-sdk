# Team backlog — project-machine-contract

Source audit: **2026-09-13**. Kind: **library**.
Baseline HEAD: `f0bfc22eeefb6b16004dd6bd5129059a046bf3e9`; branch: `main`.

Coordination and acceptance: [TEAM_HANDOFF.md](../TEAM_HANDOFF.md).

## Current reconciliation

No roadmap existed. Package 0.1.3 has wire contract 0.1.0; HMAC and fail-closed approval trust are already implemented.

Source checks support this note; they do not certify the running app. Prior live/CI/test claims are historical until rechecked. GitHub freshness was not verified.

Recent local commits:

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
- Evidence: [docs/acceptance/GROK-20260913.md](docs/acceptance/GROK-20260913.md), [docs/CONSUMER-PINS.md](docs/CONSUMER-PINS.md). Sibling specs were read-only; SHA consumers stay frozen until the owner publishes `v0.1.3`.
- Delivery: dated acceptance report. Coordinator marks accepted.

### PROJECT-MACHINE-CONTRACT-T03 — Add contract CI and prepare a human-release checklist

- [x] **P2** · status: **accepted** · owner: **grok-cli** · effort: M-L: about 1-2 days
- Depends on: PROJECT-MACHINE-CONTRACT-T01.
- Acceptance: test/typecheck clean-source evidence; no duplicate library copies; owner alone performs remote push/tag per README.
- Evidence: [docs/acceptance/GROK-20260913.md](docs/acceptance/GROK-20260913.md), `.github/workflows/ci.yml`, [docs/RELEASE.md](docs/RELEASE.md). Local helper: `bun test` 41 pass / 0 fail exit 0; `bun run typecheck` exit 0. Remote CI not run.
- Delivery: dated acceptance report. Coordinator marks accepted.

## Verification entry points

Available script names read from manifests (not executed and not automatically safe):

- `.`: `bun run test`, `bun run typecheck`.

CI definitions: `.github/workflows/ci.yml` (test + typecheck). Presence does not prove a passing remote run.

Before acceptance attach actual test/typecheck/build evidence and explicitly record pending runtime/visual checks.

Independent local acceptance: [COORDINATOR-20260913.md](docs/acceptance/COORDINATOR-20260913.md). Source commit is authorized; release tags and downstream adoption are separate.
