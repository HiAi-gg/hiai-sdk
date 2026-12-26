# `@hiai-gg/hiai-sdk` Migration Guide (v1.8.0)

## From `@webs/sdk` → `@hiai-gg/hiai-sdk`

1. Replace `@webs/sdk` with `@hiai-gg/hiai-sdk` (`1.8.0`) in `package.json`.
2. Update imports:
   - `@webs/sdk/contracts` → `@hiai-gg/hiai-sdk/contracts`
   - `@webs/sdk/client` → `@hiai-gg/hiai-sdk/client` (`createWebsClient` remains available alongside `createSiteClient`)
   - `@webs/sdk/server` → `@hiai-gg/hiai-sdk/server` (includes `enqueueCrm`, `enqueueTourRequest`, `crm.sql`, `signWebsServiceToken`, `createAdminIntegrationClient`)
   - `@webs/sdk/testing` → `@hiai-gg/hiai-sdk/testing` (`WEBS_SHARED_DATASET`, `createMockWebsFetch`)
3. **String `siteId`**: `SiteSummary.id` is now `string` (preserving UUIDs and leading-zero strings like `"007"`). Use `adaptLegacySiteId(id)` / `adaptLegacySiteSummary(raw)` when reading numeric legacy rows from `/api/v1/sites`. Never coerce via `Number(siteId)`.
4. **CRM Form Outbox** (ported from `webs-sdk` commit `8eba736`):
   - Install `src/site-server/crm.sql` once per PostgreSQL database (creates `webs_crm.outbox`, `webs_crm.capture_row`, `webs_crm.enqueue`).
   - Call `enqueueCrm(tx, event)` or `enqueueTourRequest(tx, input)` on the **same transaction connection** that inserted the lead/request. Use either a trigger OR explicit enqueue — never both.
   - Phone OR email is sufficient for tour requests; never send placeholder emails or browser-supplied `projectId`/CRM permissions.
5. **`webs-store/1` Server-to-Server Client**:
   - Import `createAdminIntegrationClient` and `signWebsServiceToken` **only** from `@hiai-gg/hiai-sdk/server` (never in browser bundles).
   - Tokens are HS256 JWTs (`iss: "urn:webs:api"`, `aud: "urn:hiai:admin"`, `exp - iat <= 60`).
   - Use `parseStorefrontMarket(raw)` for storefront markets (`eu`, `gb`, `ca`, `us`, `br`, or any lowercase 2–8 letter code) — throws `SdkError('validation', 'VALIDATION_FAILED')` on invalid values instead of silently falling back to `EU`.
6. **Canonical Host**: pass an explicit `fallback` domain to `resolveCanonicalHost` (hardcoded brand defaults were removed for OSS hygiene).

## `webs-store/1` Error Codes

| HTTP | Code | `SdkErrorCode` | Retryable |
|---:|---|---|---|
| `401` | `UNAUTHORIZED` | `auth` | No |
| `403` | `SITE_MISMATCH`, `BINDING_DISABLED`, `DRAFT_IS_PREVIEW_ONLY` | `forbidden` | No |
| `404` | `BINDING_NOT_FOUND`, `PROJECT_NOT_FOUND`, `STORE_NOT_FOUND`, `CATALOG_NOT_PUBLISHED`, `OFFER_NOT_FOUND`, `REQUEST_NOT_RECEIVED` | `not_found` | No |
| `409` | `OPERATION_PAYLOAD_MISMATCH`, `SITE_BOUND_TO_ANOTHER_PROJECT`, `BINDING_CONFLICT`, `STORE_CONFLICT`, `REVISION_CONFLICT`, `ALREADY_USED` | `conflict` | No |
| `410` | `OFFER_DISABLED` | `gone` | No |
| `422` | `VALIDATION_FAILED` | `validation` | No |
| `429` | Rate limit | `rate_limit` | Yes |
| `5xx` | Upstream transient | `transient` | Yes |

## Backward Compatibility
- Project Machine wire protocol remains `0.1.0` (`.`, `./machine`, `./contract`, `./client`, `./server`, `./testing`).
- Legacy `/api/v1/sites` remains supported alongside Studio `/api/sites` (`apiMode: 'studio'`).
