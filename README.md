# `@hiai-gg/project-machine-contract`

Wire/schema stays ratified **`0.1.0`** (`PROJECT_MACHINE_CONTRACT_VERSION`). Package **`0.1.1`** (`v0.1.1`) only adds `InMemoryOperationStore.latest()` — do not retag `v0.1.0`. Canonical home: `/mnt/data/projects/project-machine-contract` · GitHub `HiAi-gg/project-machine-contract` (private). Do not fork copies into `webs`, `hiai-kit`, `hiai-admin`, or `hiai-post`.

Consume `file:../project-machine-contract` (this tree = 0.1.1). Pin `github:HiAi-gg/project-machine-contract#v0.1.1` when you need `latest()`, or `#v0.1.0` when you only need the ratified wire. Do not depend on untagged `main`.

Handshake of Teams 1/2/4 is encoded in `src/contract.ts`.

| Surface | Owner |
|---|---|
| ProjectCapabilities / ProjectOperation | Team 2 |
| Kit usage / orchestration | Team 1 |
| Approval workflow | Team 1 Kit/Post (`authority`: `hiai-kit` \| `hiai-post`) |
| Admin visualization | Team 4 consumer |
| Runner/worker | separate contour |

```bash
cd /mnt/data/projects/project-machine-contract
bun test
```
