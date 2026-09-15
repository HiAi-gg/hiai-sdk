# Consumer pin inventory (DEV-01, 2026-09-15)

Inspected from sibling `package.json` / `bun.lock` on this machine. **This file is evidence, not a license to edit those trees.** Sibling lockfiles stay with their owners.

Wire negotiation is `PROJECT_MACHINE_CONTRACT_VERSION` (`0.1.0`). Package surface is `PACKAGE_VERSION` (`0.1.3`). Clients must reject a discover body whose `contractVersion` is not `0.1.0`.

| Consumer | Spec | Kind | Lockfile paired |
|---|---|---|---|
| `webs/apps/api` | `file:../../vendor/project-machine-contract` | `dev-file` (forbidden fork in consumer tree) | yes (`webs/bun.lock` records `file:vendor/project-machine-contract`) |
| `hiai-post/backend` | `github:HiAi-gg/project-machine-contract#f0bfc22eeefb6b16004dd6bd5129059a046bf3e9` | `immutable-sha` | yes (`hiai-post/bun.lock`) |
| `hiai-kit/packages/adapters/project-machine` | `github:HiAi-gg/project-machine-contract#f0bfc22eeefb6b16004dd6bd5129059a046bf3e9` | `immutable-sha` | yes (`hiai-kit/bun.lock`) |
| `hiai-admin/backend` | `github:HiAi-gg/project-machine-contract#f0bfc22eeefb6b16004dd6bd5129059a046bf3e9` | `immutable-sha` | yes (`hiai-admin/backend/bun.lock`) |
| `croco/apps/api` | `github:HiAi-gg/project-machine-contract#f0bfc22eeefb6b16004dd6bd5129059a046bf3e9` | `immutable-sha` | yes (`croco/bun.lock`) |
| `expatflow` | `github:HiAi-gg/project-machine-contract#f0bfc22eeefb6b16004dd6bd5129059a046bf3e9` | `immutable-sha` | yes (`expatflow/bun.lock`) |

`f0bfc22eeefb6b16004dd6bd5129059a046bf3e9` is package `0.1.3` and the peeled annotated tag `v0.1.3` (tag object `362c57d407f8a299df9cf6a780fc6d34f7a1e959`). SHA is an allowed freeze and currently equals the published release pin `github:HiAi-gg/project-machine-contract#v0.1.3`.

No inspected consumer uses `#main`, `latest`, or a caret range. Relative `file:` paths differ by tree depth; `classifyContractPin` accepts any `file:` whose final segment is `project-machine-contract`, including a `vendor/` copy.

## 2026-09-15 vs 2026-09-13

- Historical remaining item “owner tag v0.1.3 not done” is stale. Remote tag exists and must not be moved.
- SHA consumers already sit on the v0.1.3 commit. Switching them to `#v0.1.3` is optional and does not pick up unreleased `main` (`507c7de`).
- `webs` no longer pins the canonical sibling `file:../../../project-machine-contract`. It vendors a forked tree whose `src/contract.ts` still describes package 0.1.2 (no `PACKAGE_VERSION`, no freshness/replay). That copy is a consumer-owner issue; this library was not edited into `webs`.
- `hiai-post/backend` is now the same SHA freeze as kit/admin/croco/expatflow (was `file:` on 2026-09-13).

Unreleased work on `main` after the tag: approval freshness and consumed-proof replay at `507c7deca63c4a9e9e17550ebb290bf296559cf5`. A future package release needs a new version; never retag `v0.1.3`.
