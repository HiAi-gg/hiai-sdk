# Changelog

All notable changes to `@hiai-gg/hiai-sdk` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and package versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Wire protocol version (`0.1.0`) is tracked independently.

## [1.8.3] - 2026-12-27

### Fixed
- **Clean consumer `@hiai-gg/hiai-sdk/server` import (`logger.ts`):** Only enables the `pino-pretty` transport when `pino-pretty` is resolvable via `createRequire(import.meta.url).resolve('pino-pretty')`, falling back to plain JSON `pino` so importing `@hiai-gg/hiai-sdk/server` in non-production environments without `pino-pretty` installed no longer throws `unable to determine transport target for "pino-pretty"`.
- **Tarball hygiene:** Added `!examples/**/*.test.ts` to `package.json` `files` so published tarballs ship `0` test files.

## [1.8.2] - 2026-12-27

### Added
- **Direct GitHub tag installation with prebuilt `dist/`:** Clean release tags (`oss/v1.8.2` / `v1.8.2`) now include compiled ESM `dist/` (`0` test files, incl. `dist/site-server/crm.sql`) alongside a guarded `prepare` script so `bun add github:HiAi-gg/hiai-sdk#v1.8.2` and `npm install github:HiAi-gg/hiai-sdk#v1.8.2` work in empty projects without manual build steps.
- **Documentation:** Updated `README.md` with GitHub tag, Release tarball, and npm install instructions; documented `./machine` wire `0.1.0` parity with `@hiai-gg/project-machine-contract` at `f0bfc22` (`0.1.3`) in `README.md` and `COMPATIBILITY.md`.

## [1.8.1] - 2026-12-26

### Added
- **Compiled Node.js + Bun ESM distribution (`dist/*.js` + `*.d.ts` + `dist/site-server/crm.sql`):** Added `scripts/build.ts` and `tsconfig.build.json` so external Node.js, Vite, and Bun consumers can import compiled ESM without transpiling `node_modules`.
- **Clean tarball & npm metadata:** Removed all `*.test.ts` files from the published package (ships `dist/` only), added `publishConfig`, `bugs`, `keywords`, `./crm.sql` export, and `.github/workflows/publish.yml` (OIDC provenance).

## [1.8.0] - 2026-12-26

### Added
- Exact `webs-store/1` storefront schemas (`storefront.ts`, `bindings.ts`, `errors.ts` including `ALREADY_USED` and `AdminRequestReceiptSchema`).
- Server-only `signWebsServiceToken` (HS256, `<=60s` TTL) and `createAdminIntegrationClient` in `@hiai-gg/hiai-sdk/server`.
- Strict `parseStorefrontMarket` / `adaptLegacyRegionToMarket` (throws `SdkError` on invalid market codes instead of defaulting silently to `EU`).
- String `SiteSummary.id` preserving UUIDs and leading-zero IDs (legacy numeric IDs via `adaptLegacySiteId` / `adaptLegacySiteSummary`).
- Transactional CRM outbox (`src/site-server/crm.sql`, `enqueueCrm`, `enqueueTourRequest` with phone-only support and explicit marketing consent).
- Studio, Template, Domain, Discover, Directory, Travel, and `@hiai-gg/hiai-sdk/geo` (WGS-84 spherical math) contracts.
- Shared synthetic fixtures (`fixtures/webs-shared-dataset.json`), mock fetch adapter (`@hiai-gg/hiai-sdk/testing`), `MIGRATION.md`, and `COMPATIBILITY.md`.

### Fixed
- Added `LICENSE`, `SECURITY.md` (`hi@hiai.gg`), and `CHANGELOG.md`; removed internal ops/agent files and cleaned OSS fixtures & comments.
- Replaced hardcoded sibling repo test path with portable relative resolution in `src/contracts/v18.test.ts`.
