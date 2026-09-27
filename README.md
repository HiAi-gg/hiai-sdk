# `@hiai-gg/project-machine-contract`

Wire/schema stays ratified **`0.1.0`** (`PROJECT_MACHINE_CONTRACT_VERSION`). Package **`0.1.3`** (`PACKAGE_VERSION`) adds HMAC approval proofs, `isRejected`, the fail-closed approval trust boundary (`PROJECT_MACHINE_TRUST_MODE`); `0.1.1` (`v0.1.1`) only added `InMemoryOperationStore.latest()` — never retag an existing version. Canonical home: `/mnt/data/projects/project-machine-contract` · GitHub `HiAi-gg/project-machine-contract` (private). Do not fork copies into `webs`, `hiai-kit`, `hiai-admin`, or `hiai-post`.

## Unreleased changes on main

Approval freshness and consumed-proof replay are local development changes after the already published v0.1.3 tag. They are not part of that release. A future release requires a new version; never move v0.1.3.

### Public verification migration

`DEFAULT_PUBLIC_VERIFY_HOSTS` stays the fail-closed list: `127.0.0.1`, `localhost`, `192.168.1.111`, `webs.cool`, `croco.team`. Do not add project domains to that list.

`resolvePublicVerifyUrl` joins a root-absolute path under the base URL's directory. `/articles/id?lang=ru` on `http://192.168.1.111/tourlark` is `http://192.168.1.111/tourlark/articles/id?lang=ru`. An origin with no path is unchanged.

Callers on any other host pass that site's canonical origin. `site` replaces the default allowlist for the call:

```ts
await verifyPublicArticleTranslation({
  site: {
    canonicalOrigin, // "https://thecupof.com" or "http://192.168.1.111/tourlark"
    allowHosts: ["www.example.com"], // optional exact hosts; no wildcards or loopback extras
  },
  articleId,
  targetLocale,
  sourceLocale,
  revision,
  sourceArticleRevision,
  fetch,
});
```

- `publicBaseUrl`, when also set, must be the same origin, port, and base path. A mismatch is `site_policy_invalid` and does not fetch.
- `resolvePublicTranslationVerifyUrl` needs the same `site`. A projection fetcher that rebuilds the URL without it will disagree once the base path is preserved.
- With `site`, public JSON `canonical` must equal `expectedPublicTranslationCanonical({ canonicalOrigin, articleId, targetLocale })`, and `locale` must be the target locale (`public_canonical_missing`, `public_canonical_mismatch`, `public_locale_mismatch`).
- Redirects are not followed (`redirect_denied`). `classifyDisallowedPublicRedirect` reports `external` or `loopback` (loopback includes link-local and IPv4-mapped literals).
- `policy.allowHosts` still replaces the default list when `site` is omitted. Prefer `site`. Legacy `isAllowedPublicVerifyUrl` still suffix-matches; `site.allowHosts` is exact.
- Wire stays `0.1.0`. Package version stays `0.1.3` until a release tag. Pin the new commit SHA. This change is not pushed.

## Pinning

| Where | Pin | Why |
|---|---|---|
| DEV-01 trees (`webs`, `croco`, `hiai-kit`, `hiai-post`, `hiai-admin`, `expatflow`) | `"file:../project-machine-contract"` (relative to the consumer's `package.json`) | Same working tree, no publish step; `bun install --frozen-lockfile` stays reproducible because the lockfile records the resolved file path, not a hash. |
| Release / Coolify / any host that is not DEV-01 | `"github:HiAi-gg/project-machine-contract#v0.1.3"` | Immutable annotated tag on the reviewed SHA. Never `#main`, never a floating branch. |

Release procedure for a new pin (one concern per step, no push from DEV-01 automation):

1. Land the contract commits on `main`; `bun install --frozen-lockfile && bun run typecheck && bun test` must pass in a clean `git archive` of `HEAD` (see `isolated-build-pack` evidence in the launch manifest).
2. Bump `version` in `package.json` in its own commit; create the annotated tag `v<version>` on that commit locally.
3. **Push is a human action** (repo owner, GitHub `HiAi-gg`): `git push origin main v<version>`. Until the tag is on GitHub the `github:#v<version>` pin is *not installable* anywhere except DEV-01, and consumers must keep `file:`.
4. Consumers switch `file:` → `github:#v<version>` in their release branch only, run `bun install` (lockfile changes), commit `package.json` + `bun.lock` together, then re-run their own lint/typecheck/test/build.

Runtime version check: `PROJECT_MACHINE_CONTRACT_VERSION` (wire) is what services negotiate; the package version only tracks the TypeScript surface. Helpers: `classifyContractPin`, `isAllowedContractPin`, `RELEASE_GITHUB_PIN`. Inventory of current DEV-01 consumers: [`docs/CONSUMER-PINS.md`](docs/CONSUMER-PINS.md). Owner-only tag/push checklist: [`docs/RELEASE.md`](docs/RELEASE.md).

CI: `.github/workflows/ci.yml` runs `bun install --frozen-lockfile`, `bun run typecheck`, and `bun test`. That workflow does not push or tag.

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
