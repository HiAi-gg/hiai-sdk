# `@hiai-gg/hiai-sdk` Migration Guide (v1.0)

## From `@hiai-gg/hiai-sdk` v0.2.x → v1.0

- **Zero breaking changes to Project Machine wire `0.1.0`:** `.`, `./contract`, `./client`, `./server`, `./testing` preserve all `ProjectMachine*` exports.
- New explicit subpath: `@hiai-gg/hiai-sdk/machine`.
- **OSS-clean default verify hosts:** `DEFAULT_PUBLIC_VERIFY_HOSTS` now defaults strictly to `['127.0.0.1', 'localhost']`. Pass explicit `site: { canonicalOrigin, allowHosts }` when verifying external hosts.

## From `@webs/sdk` → `@hiai-gg/hiai-sdk`

1. Replace `@webs/sdk` with `@hiai-gg/hiai-sdk` in `package.json`.
2. Update imports:
   - `@webs/sdk/contracts` → `@hiai-gg/hiai-sdk/contracts`
   - `@webs/sdk/client` → `@hiai-gg/hiai-sdk/client` (`createWebsClient` remains available as an alias for `createSiteClient`)
   - `@webs/sdk/server` → `@hiai-gg/hiai-sdk/server`
3. Update `resolveCanonicalHost` callers to pass an explicit `fallback` domain (the hardcoded default has been removed for OSS cleanliness).
