/**
 * HiAi SDK — Project machine protocol contract
 * Wire version 0.1.0 is independent of package releases.
 * Historical package additions: 0.1.1 latest(); 0.1.2 stable fingerprints and HMAC;
 * 0.1.3 isRejected and PROJECT_MACHINE_TRUST_MODE.
 * SDK 0.2.0 adds focused modules and a bounded, validated HTTP client. It retains
 * approval freshness and consumed-proof replay. Routes and wire fields stay unchanged.
 * Unreleased article-translation draft/get/publish ids and locale metadata are additive.
 * Translation payloads require opaque sourceArticleRevision. Source-head CAS is the site adapter's.
 * Public verification stays fail-closed on DEFAULT_PUBLIC_VERIFY_HOSTS unless the caller
 * passes PublicVerifySitePolicy for that site's canonical origin and base path.
 * site.articleHtmlPath is the trusted final HTML canonical prefix (default `/articles`).
 * The anonymous JSON proof URL stays `/articles/:id?lang` and is never taken from the payload.
 *
 * Do not fork copies into HiAi-Kit / HiAi-Post / HiAi-Admin / each site.
 * Canonical package home: GitHub HiAi-gg/hiai-sdk.
 *
 * Ownership:
 *   ProjectCapabilities / ProjectOperation → protocol contract
 *   Kit usage / orchestration → HiAi-Kit
 *   Approval workflow → HiAi-Kit / HiAi-Post (authority is never HiAi-Admin)
 *   Admin visualization/configuration → HiAi-Admin consumer
 *   Runner/worker execution → separate contour; do not mix
 *
 * Not owned here — reference only:
 *   Tasks, execution request, routing, autonomy policy → HiAi-Kit
 *   EditorialContext, material/revision linkage → HiAi-Kit / HiAi-Post
 *   Worker/runner protocol → separate contour
 *   Source connectors (Telegram, etc.) → not ProjectCapabilities
 *
 * Existing project HTTP stays compatible until a separate migration.
 */
export declare const PACKAGE_NAME: "@hiai-gg/hiai-sdk";
/** npm/git package version. Not the wire/schema version services negotiate. */
export declare const PACKAGE_VERSION: "1.8.2";
export declare const schemaVersion: "0.1.0";
export declare const PROJECT_MACHINE_CONTRACT_VERSION: "0.1.0";
export declare const DRAFT_CONTRACT_VERSION: "0.1.0-draft";
export declare const RELEASE_GIT_TAG: "v1.8.2";
export declare const RELEASE_GITHUB_PIN: "github:HiAi-gg/hiai-sdk#v1.8.2";
/** @deprecated Ratified. Old draft label; not the wire version. */
export declare const UNRATIFIED_RELEASE_VERSION: "0.1.0-draft";
export declare function isDraftContractVersion(value: string): boolean;
export type ContractPinKind = "dev-file" | "release-tag" | "immutable-sha" | "forbidden-float";
/**
 * Classify a consumer dependency spec for this package.
 * Local dev: `file:…/hiai-sdk`. Release: annotated tag pin.
 * Full SHA is immutable freeze until the owner publishes the tag. `#main` is never allowed.
 */
export declare function classifyContractPin(spec: string): ContractPinKind;
export declare function isAllowedContractPin(spec: string): boolean;
/** Canonical project-side discover. Do NOT use `/api/capabilities` as shared contract. */
export declare const PROJECT_CAPABILITIES_PATH: "/api/v1/project-capabilities";
export declare const OPERATIONS_PATH: "/api/v1/operations";
export declare function operationReceiptPath(operationId: string): string;
/**
 * Admin BFF only. Fetches Project API GET /api/v1/project-capabilities
 * and returns the same semantic contract. NOT a new project standard.
 */
export declare const ADMIN_BFF_CAPABILITIES_PATH_TEMPLATE: "/api/platform/projects/:projectId/capabilities";
export declare function adminBffCapabilitiesPath(projectId: string): string;
export declare const FORBIDDEN_SHARED_DISCOVER_PATH: "/api/capabilities";
/** Opaque. Kit/Post/Admin must not interpret the value. Never number on the wire. */
export type Revision = string;
export type ExpectedRevision = Revision;
export declare function isOpaqueRevision(value: unknown): value is Revision;
export declare function rejectNumericRevision(value: unknown): boolean;
/** Team 1 Kit/Post. Opaque revision of generated or edited material. */
export type Team1RevisionId = Revision;
/** Team 1 Kit. How approval is issued is out of scope. We only re-check the bind. */
export type Team1ApprovalId = string;
export type Team1TaskRef = {
    readonly ownedBy: "team-1-kit";
    readonly todo: "Task";
};
export type Team1EditorialContextRef = {
    readonly ownedBy: "team-1-kit-post";
    readonly todo: "EditorialContext";
};
export type Team1WorkerProtocolRef = {
    readonly ownedBy: "team-1-preliminary-team-3";
    readonly todo: "WorkerRunnerProtocol";
    readonly contour3: "deferred";
};
export type Availability = "up" | "down" | "degraded" | "unknown";
export type ProjectEnvironment = "dev" | "preview" | "production";
/**
 * Admin / consumer observation of a project adapter.
 * LIVE ≠ MOCK. OFFLINE (API unavailable) ≠ capability unsupported.
 * UNDISCOVERED = no live discover has succeeded yet.
 */
export type DiscoveryState = "LIVE" | "MOCK" | "UNDISCOVERED" | "OFFLINE";
export declare const DISCOVERY_STATES: readonly ["LIVE", "MOCK", "UNDISCOVERED", "OFFLINE"];
/**
 * Operation ids a project MAY expose. Not a CMS checklist.
 * Absence = unsupported for that project (GoalsPlanning has no articles.*).
 *
 * M1 (editorial / publication / media / moderation) does NOT include
 * forms.submit — that is a next-milestone extension (A6).
 *
 * Do NOT add messaging source capabilities (Telegram, etc.).
 * Three categories stay separate: source connector · project machine API · runner.
 *
 * Article translation ids are additive and outside M1. Absence still means unsupported.
 * They do not change articles.create / articles.update / articles.publish.
 */
export type ProjectOperationId = "capabilities.discover" | "articles.list" | "articles.get" | "articles.create" | "articles.update" | "articles.publish" | "articles.unpublish" | "articles.translations.draft" | "articles.translations.get" | "articles.translations.publish" | "pages.list" | "pages.get" | "pages.update" | "reviews.list" | "reviews.create" | "reviews.moderate" | "stories.list" | "stories.get" | "habits.list" | "habits.upsert" | "media.get" | "media.write" | "forms.submit";
export declare const M1_OPERATION_IDS: readonly ["capabilities.discover", "articles.list", "articles.get", "articles.create", "articles.update", "articles.publish", "articles.unpublish", "pages.list", "pages.get", "pages.update", "reviews.list", "reviews.create", "reviews.moderate", "media.get", "media.write"];
export declare const NEXT_MILESTONE_OPERATION_IDS: readonly ["forms.submit"];
/**
 * Locale-aware article translation. Not M1. Not forms.submit.
 * draft writes a non-public target locale, get reads it, publish is the only public transition.
 */
export declare const ARTICLE_TRANSLATION_OPERATION_IDS: readonly ["articles.translations.draft", "articles.translations.get", "articles.translations.publish"];
export type ArticleTranslationOperationId = (typeof ARTICLE_TRANSLATION_OPERATION_IDS)[number];
export declare function isM1Operation(id: string): boolean;
export declare function isArticleTranslationOperation(id: string): id is ArticleTranslationOperationId;
/** Mutating translation ops always bind an approval. get stays a read. */
export declare function articleTranslationRequiresApproval(operation: string): boolean;
export type ProjectOperationDescriptor = {
    readonly id: ProjectOperationId | (string & {});
    /** Capability: implemented in this project's API. Not policy. Not uptime. */
    readonly implemented: boolean;
    readonly requiresApproval?: boolean;
};
/**
 * Additive discover metadata. `languages` is not reused: a language list does not
 * advertise translation pairs. Absent or invalid metadata fail-closes translation ops.
 * Source and target are canonical locale tags (`en`, `pt-br`), never `*`.
 */
export type ArticleTranslationCapability = {
    readonly sourceLocales: readonly string[];
    readonly targetLocales: readonly string[];
};
export type ProjectCapabilities = {
    readonly projectId: string;
    readonly contractVersion: typeof PROJECT_MACHINE_CONTRACT_VERSION | (string & {});
    readonly environment: ProjectEnvironment;
    /** Now. Unavailable ≠ unsupported. */
    readonly availability: Availability;
    readonly operations: readonly ProjectOperationDescriptor[];
    readonly languages?: readonly string[];
    /** Optional. Older consumers ignore it. It does not alter articles.* wire fields. */
    readonly articleTranslations?: ArticleTranslationCapability;
    readonly publicUrl?: string;
    /** If true, discover/ops are fixtures or stubs. MOCK ≠ healthy production. */
    readonly mock?: boolean;
};
export declare function classifyDiscoveryState(input: {
    readonly configured: boolean;
    readonly fetchFailed: boolean;
    readonly capabilities?: Pick<ProjectCapabilities, "mock"> | null;
}): DiscoveryState;
/** Canonical locale tag. Rejects empty, `*`, uppercase, and underscores so idempotency stays exact. */
export declare function canonicalizeArticleLocale(value: unknown): string | null;
export type ArticleTranslationCapabilityRead = {
    readonly ok: true;
    readonly sourceLocales: readonly string[];
    readonly targetLocales: readonly string[];
} | {
    readonly ok: false;
    readonly reason: "missing" | "invalid";
};
export declare function readArticleTranslationCapability(caps: Pick<ProjectCapabilities, "articleTranslations"> | null | undefined): ArticleTranslationCapabilityRead;
/**
 * Resource id is `articleId:targetLocale`. Article ids cannot contain `:`;
 * the locale segment must already be canonical. Approval binds this id, not the parent article id.
 */
export declare function articleTranslationResourceId(articleId: string, targetLocale: string): string;
export declare function parseArticleTranslationResourceId(id: string): {
    readonly articleId: string;
    readonly targetLocale: string;
} | null;
export type ArticleTranslationLocaleCheck = {
    readonly ok: true;
    readonly sourceLocale: string;
    readonly targetLocale: string;
    readonly articleId: string;
    /** Opaque revision of the source article that this translation names. */
    readonly sourceArticleRevision: string;
} | {
    readonly ok: false;
    readonly code: ProjectErrorCode;
    readonly message: string;
};
/**
 * Source-head compare-and-swap is the site adapter's job.
 * `revisionLookup({ type: "article-translation", id })` is only the target-locale head.
 * `revisionLookup({ type: "article", id: articleId })` is the source head when the adapter
 * installed that lookup. Draft and publish then reject a different `sourceArticleRevision`.
 * When that lookup returns undefined, this package does not invent a head: the adapter must
 * still refuse the commit because the contract cannot see the article row.
 * Idempotency binds `sourceArticleRevision` through `operationFingerprint`, which includes
 * the payload. Approval HMAC stays project, environment, resource, translation revision,
 * and action. A different source revision is a different payload, so the same idempotency
 * key conflicts instead of replaying the approved receipt.
 */
export declare const SOURCE_ARTICLE_REVISION_CAS: "site-adapter";
/** Canonical wire field. `sourceRevision` is an alias and must be the same opaque string. */
export declare function readSourceArticleRevision(payload: unknown): {
    readonly ok: true;
    readonly sourceArticleRevision: string;
} | {
    readonly ok: false;
    readonly code: "invalid_input";
    readonly message: string;
};
export declare function validateArticleTranslationRequest(caps: Pick<ProjectCapabilities, "articleTranslations">, req: Pick<OperationRequest, "operation" | "resource" | "payload">): ArticleTranslationLocaleCheck;
export declare const APPROVAL_AUTHORITIES: readonly ["hiai-post", "hiai-kit"];
export type ApprovalAuthority = (typeof APPROVAL_AUTHORITIES)[number];
/**
 * Approval is audit/binding evidence. M2M scope is separate authorization.
 * Both are required on mutating ops that need approval.
 * Bind: project + environment + resource + revision + action.
 * Stale if revision changes.
 */
export type ApprovalBinding = {
    readonly approvalId: string;
    /** hiai-post or hiai-kit. Never Admin. */
    readonly authority: string;
    readonly projectId: string;
    readonly environment: string;
    readonly action: string;
    readonly resourceId: string;
    readonly revision: Revision;
    readonly decidedAt: string;
    readonly actorRef?: string;
    /** HMAC proof `v1:<hex>`. Optional on the 0.1.0 wire; required by authentic-approval policy. */
    readonly proof?: string;
};
export type ApprovalBindingField = keyof ApprovalBinding;
export type ApprovalBindingValidation = {
    readonly ok: true;
    readonly bind: ApprovalBinding;
} | {
    readonly ok: false;
    readonly missing: readonly string[];
    readonly reason?: string;
};
/** Forbidden wire: `{ "approved": true }`. */
export declare function isForbiddenApprovalBoolean(value: unknown): boolean;
export declare function isAllowedApprovalAuthority(value: unknown): value is ApprovalAuthority;
export declare const REQUIRED_APPROVAL_BINDING_FIELDS: readonly ["approvalId", "authority", "projectId", "environment", "action", "resourceId", "revision", "decidedAt"];
export declare function validateApprovalBinding(bind: Partial<ApprovalBinding> | null | undefined): ApprovalBindingValidation;
/** @deprecated Use validateApprovalBinding. Kept as alias during adapter cutover. */
export declare const validateApprovalBind: typeof validateApprovalBinding;
export type ResourceRef = {
    readonly type: string;
    readonly id: string;
};
export declare function resourceKey(resource: ResourceRef): string;
export declare function resourceMatchesBinding(resource: ResourceRef, resourceId: string): boolean;
export declare const M2M_AUTHORIZATION_HEADER: "Authorization";
export declare const M2M_AUTHORIZATION_SCHEME: "Bearer";
/**
 * Wire: `Authorization: Bearer <service-credential>` (opaque).
 * V1: long project-scoped service credential in secret storage only.
 * Never in prompts, task payload, Admin frontend, Observe, or logs.
 * Kit receives secretRef / configured connection, not the raw secret.
 */
export type MachineScope = "project:read" | "draft:write" | "publish" | "moderate" | "media:write";
export declare const MACHINE_SCOPES: readonly ["project:read", "draft:write", "publish", "moderate", "media:write"];
export type ServiceCredentialBinding = {
    readonly serviceIdentity: string;
    readonly projectId: string;
    readonly environment: ProjectEnvironment;
    readonly scopes: readonly MachineScope[];
};
/**
 * Admin display only (T4-4). Independent of JWT vs opaque.
 * NEVER include raw API key / bearer / JWT / refresh / session.
 */
export type CredentialDisplayState = "configured" | "missing" | "healthy" | "invalid" | "expired" | "rotation_required";
export declare const CREDENTIAL_DISPLAY_STATES: readonly ["configured", "missing", "healthy", "invalid", "expired", "rotation_required"];
export type CredentialDisplay = {
    readonly state: CredentialDisplayState;
    readonly projectId: string;
    readonly environment?: ProjectEnvironment;
    readonly scopes?: readonly MachineScope[];
    readonly lastRotatedAt?: string;
    readonly expiresAt?: string;
};
export type ParsedServiceAuthorization = {
    readonly ok: true;
    readonly credential: string;
} | {
    readonly ok: false;
    readonly code: "unauthorized";
};
export declare function parseServiceCredentialAuthorization(header: string | null | undefined): ParsedServiceAuthorization;
export declare function bearerAuthorizationHeader(credential: string): string;
export declare function redactCredential(value: string): string;
export declare function scopeAllows(granted: readonly MachineScope[], needed: MachineScope): boolean;
/** draft:write ≠ publish. Croco.Team cred ≠ Webs cred (enforced by projectId bind). */
export declare function requiredScopeForOperation(operation: string): MachineScope | null;
/**
 * Unified status vocabulary. `accepted` never means business success.
 * Do NOT use `completed` as a synonym for succeeded.
 */
export type OperationStatus = "accepted" | "processing" | "succeeded" | "failed" | "conflict";
export declare const OPERATION_STATUSES: readonly ["accepted", "processing", "succeeded", "failed", "conflict"];
export declare const TERMINAL_OPERATION_STATUSES: readonly ["succeeded", "failed", "conflict"];
export declare const NON_TERMINAL_OPERATION_STATUSES: readonly ["accepted", "processing"];
export type TerminalOperationStatus = (typeof TERMINAL_OPERATION_STATUSES)[number];
/** @deprecated Use OperationStatus. Alias for adapters still importing ReceiptStatus. */
export type ReceiptStatus = OperationStatus;
/** @deprecated Use TERMINAL_OPERATION_STATUSES. */
export declare const TERMINAL_RECEIPT_STATUSES: readonly ["succeeded", "failed", "conflict"];
export type ProjectErrorCode = "unsupported" | "forbidden" | "unauthorized" | "unavailable" | "invalid_input" | "not_found" | "conflict" | "approval_required" | "approval_stale" | "conflict_revision" | "internal";
export type ProjectError = {
    readonly code: ProjectErrorCode;
    /** Sanitized. Never secrets, tokens, or dump paths. */
    readonly message: string;
    readonly details?: Readonly<Record<string, unknown>>;
};
export type OperationRequest = {
    readonly operation: ProjectOperationId | (string & {});
    readonly projectId: string;
    readonly environment: ProjectEnvironment;
    readonly resource: ResourceRef;
    readonly revision: Revision;
    readonly expectedRevision?: ExpectedRevision;
    readonly action: string;
    readonly payload: unknown;
    readonly idempotencyKey: string;
    readonly approval?: ApprovalBinding;
};
export type OperationReceipt = {
    readonly operationId: string;
    readonly status: OperationStatus;
    readonly idempotencyKey: string;
    readonly acceptedAt: string;
    readonly waitHintSec?: number;
    readonly completedAt?: string;
    readonly result?: unknown;
    readonly error?: ProjectError;
};
/**
 * Client stopped waiting ≠ operation failed ≠ unpublished.
 * Result is "operation state unknown / verification required".
 * operationId remains queryable.
 */
export type ClientPollOutcome = {
    readonly kind: "terminal";
    readonly receipt: OperationReceipt;
} | {
    readonly kind: "unknown";
    readonly reason: "client_stopped_waiting";
    readonly operationId: string;
    readonly lastReceipt?: OperationReceipt;
    readonly message: "operation state unknown / verification required";
};
export declare const CLIENT_POLL_TIMEOUT_MESSAGE: "operation state unknown / verification required";
/** Gate/transport rejection. Distinct from a terminal receipt that carries `error`. */
export type RejectedOperation = {
    readonly error: ProjectError;
    readonly http: number;
};
/** Narrow a submit/poll result: rejected (HTTP gate) vs receipt. `"error" in x` is not enough — receipts also carry `error`. */
export declare function isRejected(value: OperationReceipt | RejectedOperation): value is RejectedOperation;
export type ProjectMachineRequestOptions = {
    readonly signal?: AbortSignal;
    readonly timeoutMs?: number;
};
export type ProjectMachineTransport = {
    discover(options?: ProjectMachineRequestOptions): Promise<ProjectCapabilities>;
    submit(req: OperationRequest, options?: ProjectMachineRequestOptions): Promise<OperationReceipt | RejectedOperation>;
    poll(operationId: string, options?: ProjectMachineRequestOptions): Promise<OperationReceipt | RejectedOperation>;
};
/**
 * POST /api/v1/operations → OperationReceipt
 * GET  /api/v1/operations/:operationId → OperationReceipt  (mandatory V1)
 *
 * Rules:
 * - Polling is mandatory. Events/SSE/webhooks are later optional. Kit must not
 *   depend only on events.
 * - accepted MUST be pollable by operationId.
 * - Terminal: succeeded | failed | conflict. Non-terminal: accepted | processing.
 * - accepted never means business success. Do not treat `completed` as succeeded.
 * - Same idempotencyKey + same semantic payload → same operation/result.
 * - Same idempotencyKey + different payload → conflict (do not silently create a new operation).
 * - Client poll timeout ≠ operation failed. GET the receipt; do not mint a new key.
 * - Project re-checks ApprovalBinding and its own rights. Admin is not permission truth.
 * - M2M Authorization: Bearer <service-credential> is separate from approval evidence.
 */
export type IdempotencyDecision = {
    readonly kind: "execute";
} | {
    readonly kind: "replay";
    readonly receipt: OperationReceipt;
} | {
    readonly kind: "conflict";
    readonly receipt: OperationReceipt;
};
export declare function isTerminalReceipt(status: OperationStatus | string): boolean;
export declare function isOperationStatus(value: unknown): value is OperationStatus;
/** Runtime validation for the stable discover response. Unknown additive fields are allowed. */
export declare function isProjectCapabilities(value: unknown): value is ProjectCapabilities;
/** Runtime validation for receipts; result stays intentionally extensible. */
export declare function isOperationReceipt(value: unknown): value is OperationReceipt;
export declare const TRACE_ONLY_PAYLOAD_KEYS: readonly ["taskId", "jobId", "correlationId", "traceId"];
export declare function stripTraceMetadata(payload: unknown): unknown;
export declare function stableStringify(value: unknown): string;
export declare function canonicalPayload(payload: unknown): string;
export declare function payloadConflict(a: unknown, b: unknown): boolean;
export declare function operationFingerprint(req: {
    readonly operation: string;
    readonly action: string;
    readonly resource: ResourceRef;
    readonly environment: string;
    readonly payload: unknown;
}): string;
/** Default approval lifetime. Bindings older than this fail closed as stale. */
export declare const DEFAULT_APPROVAL_MAX_AGE_MS: number;
export declare const APPROVAL_CLOCK_SKEW_MS = 60000;
export type ApprovalFreshness = {
    readonly ok: true;
} | {
    readonly ok: false;
    readonly reason: "decidedAt_invalid" | "approval_expired";
};
export declare function approvalFreshness(bind: Pick<ApprovalBinding, "decidedAt">, opts?: {
    now?: number;
    maxAgeMs?: number;
    clockSkewMs?: number;
}): ApprovalFreshness;
/**
 * Fail-closed default for callers that do not pass a site policy.
 * Local and brand hosts only. Project domains are not listed here.
 */
export declare const DEFAULT_PUBLIC_VERIFY_HOSTS: readonly ["127.0.0.1", "localhost"];
export type PublicVerifyPolicy = {
    readonly allowHosts: readonly string[];
    readonly timeoutMs: number;
    readonly maxBytes: number;
};
export declare const DEFAULT_PUBLIC_VERIFY_POLICY: PublicVerifyPolicy;
/**
 * Trusted fetch origin for one site. The contract does not embed project domains.
 * `canonicalOrigin` is an absolute http(s) origin plus an optional deployment base path
 * (`https://site.example.com`, `http://127.0.0.1/app`). `allowHosts` adds exact
 * hostnames only; it is not unioned with DEFAULT_PUBLIC_VERIFY_HOSTS.
 * `articleHtmlPath` is the local prefix for the final source and target HTML canonical.
 * Omitted means `/articles`. It does not change the anonymous JSON proof path.
 */
export type PublicVerifySitePolicy = {
    readonly canonicalOrigin: string;
    readonly allowHosts?: readonly string[];
    readonly articleHtmlPath?: string;
};
/** Default final HTML prefix. Anonymous JSON proof fetch stays on this same prefix. */
export declare const DEFAULT_ARTICLE_HTML_PATH = "/articles";
export type ParsedPublicVerifySite = {
    readonly protocol: "http:" | "https:";
    readonly hostname: string;
    readonly port: string;
    readonly basePath: string;
    readonly hosts: readonly string[];
    readonly articleHtmlPath: string;
};
export type DisallowedPublicRedirect = "external" | "loopback";
/**
 * Already-normalized local prefix, or `/articles` when omitted.
 * Scheme, host, query, hash, dot-segments, and percent-encoding are rejected.
 */
export declare function normalizeArticleHtmlPath(value: string | undefined): string | null;
/** Returns null when the caller policy is not a single trusted origin. Fail closed on null. */
export declare function parsePublicVerifySitePolicy(site: PublicVerifySitePolicy): ParsedPublicVerifySite | null;
export declare function urlMatchesParsedSite(url: URL, site: ParsedPublicVerifySite): boolean;
/**
 * Joins `publicUrl` onto `publicBaseUrl`'s directory. A root-absolute article path keeps a
 * deployment base path: `/articles/x` on `https://host/app` is `https://host/app/articles/x`.
 * An origin-only base stays at the host root. Absolute http(s) URLs are returned for the allowlist
 * to accept or reject; other schemes and protocol-relative URLs are rejected.
 */
export declare function resolvePublicVerifyUrl(publicUrl: string, publicBaseUrl?: string): string | null;
/**
 * Legacy host check. Suffix match is unchanged for existing callers.
 * New site verification uses parsePublicVerifySitePolicy, which is exact-host.
 */
export declare function isAllowedPublicVerifyUrl(raw: string, allowHosts?: readonly string[]): boolean;
/**
 * Classifies a redirect Location. `loopback` includes link-local and IPv4-mapped literals.
 * A same-policy target returns null; callers still must not follow it.
 */
export declare function classifyDisallowedPublicRedirect(location: string, requestUrl: string, trust?: {
    readonly site?: PublicVerifySitePolicy;
    readonly allowHosts?: readonly string[];
}): DisallowedPublicRedirect | null;
export declare const PUBLIC_TRANSLATION_FORBIDDEN_KEYS: readonly ["authorization", "cookie", "password", "secret", "token", "proof", "credential", "apikey", "api_key", "approval"];
export type PublicTranslationFailureReason = "not_an_object" | "credential_in_public_body" | "not_published" | "public_locale_missing" | "public_source_locale_leak" | "public_locale_mismatch" | "public_resource_mismatch" | "public_revision_mismatch" | "public_source_revision_missing" | "public_source_revision_mismatch" | "public_canonical_missing" | "public_canonical_mismatch";
export type PublicTranslationAssessment = {
    readonly ok: true;
    readonly locale: string;
    readonly revision: string;
    readonly articleId: string;
    readonly sourceArticleRevision: string;
} | {
    readonly ok: false;
    readonly reason: PublicTranslationFailureReason;
};
/**
 * Anonymous public JSON proves a target locale only when it is published, locale-matched,
 * and free of credential fields. A source-locale document is not proof of the translation.
 * The assessment never echoes the body.
 */
export declare function assessPublicArticleTranslation(input: {
    readonly json: unknown;
    readonly articleId: string;
    readonly targetLocale: string;
    readonly sourceLocale?: string;
    readonly revision: string;
    /** When set, the public body must name this exact source article revision. */
    readonly sourceArticleRevision?: string;
    /**
     * When set, `json.canonical` must be the final HTML URL on this origin and base path.
     * Omit it for callers that still use the default host list.
     */
    readonly canonicalOrigin?: string;
    /**
     * Trusted HTML prefix used when `site` is omitted. Omitted means `/articles`.
     * When `site` is set, only `site.articleHtmlPath` is used; a different value is denied.
     * Paths on the JSON payload are never read.
     */
    readonly articleHtmlPath?: string;
    /** Trusted site policy. Its origin and articleHtmlPath supply the HTML canonical. */
    readonly site?: PublicVerifySitePolicy;
}): PublicTranslationAssessment;
/** Public projection of a published translation. Drafts return null so the draft body is not emitted. */
export declare function projectPublicArticleTranslation(input: {
    readonly status: string;
    readonly publicUrl?: string;
    readonly articleId: string;
    readonly targetLocale: string;
    readonly revision: string;
    readonly sourceArticleRevision: string;
    readonly title: string;
    readonly body: string;
}): Record<string, unknown> | null;
export declare function publicArticleTranslationPath(articleId: string, targetLocale: string): string;
/**
 * Final HTML canonical a trusted site policy requires on the public translation JSON.
 * The prefix comes from `site.articleHtmlPath` or `articleHtmlPath`, never from a payload.
 * Omitted prefix keeps `/articles/:id?lang`.
 */
export declare function expectedPublicTranslationCanonical(input: {
    readonly canonicalOrigin: string;
    readonly articleId: string;
    readonly targetLocale: string;
    readonly articleHtmlPath?: string;
    readonly site?: PublicVerifySitePolicy;
}): string | null;
export declare function resolvePublicTranslationVerifyUrl(input: {
    readonly publicBaseUrl?: string;
    readonly articleId: string;
    readonly targetLocale: string;
    readonly allowHosts?: readonly string[];
    readonly site?: PublicVerifySitePolicy;
}): {
    readonly ok: true;
    readonly url: string;
} | {
    readonly ok: false;
    readonly reason: "locale_invalid" | "unresolvable" | "host_not_allowlisted" | "site_policy_invalid";
};
/**
 * Anonymous GET only. There is no credential argument: public verification must not send
 * Authorization, cookies, or approval proofs. Draft JSON and source-locale JSON are not success.
 */
export declare function approvalMatchesRequest(req: OperationRequest): boolean;
export type IdempotencyRecord = {
    readonly payload: unknown;
    readonly receipt: OperationReceipt;
};
export declare function decideIdempotency(stored: IdempotencyRecord | undefined, incomingPayload: unknown): IdempotencyDecision;
export declare function errorCodeFor(kind: "capability" | "policy" | "availability"): ProjectErrorCode;
export type CapabilityLookup = {
    readonly implemented: boolean;
    readonly availability: Availability;
};
export declare function classifyOperationError(lookup: CapabilityLookup, opts?: {
    subjectAllowed?: boolean;
}): ProjectErrorCode | null;
export declare class OperationStatusLedger {
    private readonly byId;
    private readonly byIdempotency;
    statusByOperationId(operationId: string): OperationReceipt | undefined;
    put(receipt: OperationReceipt, payload: unknown): void;
    decide(idempotencyKey: string, incomingPayload: unknown): IdempotencyDecision;
    accept(req: OperationRequest, operationId: string, acceptedAt: string): OperationReceipt;
}
export declare const REQUIRED_CAPABILITIES_FIELDS: readonly ["projectId", "contractVersion", "environment", "availability", "operations"];
export declare const REQUIRED_OPERATION_REQUEST_FIELDS: readonly ["operation", "projectId", "environment", "resource", "revision", "action", "payload", "idempotencyKey"];
export declare const REQUIRED_RECEIPT_FIELDS: readonly ["operationId", "status", "idempotencyKey", "acceptedAt"];
export declare const REQUIRED_APPROVAL_BIND_FIELDS: readonly ["approvalId", "authority", "projectId", "environment", "action", "resourceId", "revision", "decidedAt"];
export declare const T4_ADMIN_ROLE: {
    readonly consumer: true;
    readonly operatorUi: true;
    readonly permissionSourceOfTruth: false;
    readonly approvalSourceOfTruth: false;
    readonly capabilitySourceOfTruth: false;
    readonly identityProvider: false;
    readonly bearerSourceOfTruth: false;
};
export declare const INTEGRATION_CATEGORIES: readonly ["source_connector", "project_machine_api", "runner"];
export type IntegrationCategory = (typeof INTEGRATION_CATEGORIES)[number];
