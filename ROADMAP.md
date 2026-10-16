# Roadmap — hiai-sdk

The SDK 0.2.0 implementation is on local branch `agent/hiai-sdk-rename`, commit `a7bdbffd51c6f1d8ddd029dc9191550c28c1a886`. Wire version remains 0.1.0. The branch is not pushed or tagged.

## Release gate

The repository owner must rename the existing private `HiAi-gg/project-machine-contract` repository to `HiAi-gg/hiai-sdk`, review the implementation, and publish immutable tag `v0.2.0`. Preserve all existing tags and history. The new repository name currently returns 404, so do not migrate consumer lockfiles yet.

## After the tag

Migrate Kit, Post, Admin, Webs, Croco, and ExpatFlow in isolated changes. Remove vendor copies only after their full behavior is represented and tested in the SDK. Verify private GitHub access in CI/container builds without embedding credentials. Record each consumer SHA, pin, and required checks in [docs/CONSUMER-PINS.md](docs/CONSUMER-PINS.md).
