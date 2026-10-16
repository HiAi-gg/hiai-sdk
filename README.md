# `@hiai-gg/hiai-sdk`

Wire/schema remains **`0.1.0`** (`PROJECT_MACHINE_CONTRACT_VERSION`). SDK package version is **`0.2.0`** (`PACKAGE_VERSION`). This release preserves `ProjectMachine*` names and the existing HTTP protocol while adding a modular SDK, bounded client requests, runtime response checks, and reliable polling.

## Protocol and compatibility

Capabilities and receipts must carry protocol version `0.1.0`; additive response fields are allowed. Package renaming does not change routes, request fields, or `ProjectMachine*` symbols.

## Import surfaces

- `/contract`: protocol types, constants, and pure validation.
- `/client`: HTTP operations, polling, and typed client errors.
- `/server`: HMAC approval checks and operation storage.
- `/testing`: fixtures, mocks, and test approvals.
- Root import: compatibility exports for the existing API.

The client timeout defaults to 10 seconds. Pass `{ signal, timeoutMs }` to any client call to override one request. Submit is never retried automatically. If its result is uncertain, keep the same idempotency key and poll the operation. See [the mock-only example](examples/client.ts).


The SDK source is based on GitHub main `9608394319014f5712bbbe9febd68542f6e3ef54`. Existing tags, especially `v0.1.3`, remain unchanged.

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
- Wire stays `0.1.0`.

## Pinning

| Where | Pin | Why |
|---|---|---|
| Local development | `file:../hiai-sdk` | Temporary local link for validation only; do not commit it to a release branch. |
| Release / CI / Coolify | `github:HiAi-gg/hiai-sdk#v0.2.0` | Use only after the owner renames the existing repository and verifies the immutable tag. Never use a floating branch. |

Follow the owner-controlled rename and release sequence in [docs/RELEASE.md](docs/RELEASE.md). Do not commit local `file:` dependencies to consumer release branches.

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
cd /mnt/data/projects/hiai-sdk
bun test
```
