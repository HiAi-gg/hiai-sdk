# @hiai-gg/hiai-sdk

[![License: MIT](https://img.shields.io/badge/license-MIT-teal.svg)](./LICENSE)
[![Version](https://img.shields.io/badge/version-1.8.1-127d77.svg)](./CHANGELOG.md)
[![npm](https://img.shields.io/npm/v/%40hiai-gg%2Fhiai-sdk.svg)](https://www.npmjs.com/package/@hiai-gg/hiai-sdk)
[![Wire Protocol](https://img.shields.io/badge/wire-0.1.0-0ea5e9.svg)](./COMPATIBILITY.md)

Zero-Svelte **TypeScript 6** SDK for the **HiAi** ecosystem: Project Machine wire protocol (`0.1.0`), `webs-store/1` storefront & Studio contracts (Zod), strict market/locale parsing, geospatial math, browser HTTP client, and server-only utilities (HS256 service tokens, transactional CRM outbox, S3/SeaweedFS, Stripe, Mail, JWT, Better Auth).

- **Companion UI Library:** [`@hiai-gg/hiai-ui`](https://github.com/HiAi-gg/hiai-ui) — live playground at [https://hiai.gg/ui](https://hiai.gg/ui)
- **Migration Guide:** [MIGRATION.md](./MIGRATION.md)
- **Compatibility Matrix:** [COMPATIBILITY.md](./COMPATIBILITY.md)

---

## Install

```bash
bun add @hiai-gg/hiai-sdk
```

Or pin an exact immutable GitHub tag / commit SHA:

```json
{
  "dependencies": {
    "@hiai-gg/hiai-sdk": "github:HiAi-gg/hiai-sdk#v1.8.1"
  }
}
```

> **Note:** Wire protocol version (`PROJECT_MACHINE_CONTRACT_VERSION = "0.1.0"`) is negotiated independently from the npm package version (`PACKAGE_VERSION = "1.8.1"`).

---

## Subpath Exports

| Subpath | Runtime | Purpose |
|---|---|---|
| `@hiai-gg/hiai-sdk` | Isomorphic | Unified root re-exports (wire contract + site contracts + compatibility helpers) |
| `@hiai-gg/hiai-sdk/machine` | Isomorphic | Project Machine `0.1.0` protocol types, discovery, receipts, pin classification |
| `@hiai-gg/hiai-sdk/contract` | Isomorphic | Canonical protocol contract & pure validation helpers |
| `@hiai-gg/hiai-sdk/contracts` | Isomorphic | Zod schemas: `webs-store/1` storefronts, Studio templates/revisions, Discover, Directory, Travel, forms, consent, SEO, i18n, theme prefs (`THEME_STYLES`, `FONT_PRESET_IDS`, `SCROLLBAR_STYLES`, `EMOJI_PACK_IDS`) |
| `@hiai-gg/hiai-sdk/geo` | Isomorphic | Zod geospatial schemas & WGS-84 spherical geodesic math |
| `@hiai-gg/hiai-sdk/client` | Browser / Fetch | Bounded HTTP client (`createSiteClient`, `createWebsClient`, `createProjectMachineClient`), timeouts, abort signals, polling |
| `@hiai-gg/hiai-sdk/server` | **Node / Bun only** | `createAdminIntegrationClient`, `signWebsServiceToken` (HS256 `<=60s`), `enqueueCrm`, `enqueueTourRequest`, `crm.sql`, HMAC approval checks, S3, Stripe, Mail, JWT, Better Auth |
| `@hiai-gg/hiai-sdk/testing` | Test only | Synthetic fixtures (`WEBS_SHARED_DATASET`), `createMockWebsFetch`, mock adapters |

> **Security boundary:** Never import `@hiai-gg/hiai-sdk/server` from browser/client bundles. `src/entrypoints.test.ts` enforces that crypto, env access, HS256 signing, and CRM outbox SQL stay strictly server-only.

---

## Quick Examples

### Storefront Market & Client (`isomorphic` / `client`)

```ts
import { parseStorefrontMarket } from '@hiai-gg/hiai-sdk/contracts';
import { createSiteClient } from '@hiai-gg/hiai-sdk/client';

// Strict parsing — throws SdkError('validation', 'VALIDATION_FAILED') on invalid codes
const market = parseStorefrontMarket('br');

const client = createSiteClient({
  baseUrl: 'https://api.example.com',
  allowedOrigins: ['https://api.example.com'],
});
```

### Server-to-Server `webs-store/1` Integration (`@hiai-gg/hiai-sdk/server`)

```ts
import {
  createAdminIntegrationClient,
  signWebsServiceToken,
} from '@hiai-gg/hiai-sdk/server';

const token = signWebsServiceToken({
  secret: process.env.WEBS_ADMIN_HS256_SECRET!,
  siteId: '007', // string IDs preserved (UUIDs and leading-zero IDs)
  scope: ['storefront:read'],
  ttlSeconds: 60, // capped at <= 60s
});

const admin = createAdminIntegrationClient({
  baseUrl: process.env.ADMIN_API_ORIGIN!,
  token,
});
```

### Transactional CRM Outbox (`@hiai-gg/hiai-sdk/server`)

Install `src/site-server/crm.sql` once per PostgreSQL database, then enqueue on the **same transaction** as your lead/inquiry write:

```ts
import { enqueueTourRequest } from '@hiai-gg/hiai-sdk/server';

await enqueueTourRequest(tx, {
  siteId: 'site-uuid',
  tourId: 'tour-coast-5d',
  phone: '+351000000000', // phone OR email is valid — no fake emails needed
  adults: 2,
  children: 0,
  marketingConsent: false,
});
```

---

## Public Article Verification

`DEFAULT_PUBLIC_VERIFY_HOSTS` stays fail-closed (`127.0.0.1`, `localhost`, `example.com`, `studio.example.com`). Callers on any production site pass that site's canonical origin via `site`:

```ts
await verifyPublicArticleTranslation({
  site: { canonicalOrigin: 'https://site.example.com' },
  articleId,
  targetLocale,
  sourceLocale,
  revision,
  sourceArticleRevision,
  fetch,
});
```

---

## HiAi Ecosystem

- [HiAi](https://hiai.gg) — Ecosystem hub & UI playground (`https://hiai.gg/ui`)
- [`@hiai-gg/hiai-ui`](https://github.com/HiAi-gg/hiai-ui) — Companion Svelte 5 design system (11 styles, 38 palettes, DocsMint.com editor)
- [DocsMint.com](https://docsmint.com) · [Lark.Tours](https://lark.tours) · [ExpatFlow.com](https://expatflow.com) · [Croco.Team](https://croco.team) · [GoalsPlanning.com](https://goalsplanning.com)
- **HiAi-Admin** · **HiAi-Observe** · **HiAi-Sound**

---

## Development & Verification

```bash
bun run check:oss   # OSS hygiene & secret/leak gate
bun run typecheck   # tsc --noEmit
bun test            # Full unit & contract test suite
bun run check       # Runs all three checks above
```

---

## Documentation & Governance

- [MIGRATION.md](./MIGRATION.md) — Migrating to v1.8.0 & `webs-store/1` error table
- [COMPATIBILITY.md](./COMPATIBILITY.md) — Supported styles, languages, and wire pins
- [CHANGELOG.md](./CHANGELOG.md) — Release notes
- [SECURITY.md](./SECURITY.md) — Vulnerability reporting (`hi@hiai.gg`)
- [LICENSE](./LICENSE) — MIT © HiAi
