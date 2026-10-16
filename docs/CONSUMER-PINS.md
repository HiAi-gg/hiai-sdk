# Consumer migration pins

The wire protocol remains `0.1.0`; the package target is `@hiai-gg/hiai-sdk` `0.2.0`. Consumers must wait for the owner to rename the existing private repository and publish the immutable `v0.2.0` tag before changing manifests or lockfiles.

| Consumer | Current local checkout | Migration status |
|---|---|---|
| hiai-kit | Present; dirty owner worktree | Not migrated |
| hiai-post | Present; dirty owner worktree | Not migrated |
| hiai-admin | Present; clean working tree | Not migrated |
| webs | Not cloned on DEV-01 | Vendor behavior inspected remotely; not migrated |
| croco | Not cloned on DEV-01 | Vendor behavior inspected remotely; not migrated |
| expatflow | Not cloned on DEV-01 | Vendor behavior inspected remotely; not migrated |

Target release pin: `github:HiAi-gg/hiai-sdk#v0.2.0`. Local `file:` dependencies are temporary validation links and must not enter release commits.

Historical consumer pins to `HiAi-gg/project-machine-contract` remain valid provenance for the old release. They are not the migration target. Preserve tag `v0.1.3`; do not move or delete old tags.

Kit's branch policy requires work on its canonical `main`; this checkout has unrelated owner changes. Its release gate is `bun run release:check`. Consumer migrations need isolated review and exact commit-SHA evidence after the new release tag is verified.
