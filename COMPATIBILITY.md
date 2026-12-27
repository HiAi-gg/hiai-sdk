# Compatibility Matrix — `@hiai-gg/hiai-sdk` v1.8.0

| Layer | Version / Protocol | Status |
|---|---|---|
| `@hiai-gg/hiai-sdk` | `1.8.0` | Current |
| Project Machine wire protocol | `0.1.0` | Preserved — wire-compatible with `@hiai-gg/project-machine-contract` at `f0bfc22` (`0.1.3`) |
| Storefront server-to-server contract | `webs-store/1` | Supported via `@hiai-gg/hiai-sdk/server` |
| `@hiai-gg/hiai-ui` | `>=1.8.0 <2.0.0` | Synced (11 theme styles, 13 fonts, 7 emoji packs) |
| Legacy Sites API | `/api/v1/sites` | Preserved |
| Studio Sites API | `/api/sites` | Supported (`apiMode: 'studio'`) |
| Forms API | `/api/v1/forms` | Extended with `tour_inquiry` |
| Markets | `eu`, `gb`, `ca`, `us`, `br` | Decoupled from language |

## `@hiai-gg/project-machine-contract` (`f0bfc22`) Parity
- `@hiai-gg/hiai-sdk/machine` preserves wire schema `0.1.0`: `ProjectCapabilities`, operations, receipts, `ApprovalBinding`, HMAC approval proof, `isRejected`, and the `PROJECT_MACHINE_TRUST_MODE` boundary.
- Test/mock helper note: `crocoDiscoverCapabilities` was renamed to `studioDiscoverCapabilities` in `src/mock.ts` to keep the OSS package brand-neutral.

## Key Invariants
- `siteId` is always kept as a string (UUIDs, leading-zero strings like `"007"`, or stringified legacy numeric IDs) via `adaptLegacySiteId`.
- `price: null` means unknown price; `amountMinor: 0` means free.
- Offer redirect requests carry `offerId` only (`.strict()` rejects client-supplied `url` fields).
- Browser tour inquiries reject server-controlled CRM fields (`projectId`, `crmProject`, `permissions`, `serviceToken`, `authorization`, `tenantId`, `storeId`).
- Receipts omit PII (`name`, `email`, `phone`).
