# Consumer pin inventory (DEV-01, 2026-09-13)

Inspected from sibling `package.json` / `bun.lock` on this machine. **This file is evidence, not a license to edit those trees.** Sibling lockfiles stay with their owners.

Wire negotiation is `PROJECT_MACHINE_CONTRACT_VERSION` (`0.1.0`). Package surface is `PACKAGE_VERSION` (`0.1.3`). Clients must reject a discover body whose `contractVersion` is not `0.1.0`.

| Consumer | Spec | Kind | Lockfile paired |
|---|---|---|---|
| `webs/apps/api` | `file:../../../project-machine-contract` | `dev-file` | yes (`webs/bun.lock`) |
| `hiai-post/backend` | `file:../../project-machine-contract` | `dev-file` | yes (`hiai-post/bun.lock`) |
| `hiai-kit/packages/adapters/project-machine` | `github:HiAi-gg/project-machine-contract#f0bfc22eeefb6b16004dd6bd5129059a046bf3e9` | `immutable-sha` | yes (`hiai-kit/bun.lock`) |
| `hiai-admin/backend` | `github:HiAi-gg/project-machine-contract#f0bfc22eeefb6b16004dd6bd5129059a046bf3e9` | `immutable-sha` | yes (`hiai-admin/backend/bun.lock`) |
| `croco/apps/api` | `github:HiAi-gg/project-machine-contract#f0bfc22eeefb6b16004dd6bd5129059a046bf3e9` | `immutable-sha` | yes (`croco/bun.lock`) |
| `expatflow` | `github:HiAi-gg/project-machine-contract#f0bfc22eeefb6b16004dd6bd5129059a046bf3e9` | `immutable-sha` | yes (`expatflow/bun.lock`) |

`f0bfc22eeefb6b16004dd6bd5129059a046bf3e9` is this package's `0.1.3` commit. SHA is an allowed freeze. The published **release** pin is `github:HiAi-gg/project-machine-contract#v0.1.3`.

No inspected consumer uses `#main`, `latest`, or a caret range. Relative `file:` paths differ by tree depth; `classifyContractPin` accepts any `file:` whose final segment is `project-machine-contract`.

Remote verification on 2026-09-13: annotated tag v0.1.3 exists (tag object 362c57d407f8a299df9cf6a780fc6d34f7a1e959), resolving to f0bfc22eeefb6b16004dd6bd5129059a046bf3e9. It does not include this unreleased work. Existing SHA consumers remain pinned; adopting a future release and re-pairing lockfiles is separate integration work.
