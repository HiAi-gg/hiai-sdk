# Human release checklist — `@hiai-gg/project-machine-contract`

Owner-only. Automation on DEV-01 must not `git push`, tag, or publish. Coordinator and GitHub stay with the owner.

Wire/schema stays **`0.1.0`** (`PROJECT_MACHINE_CONTRACT_VERSION`). Package version (`PACKAGE_VERSION`, currently `0.1.3`) tracks the TypeScript surface only. Never retag an existing `v*` tag.

## Before a package bump

- [ ] Working tree is the canonical checkout `/mnt/data/projects/project-machine-contract` (no copies, no worktrees).
- [ ] `PACKAGE_VERSION` in `src/contract.ts` matches `package.json` `version` and is **not** equal to `PROJECT_MACHINE_CONTRACT_VERSION`.
- [ ] `RELEASE_GIT_TAG` is `v` + package version; `RELEASE_GITHUB_PIN` is `github:HiAi-gg/project-machine-contract#v<package>`.
- [ ] `bun install --frozen-lockfile` then `bun run typecheck` then `bun test` pass on the canonical checkout at the intended release commit; verify tracked source is clean, without creating project copies.
- [ ] No second `contract.ts` / forked `ApprovalBinding` in this tree (`src/types.ts` is a re-export only).
- [ ] Consumers still negotiate **wire** `0.1.0`. Do not teach clients to compare package versions on the wire.

## Cut the version (local only)

1. Land contract commits on `main`.
2. Bump `package.json` `version` and `PACKAGE_VERSION` in the same commit.
3. Create the annotated tag locally: `git tag -a v<version> -m "project-machine-contract v<version>"` on that commit.
4. **Stop.** Do not push.

## Remote (owner, GitHub `HiAi-gg`)

5. Owner runs: `git push origin main v<version>`.
6. Until that tag exists on GitHub, release hosts cannot install `github:#v<version>`. DEV-01 consumers keep `file:…/project-machine-contract`.
7. After the tag is public, release / Coolify branches switch to `github:HiAi-gg/project-machine-contract#v<version>` (never `#main`, never a floating branch). SHA pins are an allowed freeze, not the documented release pin.
8. Consumer `package.json` and `bun.lock` change together. Re-run that consumer's typecheck/test.

## Forbidden

- Push or tag from an agent, CI job, or DEV-01 automation.
- Moving an existing annotated tag.
- Publishing this private package to npm.
- Forking this library into `webs`, `hiai-kit`, `hiai-admin`, `hiai-post`, or a site tree.

## Current coordinator mandate — 2026-09-13

The owner explicitly authorized this portfolio coordinator to push independently accepted source changes to existing GitHub repositories. That scoped mandate permits the source commit on main in this run. It does not request publishing a new package version or changing tags. Remote v0.1.3 already exists and resolves to f0bfc22eeefb6b16004dd6bd5129059a046bf3e9; preserve it. New changes on main remain unreleased.

## 2026-09-15 night

Grok implements in this tree; Codex reviews and accepts. Project `AGENTS.md` still: owner alone pushes and tags. Do not retag `v0.1.3`. Do not publish npm. Unreleased freshness/replay on `main` (`507c7de`) needs a **new** package version if it is to be a release pin. This night does not cut that version.
