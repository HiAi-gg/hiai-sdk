# Owner release checklist — `@hiai-gg/hiai-sdk`

## Before the rename

- [ ] Review the SDK diff against GitHub main `9608394319014f5712bbbe9febd68542f6e3ef54`.
- [ ] Confirm `bun install --frozen-lockfile`, `bun run typecheck`, and `bun test` on the accepted commit.
- [ ] Keep protocol version `0.1.0`, routes, request fields, and `ProjectMachine*` names unchanged.
- [ ] Preserve all existing tags, especially `v0.1.3`.

## Owner-controlled repository and release steps

1. Rename the existing private repository `HiAi-gg/project-machine-contract` to `HiAi-gg/hiai-sdk`. Preserve history, tags, PRs, and access. Do not create a replacement repo under the old name; the redirect depends on keeping that name unused.
2. Update the local checkout remote to `https://github.com/HiAi-gg/hiai-sdk.git` and verify it reaches the same repository ID, history, and tags.
3. Verify the renamed repository, default branch, Actions access, and existing pinned-install behavior.
4. After accepting the SDK commit, create and push annotated tag `v0.2.0`. The tag must point to the exact reviewed commit.
5. Verify the tag resolves to that commit and that a clean GitHub Actions install can fetch the private dependency.
6. Only then migrate consumers to `github:HiAi-gg/hiai-sdk#v0.2.0`, updating manifest and lockfile together.
7. Never publish this package to npm in this release.

Repository rename, push, and tag creation are owner steps. This working branch does not perform them.

## Rollback

Keep the previous consumer manifests and lockfiles and any prior images. Roll back each consumer by reverting its migration commit. Never move the SDK release tag.
