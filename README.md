# `@hiai-gg/project-machine-contract`

Ratified **`0.1.0`**. Canonical home: `/mnt/data/projects/project-machine-contract` · GitHub `HiAi-gg/project-machine-contract` (private). Do not fork copies into `webs`, `hiai-kit`, `hiai-admin`, or `hiai-post`. Consume via `file:../project-machine-contract` or `github:HiAi-gg/project-machine-contract#v0.1.0`.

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
