# `@hiai-gg/project-machine-contract`

Draft **`0.1.0-draft`**. Not ratified `0.1.0`. Isolated location: `/mnt/data/work/project-machine-contract`. Do not copy the canonical package into `webs`, `hiai-kit`, or `hiai-admin`.

Handshake of Teams 1/2/4 is encoded in `src/contract.ts`.

| Surface | Owner |
|---|---|
| ProjectCapabilities / ProjectOperation | Team 2 |
| Kit usage / orchestration | Team 1 |
| Approval workflow | Team 1 Kit/Post (`authority`: `hiai-kit` \| `hiai-post`) |
| Admin visualization | Team 4 consumer |
| Runner/worker | separate contour |

```bash
cd /mnt/data/work/project-machine-contract
bun test
```

Consumers depend via `file:/mnt/data/work/project-machine-contract`. Version strings on the wire and in Admin copy MUST be `0.1.0-draft` until Croco discover + Webs write E2E and joint ratification.
