# Deltas — project-machine-contract

Library, not an app. No Postgres, Redis, Caddy, or SeaweedFS.

- Canonical package home. Do not fork copies into consumer trees.
- Wire `0.1.0` (`PROJECT_MACHINE_CONTRACT_VERSION`) is independent of package `0.1.3`.
- Fixture HMAC trust requires `PROJECT_MACHINE_TRUST_MODE=fixture` and is refused when `NODE_ENV=production`.
- Owner alone pushes and tags. See `docs/RELEASE.md`.
