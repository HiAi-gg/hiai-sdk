import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Team 2 — Project machine contract
 * Schema / wire version: 0.1.0. Package 0.1.1 adds InMemoryOperationStore.latest().
 * Package 0.1.2 adds stable payload fingerprint + HMAC approval proof (additive).
 * Package 0.1.3 adds isRejected and PROJECT_MACHINE_TRUST_MODE.
 * Unreleased main adds approval freshness and consumed-proof replay. Wire stays 0.1.0.
 * Unreleased article-translation draft/get/publish ids and locale metadata are additive.
 * Translation payloads require opaque sourceArticleRevision. Source-head CAS is the site adapter's.
 * Public verification stays fail-closed on DEFAULT_PUBLIC_VERIFY_HOSTS unless the caller
 * passes PublicVerifySitePolicy for that site's canonical origin and base path.
 * site.articleHtmlPath is the trusted final HTML canonical prefix (default `/articles`).
 * The anonymous JSON proof URL stays `/articles/:id?lang` and is never taken from the payload.
 *
 * Handshake of Teams 1/2/4 is encoded here. Do not fork copies into
 * Kit / Post / Admin / each site. Canonical package home:
 * /mnt/data/projects/project-machine-contract
 * (GitHub HiAi-gg/project-machine-contract).
 *
 * Ownership:
 *   ProjectCapabilities / ProjectOperation → Team 2
 *   Kit usage / orchestration → Team 1
 *   Approval workflow → Team 1 Kit/Post (authority is never Admin)
 *   Admin visualization/configuration → Team 4 consumer
 *   Runner/worker execution → separate contour; do not mix
 *
 * Not owned here — reference only:
 *   Tasks, execution request, routing, autonomy policy → Team 1 Kit
 *   EditorialContext, material/revision linkage → Team 1 Kit/Post
 *   Worker/runner protocol → separate contour
 *   Source connectors (Telegram, etc.) → not ProjectCapabilities
 *
 * Existing project HTTP stays compatible until a separate migration.
 */

export const PACKAGE_NAME = "@hiai-gg/project-machine-contract" as const;
/** npm/git package version. Not the wire/schema version services negotiate. */
export const PACKAGE_VERSION = "0.1.3" as const;
export const schemaVersion = "0.1.0" as const;
export const PROJECT_MACHINE_CONTRACT_VERSION = schemaVersion;
export const DRAFT_CONTRACT_VERSION = "0.1.0-draft" as const;
export const RELEASE_GIT_TAG = `v${PACKAGE_VERSION}` as const;
export const RELEASE_GITHUB_PIN = `github:HiAi-gg/project-machine-contract#${RELEASE_GIT_TAG}` as const;

/** @deprecated Ratified. Old draft label; not the wire version. */
export const UNRATIFIED_RELEASE_VERSION = DRAFT_CONTRACT_VERSION;

export function isDraftContractVersion(value: string): boolean {
	return value === DRAFT_CONTRACT_VERSION;
}

export type ContractPinKind = "dev-file" | "release-tag" | "immutable-sha" | "forbidden-float";

/**
 * Classify a consumer dependency spec for this package.
 * DEV-01: `file:…/project-machine-contract`. Release: annotated tag pin.
 * Full SHA is immutable freeze until the owner publishes the tag. `#main` is never allowed.
 */
export function classifyContractPin(spec: string): ContractPinKind {
	const trimmed = spec.trim();
	if (trimmed.startsWith("file:")) {
		const path = trimmed.slice("file:".length).replaceAll("\\", "/").replace(/\/+$/, "");
		const base = path.split("/").filter(Boolean).pop() ?? "";
		return base === "project-machine-contract" ? "dev-file" : "forbidden-float";
	}
	const gh = /^github:HiAi-gg\/project-machine-contract(?:#(.+))?$/.exec(trimmed);
	if (!gh) return "forbidden-float";
	const ref = gh[1];
	if (!ref) return "forbidden-float";
	if (ref === "main" || ref === "master" || ref === "HEAD" || ref.startsWith("heads/")) {
		return "forbidden-float";
	}
	if (/^v\d+\.\d+\.\d+$/.test(ref)) return "release-tag";
	if (/^[0-9a-f]{7,40}$/i.test(ref)) return "immutable-sha";
	return "forbidden-float";
}

export function isAllowedContractPin(spec: string): boolean {
	const kind = classifyContractPin(spec);
	return kind === "dev-file" || kind === "release-tag" || kind === "immutable-sha";
}

// ---------------------------------------------------------------------------
// Wire paths (A3, A7)
// ---------------------------------------------------------------------------

/** Canonical project-side discover. Do NOT use `/api/capabilities` as shared contract. */
export const PROJECT_CAPABILITIES_PATH = "/api/v1/project-capabilities" as const;

export const OPERATIONS_PATH = "/api/v1/operations" as const;

export function operationReceiptPath(operationId: string): string {
	return `${OPERATIONS_PATH}/${encodeURIComponent(operationId)}`;
}

/**
 * Admin BFF only. Fetches Project API GET /api/v1/project-capabilities
 * and returns the same semantic contract. NOT a new project standard.
 */
export const ADMIN_BFF_CAPABILITIES_PATH_TEMPLATE =
	"/api/platform/projects/:projectId/capabilities" as const;

export function adminBffCapabilitiesPath(projectId: string): string {
	return `/api/platform/projects/${encodeURIComponent(projectId)}/capabilities`;
}

export const FORBIDDEN_SHARED_DISCOVER_PATH = "/api/capabilities" as const;

// ---------------------------------------------------------------------------
// Owned-elsewhere (Team 1). Opaque placeholders — NOT our protocol.
// ---------------------------------------------------------------------------

/** Opaque. Kit/Post/Admin must not interpret the value. Never number on the wire. */
export type Revision = string;
export type ExpectedRevision = Revision;

export function isOpaqueRevision(value: unknown): value is Revision {
	return typeof value === "string" && value.length > 0;
}

export function rejectNumericRevision(value: unknown): boolean {
	return typeof value === "number";
}

/** Team 1 Kit/Post. Opaque revision of generated or edited material. */
export type Team1RevisionId = Revision;

/** Team 1 Kit. How approval is issued is out of scope. We only re-check the bind. */
export type Team1ApprovalId = string;

export type Team1TaskRef = { readonly ownedBy: "team-1-kit"; readonly todo: "Task" };

export type Team1EditorialContextRef = {
	readonly ownedBy: "team-1-kit-post";
	readonly todo: "EditorialContext";
};

export type Team1WorkerProtocolRef = {
	readonly ownedBy: "team-1-preliminary-team-3";
	readonly todo: "WorkerRunnerProtocol";
	readonly contour3: "deferred";
};

// ---------------------------------------------------------------------------
// Capability ≠ policy ≠ availability ≠ discovery state (T4-2)
// ---------------------------------------------------------------------------

export type Availability = "up" | "down" | "degraded" | "unknown";

export type ProjectEnvironment = "dev" | "preview" | "production";

/**
 * Admin / consumer observation of a project adapter.
 * LIVE ≠ MOCK. OFFLINE (API unavailable) ≠ capability unsupported.
 * UNDISCOVERED = no live discover has succeeded yet.
 */
export type DiscoveryState = "LIVE" | "MOCK" | "UNDISCOVERED" | "OFFLINE";

export const DISCOVERY_STATES = [
	"LIVE",
	"MOCK",
	"UNDISCOVERED",
	"OFFLINE",
] as const satisfies readonly DiscoveryState[];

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
export type ProjectOperationId =
	| "capabilities.discover"
	| "articles.list"
	| "articles.get"
	| "articles.create"
	| "articles.update"
	| "articles.publish"
	| "articles.unpublish"
	| "articles.translations.draft"
	| "articles.translations.get"
	| "articles.translations.publish"
	| "pages.list"
	| "pages.get"
	| "pages.update"
	| "reviews.list"
	| "reviews.create"
	| "reviews.moderate"
	| "stories.list"
	| "stories.get"
	| "habits.list"
	| "habits.upsert"
	| "media.get"
	| "media.write"
	| "forms.submit";

export const M1_OPERATION_IDS = [
	"capabilities.discover",
	"articles.list",
	"articles.get",
	"articles.create",
	"articles.update",
	"articles.publish",
	"articles.unpublish",
	"pages.list",
	"pages.get",
	"pages.update",
	"reviews.list",
	"reviews.create",
	"reviews.moderate",
	"media.get",
	"media.write",
] as const satisfies readonly ProjectOperationId[];

export const NEXT_MILESTONE_OPERATION_IDS = ["forms.submit"] as const satisfies readonly ProjectOperationId[];

/**
 * Locale-aware article translation. Not M1. Not forms.submit.
 * draft writes a non-public target locale, get reads it, publish is the only public transition.
 */
export const ARTICLE_TRANSLATION_OPERATION_IDS = [
	"articles.translations.draft",
	"articles.translations.get",
	"articles.translations.publish",
] as const satisfies readonly ProjectOperationId[];

export type ArticleTranslationOperationId = (typeof ARTICLE_TRANSLATION_OPERATION_IDS)[number];

export function isM1Operation(id: string): boolean {
	return (M1_OPERATION_IDS as readonly string[]).includes(id);
}

export function isArticleTranslationOperation(id: string): id is ArticleTranslationOperationId {
	return (ARTICLE_TRANSLATION_OPERATION_IDS as readonly string[]).includes(id);
}

/** Mutating translation ops always bind an approval. get stays a read. */
export function articleTranslationRequiresApproval(operation: string): boolean {
	return operation === "articles.translations.draft" || operation === "articles.translations.publish";
}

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

export function classifyDiscoveryState(input: {
	readonly configured: boolean;
	readonly fetchFailed: boolean;
	readonly capabilities?: Pick<ProjectCapabilities, "mock"> | null;
}): DiscoveryState {
	if (!input.configured) return "UNDISCOVERED";
	if (input.fetchFailed || !input.capabilities) return "OFFLINE";
	if (input.capabilities.mock) return "MOCK";
	return "LIVE";
}

const ARTICLE_LOCALE_PATTERN = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/;

/** Canonical locale tag. Rejects empty, `*`, uppercase, and underscores so idempotency stays exact. */
export function canonicalizeArticleLocale(value: unknown): string | null {
	if (typeof value !== "string") return null;
	const canonical = value.trim().toLowerCase().replaceAll("_", "-");
	if (canonical.length > 32 || !ARTICLE_LOCALE_PATTERN.test(canonical)) return null;
	return canonical;
}

export type ArticleTranslationCapabilityRead =
	| { readonly ok: true; readonly sourceLocales: readonly string[]; readonly targetLocales: readonly string[] }
	| { readonly ok: false; readonly reason: "missing" | "invalid" };

function canonicalizeLocaleList(value: unknown): readonly string[] | null {
	if (!Array.isArray(value) || value.length === 0) return null;
	const out: string[] = [];
	for (const item of value) {
		const locale = canonicalizeArticleLocale(item);
		if (!locale || out.includes(locale)) return null;
		out.push(locale);
	}
	return out;
}

export function readArticleTranslationCapability(
	caps: Pick<ProjectCapabilities, "articleTranslations"> | null | undefined,
): ArticleTranslationCapabilityRead {
	const meta = caps?.articleTranslations;
	if (!meta) return { ok: false, reason: "missing" };
	const sourceLocales = canonicalizeLocaleList(meta.sourceLocales);
	const targetLocales = canonicalizeLocaleList(meta.targetLocales);
	if (!sourceLocales || !targetLocales) return { ok: false, reason: "invalid" };
	return { ok: true, sourceLocales, targetLocales };
}

/**
 * Resource id is `articleId:targetLocale`. Article ids cannot contain `:`;
 * the locale segment must already be canonical. Approval binds this id, not the parent article id.
 */
export function articleTranslationResourceId(articleId: string, targetLocale: string): string {
	return `${articleId}:${targetLocale}`;
}

export function parseArticleTranslationResourceId(
	id: string,
): { readonly articleId: string; readonly targetLocale: string } | null {
	const idx = id.lastIndexOf(":");
	if (idx <= 0) return null;
	const articleId = id.slice(0, idx);
	const rawLocale = id.slice(idx + 1);
	const targetLocale = canonicalizeArticleLocale(rawLocale);
	if (!articleId || articleId.includes(":") || !targetLocale || rawLocale !== targetLocale) return null;
	return { articleId, targetLocale };
}

export type ArticleTranslationLocaleCheck =
	| {
			readonly ok: true;
			readonly sourceLocale: string;
			readonly targetLocale: string;
			readonly articleId: string;
			/** Opaque revision of the source article that this translation names. */
			readonly sourceArticleRevision: string;
	  }
	| { readonly ok: false; readonly code: ProjectErrorCode; readonly message: string };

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
export const SOURCE_ARTICLE_REVISION_CAS = "site-adapter" as const;

/** Canonical wire field. `sourceRevision` is an alias and must be the same opaque string. */
export function readSourceArticleRevision(
	payload: unknown,
): { readonly ok: true; readonly sourceArticleRevision: string } | { readonly ok: false; readonly code: "invalid_input"; readonly message: string } {
	if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
		return { ok: false, code: "invalid_input", message: "sourceArticleRevision is required" };
	}
	const rec = payload as Record<string, unknown>;
	const primary = rec.sourceArticleRevision;
	const alias = rec.sourceRevision;
	if (rejectNumericRevision(primary) || rejectNumericRevision(alias)) {
		return { ok: false, code: "invalid_input", message: "sourceArticleRevision must be an opaque string" };
	}
	if (primary !== undefined && alias !== undefined && primary !== alias) {
		return {
			ok: false,
			code: "invalid_input",
			message: "sourceRevision does not match sourceArticleRevision",
		};
	}
	const chosen = primary !== undefined ? primary : alias;
	if (!isOpaqueRevision(chosen)) {
		return { ok: false, code: "invalid_input", message: "sourceArticleRevision is required" };
	}
	return { ok: true, sourceArticleRevision: chosen };
}

export function validateArticleTranslationRequest(
	caps: Pick<ProjectCapabilities, "articleTranslations">,
	req: Pick<OperationRequest, "operation" | "resource" | "payload">,
): ArticleTranslationLocaleCheck {
	if (!isArticleTranslationOperation(req.operation)) {
		return { ok: false, code: "invalid_input", message: "Not an article translation operation" };
	}
	const advertised = readArticleTranslationCapability(caps);
	if (!advertised.ok) {
		return {
			ok: false,
			code: "unsupported",
			message:
				advertised.reason === "invalid"
					? "Article translation locale metadata is invalid"
					: "Article translation locales are not advertised",
		};
	}
	if (!req.payload || typeof req.payload !== "object" || Array.isArray(req.payload)) {
		return { ok: false, code: "invalid_input", message: "Article translation payload must be an object" };
	}
	const rec = req.payload as Record<string, unknown>;
	const sourceLocale = canonicalizeArticleLocale(rec.sourceLocale);
	const targetLocale = canonicalizeArticleLocale(rec.targetLocale);
	if (!sourceLocale || rec.sourceLocale !== sourceLocale) {
		return { ok: false, code: "invalid_input", message: "sourceLocale must be a canonical locale tag" };
	}
	if (!targetLocale || rec.targetLocale !== targetLocale) {
		return { ok: false, code: "invalid_input", message: "targetLocale must be a canonical locale tag" };
	}
	if (sourceLocale === targetLocale) {
		return { ok: false, code: "invalid_input", message: "sourceLocale and targetLocale must differ" };
	}
	if (!advertised.sourceLocales.includes(sourceLocale)) {
		return { ok: false, code: "invalid_input", message: "sourceLocale is not an advertised source locale" };
	}
	if (!advertised.targetLocales.includes(targetLocale)) {
		return { ok: false, code: "invalid_input", message: "targetLocale is not an advertised target locale" };
	}
	if (req.resource.type !== "article-translation") {
		return { ok: false, code: "invalid_input", message: "resource.type must be article-translation" };
	}
	const parsed = parseArticleTranslationResourceId(req.resource.id);
	if (!parsed || parsed.targetLocale !== targetLocale) {
		return { ok: false, code: "invalid_input", message: "resource.id must be articleId:targetLocale" };
	}
	const sourceArticle = readSourceArticleRevision(rec);
	if (!sourceArticle.ok) return sourceArticle;
	if (req.operation === "articles.translations.draft") {
		const title = rec.title;
		const body = rec.body ?? rec.content;
		const hasTitle = typeof title === "string" && title.length > 0;
		const hasBody = typeof body === "string" && body.length > 0;
		if (!hasTitle && !hasBody) {
			return { ok: false, code: "invalid_input", message: "translation draft requires title or body" };
		}
	}
	return {
		ok: true,
		sourceLocale,
		targetLocale,
		articleId: parsed.articleId,
		sourceArticleRevision: sourceArticle.sourceArticleRevision,
	};
}

// ---------------------------------------------------------------------------
// A1 — ApprovalBinding (NOT boolean). Authority is Kit/Post, never Admin.
// ---------------------------------------------------------------------------

export const APPROVAL_AUTHORITIES = ["hiai-post", "hiai-kit"] as const;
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

export type ApprovalBindingValidation =
	| { readonly ok: true; readonly bind: ApprovalBinding }
	| { readonly ok: false; readonly missing: readonly string[]; readonly reason?: string };

/** Forbidden wire: `{ "approved": true }`. */
export function isForbiddenApprovalBoolean(value: unknown): boolean {
	if (!value || typeof value !== "object" || Array.isArray(value)) return false;
	const rec = value as Record<string, unknown>;
	return "approved" in rec && typeof rec.approved === "boolean" && !("approvalId" in rec);
}

export function isAllowedApprovalAuthority(value: unknown): value is ApprovalAuthority {
	return value === "hiai-post" || value === "hiai-kit";
}

function isNonEmptyString(value: unknown): value is string {
	return typeof value === "string" && value.length > 0;
}

export const REQUIRED_APPROVAL_BINDING_FIELDS = [
	"approvalId",
	"authority",
	"projectId",
	"environment",
	"action",
	"resourceId",
	"revision",
	"decidedAt",
] as const satisfies readonly (keyof ApprovalBinding)[];

export function validateApprovalBinding(
	bind: Partial<ApprovalBinding> | null | undefined,
): ApprovalBindingValidation {
	if (isForbiddenApprovalBoolean(bind)) {
		return { ok: false, missing: ["approvalId"], reason: "boolean_approved_forbidden" };
	}
	const missing: string[] = [];
	for (const field of REQUIRED_APPROVAL_BINDING_FIELDS) {
		if (!isNonEmptyString(bind?.[field])) missing.push(field);
	}
	if (missing.length > 0) return { ok: false, missing };
	if (rejectNumericRevision(bind?.revision)) {
		return { ok: false, missing: ["revision"], reason: "revision_must_be_opaque_string" };
	}
	if (!isAllowedApprovalAuthority(bind?.authority)) {
		return { ok: false, missing: ["authority"], reason: "authority_must_be_kit_or_post" };
	}
	return { ok: true, bind: bind as ApprovalBinding };
}

/** @deprecated Use validateApprovalBinding. Kept as alias during adapter cutover. */
export const validateApprovalBind = validateApprovalBinding;

export type ResourceRef = {
	readonly type: string;
	readonly id: string;
};

export function resourceKey(resource: ResourceRef): string {
	return `${resource.type}:${resource.id}`;
}

export function resourceMatchesBinding(resource: ResourceRef, resourceId: string): boolean {
	return resource.id === resourceId || resourceKey(resource) === resourceId;
}

// ---------------------------------------------------------------------------
// A4 — M2M. Contract does NOT know JWT vs API key.
// ---------------------------------------------------------------------------

export const M2M_AUTHORIZATION_HEADER = "Authorization" as const;
export const M2M_AUTHORIZATION_SCHEME = "Bearer" as const;

/**
 * Wire: `Authorization: Bearer <service-credential>` (opaque).
 * V1: long project-scoped service credential in secret storage only.
 * Never in prompts, task payload, Admin frontend, Observe, or logs.
 * Kit receives secretRef / configured connection, not the raw secret.
 */
export type MachineScope = "project:read" | "draft:write" | "publish" | "moderate" | "media:write";

export const MACHINE_SCOPES = [
	"project:read",
	"draft:write",
	"publish",
	"moderate",
	"media:write",
] as const satisfies readonly MachineScope[];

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
export type CredentialDisplayState =
	| "configured"
	| "missing"
	| "healthy"
	| "invalid"
	| "expired"
	| "rotation_required";

export const CREDENTIAL_DISPLAY_STATES = [
	"configured",
	"missing",
	"healthy",
	"invalid",
	"expired",
	"rotation_required",
] as const satisfies readonly CredentialDisplayState[];

export type CredentialDisplay = {
	readonly state: CredentialDisplayState;
	readonly projectId: string;
	readonly environment?: ProjectEnvironment;
	readonly scopes?: readonly MachineScope[];
	readonly lastRotatedAt?: string;
	readonly expiresAt?: string;
};

export type ParsedServiceAuthorization =
	| { readonly ok: true; readonly credential: string }
	| { readonly ok: false; readonly code: "unauthorized" };

export function parseServiceCredentialAuthorization(
	header: string | null | undefined,
): ParsedServiceAuthorization {
	if (!header) return { ok: false, code: "unauthorized" };
	const match = /^Bearer\s+(\S+)/i.exec(header.trim());
	if (!match?.[1]) return { ok: false, code: "unauthorized" };
	return { ok: true, credential: match[1] };
}

export function bearerAuthorizationHeader(credential: string): string {
	return `${M2M_AUTHORIZATION_SCHEME} ${credential}`;
}

export function redactCredential(value: string): string {
	if (value.length <= 8) return "[redacted]";
	return `${value.slice(0, 2)}…[redacted]`;
}

export function scopeAllows(granted: readonly MachineScope[], needed: MachineScope): boolean {
	return granted.includes(needed);
}

/** draft:write ≠ publish. Croco cred ≠ Webs cred (enforced by projectId bind). */
export function requiredScopeForOperation(operation: string): MachineScope | null {
	if (operation === "capabilities.discover") return "project:read";
	if (operation.endsWith(".list") || operation.endsWith(".get")) return "project:read";
	if (
		operation === "articles.publish" ||
		operation === "articles.unpublish" ||
		operation === "articles.translations.publish"
	) {
		return "publish";
	}
	if (operation === "reviews.moderate") return "moderate";
	if (operation === "media.write") return "media:write";
	if (
		operation === "articles.create" ||
		operation === "articles.update" ||
		operation === "pages.update" ||
		operation === "articles.translations.draft"
	) {
		return "draft:write";
	}
	if (operation === "media.get") return "project:read";
	return "project:read";
}

// ---------------------------------------------------------------------------
// A7 — Operation receipts. Polling is mandatory V1.
// ---------------------------------------------------------------------------

/**
 * Unified status vocabulary. `accepted` never means business success.
 * Do NOT use `completed` as a synonym for succeeded.
 */
export type OperationStatus = "accepted" | "processing" | "succeeded" | "failed" | "conflict";

export const OPERATION_STATUSES = [
	"accepted",
	"processing",
	"succeeded",
	"failed",
	"conflict",
] as const satisfies readonly OperationStatus[];

export const TERMINAL_OPERATION_STATUSES = [
	"succeeded",
	"failed",
	"conflict",
] as const satisfies readonly OperationStatus[];

export const NON_TERMINAL_OPERATION_STATUSES = [
	"accepted",
	"processing",
] as const satisfies readonly OperationStatus[];

export type TerminalOperationStatus = (typeof TERMINAL_OPERATION_STATUSES)[number];

/** @deprecated Use OperationStatus. Alias for adapters still importing ReceiptStatus. */
export type ReceiptStatus = OperationStatus;
/** @deprecated Use TERMINAL_OPERATION_STATUSES. */
export const TERMINAL_RECEIPT_STATUSES = TERMINAL_OPERATION_STATUSES;

export type ProjectErrorCode =
	| "unsupported"
	| "forbidden"
	| "unauthorized"
	| "unavailable"
	| "invalid_input"
	| "not_found"
	| "conflict"
	| "approval_required"
	| "approval_stale"
	| "conflict_revision"
	| "internal";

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
export type ClientPollOutcome =
	| { readonly kind: "terminal"; readonly receipt: OperationReceipt }
	| {
			readonly kind: "unknown";
			readonly reason: "client_stopped_waiting";
			readonly operationId: string;
			readonly lastReceipt?: OperationReceipt;
			readonly message: "operation state unknown / verification required";
	  };

export const CLIENT_POLL_TIMEOUT_MESSAGE = "operation state unknown / verification required" as const;

/** Gate/transport rejection. Distinct from a terminal receipt that carries `error`. */
export type RejectedOperation = { readonly error: ProjectError; readonly http: number };

/** Narrow a submit/poll result: rejected (HTTP gate) vs receipt. `"error" in x` is not enough — receipts also carry `error`. */
export function isRejected(value: OperationReceipt | RejectedOperation): value is RejectedOperation {
	return "http" in value && typeof (value as { http?: unknown }).http === "number";
}

export type ProjectMachineTransport = {
	discover(): Promise<ProjectCapabilities>;
	submit(req: OperationRequest): Promise<OperationReceipt | RejectedOperation>;
	poll(operationId: string): Promise<OperationReceipt | RejectedOperation>;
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

export type IdempotencyDecision =
	| { readonly kind: "execute" }
	| { readonly kind: "replay"; readonly receipt: OperationReceipt }
	| { readonly kind: "conflict"; readonly receipt: OperationReceipt };

export function isTerminalReceipt(status: OperationStatus | string): boolean {
	return (TERMINAL_OPERATION_STATUSES as readonly string[]).includes(status);
}

export function isOperationStatus(value: unknown): value is OperationStatus {
	return typeof value === "string" && (OPERATION_STATUSES as readonly string[]).includes(value);
}

export const TRACE_ONLY_PAYLOAD_KEYS = ["taskId", "jobId", "correlationId", "traceId"] as const;

export function stripTraceMetadata(payload: unknown): unknown {
	if (payload === undefined) return {};
	if (!payload || typeof payload !== "object" || Array.isArray(payload)) return payload;
	const out: Record<string, unknown> = {};
	for (const [key, value] of Object.entries(payload as Record<string, unknown>)) {
		if ((TRACE_ONLY_PAYLOAD_KEYS as readonly string[]).includes(key)) continue;
		out[key] = value;
	}
	return out;
}

export function stableStringify(value: unknown): string {
	if (value === null || typeof value !== "object") return JSON.stringify(value);
	if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
	const rec = value as Record<string, unknown>;
	const keys = Object.keys(rec).sort();
	return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify(rec[key])}`).join(",")}}`;
}

export function canonicalPayload(payload: unknown): string {
	return stableStringify(stripTraceMetadata(payload));
}

export function payloadConflict(a: unknown, b: unknown): boolean {
	return canonicalPayload(a) !== canonicalPayload(b);
}

export function operationFingerprint(req: {
	readonly operation: string;
	readonly action: string;
	readonly resource: ResourceRef;
	readonly environment: string;
	readonly payload: unknown;
}): string {
	return stableStringify({
		operation: req.operation,
		action: req.action,
		resource: req.resource,
		environment: req.environment,
		payload: stripTraceMetadata(req.payload),
	});
}

export const FIXTURE_APPROVAL_PROOF_SECRET = "project-machine-fixture-proof";
export const APPROVAL_PROOF_PREFIX = "v1:" as const;

export function approvalDecisionCanon(bind: ApprovalBinding): string {
	return stableStringify({
		approvalId: bind.approvalId,
		authority: bind.authority,
		projectId: bind.projectId,
		environment: bind.environment,
		action: bind.action,
		resourceId: bind.resourceId,
		revision: bind.revision,
		decidedAt: bind.decidedAt,
		actorRef: bind.actorRef ?? "",
	});
}

function hmacHex(secret: string, data: string): string {
	return createHmac("sha256", secret).update(data).digest("hex");
}

export function signApprovalBinding(bind: ApprovalBinding, secret: string): ApprovalBinding {
	const unsigned = { ...bind, proof: undefined };
	delete (unsigned as { proof?: string }).proof;
	return { ...bind, proof: `${APPROVAL_PROOF_PREFIX}${hmacHex(secret, approvalDecisionCanon(unsigned))}` };
}

/**
 * Approval trust boundary.
 *
 * `PROJECT_MACHINE_TRUST_MODE`:
 *   - `service` — only `APPROVAL_PROOF_SECRET` is trusted. Unset secret → nothing is trusted (fail-closed).
 *   - `fixture` — explicit test opt-in: the public fixture secret is trusted in addition to
 *     `APPROVAL_PROOF_SECRET`. Refused under `NODE_ENV=production`.
 *   - unset / unknown — treated as `service`. The fixture secret is NEVER trusted implicitly;
 *     `NODE_ENV` (unset, development, test) does not enable it.
 *
 * HMAC proves possession of the shared signing secret, not the human decision itself. Any holder
 * of `APPROVAL_PROOF_SECRET` can mint approvals; a Kit/caller that must not issue human approval
 * must not receive it. Post (approval authority) signs; Project APIs verify.
 */
export const APPROVAL_TRUST_MODE_ENV = "PROJECT_MACHINE_TRUST_MODE" as const;
export type ApprovalTrustMode = "service" | "fixture";

export function approvalTrustMode(env: NodeJS.Dict<string> = process.env): ApprovalTrustMode {
	const raw = env[APPROVAL_TRUST_MODE_ENV];
	if (raw === "fixture" && env.NODE_ENV !== "production") return "fixture";
	return "service";
}

export function approvalProofSecretsFromEnv(env: NodeJS.Dict<string> = process.env): string[] {
	const secrets: string[] = [];
	if (typeof env.APPROVAL_PROOF_SECRET === "string" && env.APPROVAL_PROOF_SECRET.length > 0) {
		secrets.push(env.APPROVAL_PROOF_SECRET);
	}
	if (approvalTrustMode(env) === "fixture") secrets.push(FIXTURE_APPROVAL_PROOF_SECRET);
	return secrets;
}

export function verifyApprovalProof(bind: ApprovalBinding, secrets: readonly string[]): boolean {
	if (!bind.proof?.startsWith(APPROVAL_PROOF_PREFIX) || secrets.length === 0) return false;
	const actual = Buffer.from(bind.proof);
	for (const secret of secrets) {
		const expected = Buffer.from(
			`${APPROVAL_PROOF_PREFIX}${hmacHex(secret, approvalDecisionCanon(bind))}`,
		);
		if (actual.length === expected.length && timingSafeEqual(actual, expected)) return true;
	}
	return false;
}

export function isAuthenticApproval(
	bind: ApprovalBinding,
	secrets: readonly string[] = approvalProofSecretsFromEnv(),
): boolean {
	return verifyApprovalProof(bind, secrets);
}

/** Default approval lifetime. Bindings older than this fail closed as stale. */
export const DEFAULT_APPROVAL_MAX_AGE_MS = 24 * 60 * 60 * 1000;
export const APPROVAL_CLOCK_SKEW_MS = 60_000;

export type ApprovalFreshness =
	| { readonly ok: true }
	| { readonly ok: false; readonly reason: "decidedAt_invalid" | "approval_expired" };

export function approvalFreshness(
	bind: Pick<ApprovalBinding, "decidedAt">,
	opts?: { now?: number; maxAgeMs?: number; clockSkewMs?: number },
): ApprovalFreshness {
	const now = opts?.now ?? Date.now();
	const maxAgeMs = opts?.maxAgeMs ?? DEFAULT_APPROVAL_MAX_AGE_MS;
	const clockSkewMs = opts?.clockSkewMs ?? APPROVAL_CLOCK_SKEW_MS;
	const decided = Date.parse(bind.decidedAt);
	if (!Number.isFinite(decided)) return { ok: false, reason: "decidedAt_invalid" };
	if (decided - now > clockSkewMs) return { ok: false, reason: "decidedAt_invalid" };
	if (now - decided > maxAgeMs) return { ok: false, reason: "approval_expired" };
	return { ok: true };
}

/**
 * Fail-closed default for callers that do not pass a site policy.
 * Local and brand hosts only. Project domains are not listed here.
 */
export const DEFAULT_PUBLIC_VERIFY_HOSTS = [
	"127.0.0.1",
	"localhost",
	"192.168.1.111",
	"webs.cool",
	"croco.team",
] as const;

export type PublicVerifyPolicy = {
	readonly allowHosts: readonly string[];
	readonly timeoutMs: number;
	readonly maxBytes: number;
};

export const DEFAULT_PUBLIC_VERIFY_POLICY: PublicVerifyPolicy = {
	allowHosts: DEFAULT_PUBLIC_VERIFY_HOSTS,
	timeoutMs: 3_000,
	maxBytes: 256_000,
};

/**
 * Trusted fetch origin for one site. The contract does not embed project domains.
 * `canonicalOrigin` is an absolute http(s) origin plus an optional deployment base path
 * (`https://thecupof.com`, `http://192.168.1.111/tourlark`). `allowHosts` adds exact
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
export const DEFAULT_ARTICLE_HTML_PATH = "/articles";

export type ParsedPublicVerifySite = {
	readonly protocol: "http:" | "https:";
	readonly hostname: string;
	readonly port: string;
	readonly basePath: string;
	readonly hosts: readonly string[];
	readonly articleHtmlPath: string;
};

export type DisallowedPublicRedirect = "external" | "loopback";

const DNS_HOST =
	/^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/;

function bareHostname(url: URL): string {
	let host = url.hostname.toLowerCase();
	if (host.startsWith("[") && host.endsWith("]")) host = host.slice(1, -1);
	return host.replace(/\.+$/, "");
}

function isIpv4(host: string): boolean {
	const parts = host.split(".");
	if (parts.length !== 4) return false;
	for (const part of parts) {
		if (!/^\d{1,3}$/.test(part)) return false;
		if (Number(part) > 255) return false;
	}
	return true;
}

/** Loopback, link-local (including instance metadata), unspecified, and IPv4-mapped literals. */
function isSpecialUseHost(host: string): boolean {
	const name = host.toLowerCase().replace(/\.+$/, "");
	if (name === "localhost" || name.endsWith(".localhost")) return true;
	if (isIpv4(name)) {
		const [a, b] = name.split(".").map(Number);
		if (a === 0 || a === 127 || a === 255) return true;
		if (a === 169 && b === 254) return true;
		if (a !== undefined && a >= 224) return true;
		return false;
	}
	if (!name.includes(":")) return false;
	if (name === "::" || name === "::1" || name.startsWith("::ffff:")) return true;
	if (name.startsWith("fe80:") || name.startsWith("fc") || name.startsWith("fd") || name.startsWith("ff")) return true;
	return false;
}

function isAcceptableCanonicalHost(host: string): boolean {
	if (!host || host.includes("*") || host.includes("/") || host.includes("@") || host.includes(" ")) return false;
	if (isIpv4(host)) return true;
	if (host.includes(":")) return /^[0-9a-f:]+$/.test(host);
	return DNS_HOST.test(host);
}

function onceDecoded(value: string): string {
	try {
		return decodeURIComponent(value);
	} catch {
		return value;
	}
}

function hasDotSegment(value: string): boolean {
	const candidates = [value, onceDecoded(value)];
	for (const candidate of candidates) {
		if (candidate.includes("\\") || candidate.includes("\0")) return true;
		if (/%2e%2e/i.test(candidate) || /%2f/i.test(candidate) || /%5c/i.test(candidate)) return true;
		const segments = candidate.split(/[/?#\\]/);
		if (segments.some((segment) => segment === "." || segment === "..")) return true;
	}
	return false;
}

function formatHttpUrl(url: URL): string {
	const host = bareHostname(url);
	const port = url.port ? `:${url.port}` : "";
	const hostText = host.includes(":") ? `[${host}]` : host;
	return `${url.protocol}//${hostText}${port}${url.pathname}${url.search}`;
}

function directoryBase(base: URL): URL {
	const copy = new URL(base.href);
	const path = copy.pathname.replace(/\/+$/, "");
	copy.pathname = path === "" ? "/" : `${path}/`;
	copy.search = "";
	copy.hash = "";
	return copy;
}

function parseExtraHost(token: string, protocol: string, port: string): string | null {
	const raw = token.trim().toLowerCase();
	if (!raw || raw.includes("*") || raw.includes("/") || raw.includes("@") || /\s/.test(raw) || raw.includes("\\")) {
		return null;
	}
	if (raw.includes("://")) {
		let url: URL;
		try {
			url = new URL(raw);
		} catch {
			return null;
		}
		if (url.username || url.password || url.search || url.hash) return null;
		if (url.protocol !== protocol || url.port !== port) return null;
		if (url.pathname.replace(/\/+$/, "") !== "") return null;
		return bareHostname(url);
	}
	if (raw.includes(":")) return null;
	const host = raw.replace(/\.+$/, "");
	if (!host || host.startsWith(".") || host.includes("..")) return null;
	return host;
}

const ARTICLE_HTML_SEGMENT = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

/**
 * Already-normalized local prefix, or `/articles` when omitted.
 * Scheme, host, query, hash, dot-segments, and percent-encoding are rejected.
 */
export function normalizeArticleHtmlPath(value: string | undefined): string | null {
	if (value === undefined) return DEFAULT_ARTICLE_HTML_PATH;
	if (typeof value !== "string") return null;
	if (value.length < 2 || value.length > 128) return null;
	if (value !== value.trim()) return null;
	if (!value.startsWith("/") || value.startsWith("//") || value.endsWith("/")) return null;
	if (value.includes("//") || value.includes("\\") || value.includes("?") || value.includes("#")) return null;
	if (value.includes("%") || value.includes(":") || value.includes("@")) return null;
	if (/[\u0000-\u0020\u007F]/.test(value)) return null;
	const segments = value.slice(1).split("/");
	if (segments.length === 0 || segments.length > 8) return null;
	for (const segment of segments) {
		if (segment === "." || segment === ".." || !ARTICLE_HTML_SEGMENT.test(segment)) return null;
	}
	return value;
}

/** Returns null when the caller policy is not a single trusted origin. Fail closed on null. */
export function parsePublicVerifySitePolicy(site: PublicVerifySitePolicy): ParsedPublicVerifySite | null {
	const raw = site.canonicalOrigin?.trim() ?? "";
	if (!raw || /[\u0000-\u001F\u007F\\]/.test(raw) || raw.includes("#")) return null;
	let url: URL;
	try {
		url = new URL(raw);
	} catch {
		return null;
	}
	if (url.protocol !== "http:" && url.protocol !== "https:") return null;
	if (url.username || url.password || url.search || url.hash) return null;
	const hostname = bareHostname(url);
	if (!isAcceptableCanonicalHost(hostname)) return null;
	if (hasDotSegment(url.pathname)) return null;
	const basePath = url.pathname.replace(/\/+$/, "");
	const hosts = [hostname];
	for (const token of site.allowHosts ?? []) {
		const extra = parseExtraHost(token, url.protocol, url.port);
		if (!extra || !DNS_HOST.test(extra)) return null;
		if (isSpecialUseHost(extra) || isIpv4(extra)) return null;
		if (extra === hostname || hosts.includes(extra)) continue;
		hosts.push(extra);
	}
	const articleHtmlPath = normalizeArticleHtmlPath(site.articleHtmlPath);
	if (!articleHtmlPath) return null;
	const protocol: "http:" | "https:" = url.protocol === "https:" ? "https:" : "http:";
	return { protocol, hostname, port: url.port, basePath, hosts, articleHtmlPath };
}

function urlMatchesParsedSite(url: URL, site: ParsedPublicVerifySite): boolean {
	if (url.protocol !== site.protocol || url.port !== site.port) return false;
	if (url.username || url.password || url.hash) return false;
	const host = bareHostname(url);
	if (!site.hosts.includes(host)) return false;
	if (isSpecialUseHost(host) && host !== site.hostname) return false;
	if (hasDotSegment(url.pathname)) return false;
	if (site.basePath === "") return url.pathname.startsWith("/");
	return url.pathname === site.basePath || url.pathname.startsWith(`${site.basePath}/`);
}

function sameSiteRoot(a: ParsedPublicVerifySite, b: ParsedPublicVerifySite): boolean {
	return a.protocol === b.protocol && a.hostname === b.hostname && a.port === b.port && a.basePath === b.basePath;
}

/**
 * Joins `publicUrl` onto `publicBaseUrl`'s directory. A root-absolute article path keeps a
 * deployment base path: `/articles/x` on `https://host/tourlark` is `https://host/tourlark/articles/x`.
 * An origin-only base stays at the host root. Absolute http(s) URLs are returned for the allowlist
 * to accept or reject; other schemes and protocol-relative URLs are rejected.
 */
export function resolvePublicVerifyUrl(publicUrl: string, publicBaseUrl?: string): string | null {
	const trimmed = publicUrl.trim();
	if (!trimmed || /[\u0000-\u001F\u007F\\]/.test(trimmed) || trimmed.includes("#")) return null;
	if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
		let abs: URL;
		try {
			abs = new URL(trimmed);
		} catch {
			return null;
		}
		if (abs.protocol !== "http:" && abs.protocol !== "https:") return null;
		if (abs.username || abs.password) return abs.toString();
		if (hasDotSegment(abs.pathname)) return null;
		return formatHttpUrl(abs);
	}
	if (trimmed.startsWith("//") || !publicBaseUrl) return null;
	let base: URL;
	try {
		base = new URL(publicBaseUrl);
	} catch {
		return null;
	}
	if (base.protocol !== "http:" && base.protocol !== "https:") return null;
	if (/[\u0000-\u001F\u007F\\]/.test(publicBaseUrl)) return null;
	const relative = trimmed.replace(/^\/+/, "");
	if (!relative || relative.startsWith("/") || hasDotSegment(relative) || hasDotSegment(trimmed)) return null;
	const dir = directoryBase(base);
	let resolved: URL;
	try {
		resolved = new URL(relative, dir);
	} catch {
		return null;
	}
	if (base.username || base.password || resolved.username || resolved.password) return resolved.toString();
	if (resolved.protocol !== dir.protocol || resolved.port !== dir.port) return null;
	if (bareHostname(resolved) !== bareHostname(dir)) return null;
	if (!resolved.pathname.startsWith(dir.pathname) || hasDotSegment(resolved.pathname)) return null;
	return formatHttpUrl(resolved);
}

/**
 * Legacy host check. Suffix match is unchanged for existing callers.
 * New site verification uses parsePublicVerifySitePolicy, which is exact-host.
 */
export function isAllowedPublicVerifyUrl(
	raw: string,
	allowHosts: readonly string[] = DEFAULT_PUBLIC_VERIFY_HOSTS,
): boolean {
	let url: URL;
	try {
		url = new URL(raw);
	} catch {
		return false;
	}
	if (url.protocol !== "http:" && url.protocol !== "https:") return false;
	if (url.username || url.password) return false;
	const host = bareHostname(url);
	return allowHosts.some((allowed) => {
		const name = allowed.toLowerCase();
		return host === name || host.endsWith(`.${name}`);
	});
}

/**
 * Classifies a redirect Location. `loopback` includes link-local and IPv4-mapped literals.
 * A same-policy target returns null; callers still must not follow it.
 */
export function classifyDisallowedPublicRedirect(
	location: string,
	requestUrl: string,
	trust?: { readonly site?: PublicVerifySitePolicy; readonly allowHosts?: readonly string[] },
): DisallowedPublicRedirect | null {
	let target: URL;
	try {
		target = new URL(location, requestUrl);
	} catch {
		return "external";
	}
	if (target.protocol !== "http:" && target.protocol !== "https:") return "external";
	const host = bareHostname(target);
	if (isSpecialUseHost(host)) return "loopback";
	if (target.username || target.password) return "external";
	if (trust?.site) {
		const parsed = parsePublicVerifySitePolicy(trust.site);
		if (!parsed || !urlMatchesParsedSite(target, parsed)) return "external";
		return null;
	}
	if (!isAllowedPublicVerifyUrl(target.toString(), trust?.allowHosts ?? DEFAULT_PUBLIC_VERIFY_HOSTS)) {
		return "external";
	}
	return null;
}

export async function fetchAnonymousPublicArticle(
	url: string,
	opts?: {
		fetch?: typeof fetch;
		policy?: Partial<PublicVerifyPolicy>;
		site?: PublicVerifySitePolicy;
	},
): Promise<{ ok: boolean; status?: number; json?: Record<string, unknown>; reason?: string }> {
	const policy: PublicVerifyPolicy = { ...DEFAULT_PUBLIC_VERIFY_POLICY, ...opts?.policy };
	if (opts?.site) {
		const parsed = parsePublicVerifySitePolicy(opts.site);
		if (!parsed) return { ok: false, reason: "site_policy_invalid" };
		let target: URL;
		try {
			target = new URL(url);
		} catch {
			return { ok: false, reason: "host_not_allowlisted" };
		}
		if (!urlMatchesParsedSite(target, parsed)) return { ok: false, reason: "host_not_allowlisted" };
	} else if (!isAllowedPublicVerifyUrl(url, policy.allowHosts)) {
		return { ok: false, reason: "host_not_allowlisted" };
	}
	const fetchImpl = opts?.fetch ?? fetch;
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), policy.timeoutMs);
	try {
		const res = await fetchImpl(url, {
			method: "GET",
			redirect: "error",
			headers: { accept: "application/json" },
			signal: controller.signal,
		});
		if (res.type === "opaqueredirect" || (res.status >= 300 && res.status < 400)) {
			await res.body?.cancel().catch(() => undefined);
			return { ok: false, status: res.status, reason: "redirect_denied" };
		}
		const buf = await res.arrayBuffer();
		if (buf.byteLength > policy.maxBytes) return { ok: false, status: res.status, reason: "response_too_large" };
		if (!res.ok) return { ok: false, status: res.status, reason: "http_not_ok" };
		const text = new TextDecoder().decode(buf);
		let json: Record<string, unknown>;
		try {
			json = JSON.parse(text) as Record<string, unknown>;
		} catch {
			return { ok: false, status: res.status, reason: "not_json" };
		}
		return { ok: true, status: res.status, json };
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		if (/abort/i.test(message)) return { ok: false, reason: "timeout" };
		if (/redirect/i.test(message)) return { ok: false, reason: "redirect_denied" };
		return { ok: false, reason: "fetch_failed" };
	} finally {
		clearTimeout(timer);
	}
}

/**
 * Keys that must never appear on an anonymous public article body.
 * Matched case-insensitively at the top level only, so article copy can contain the words.
 */
export const PUBLIC_TRANSLATION_FORBIDDEN_KEYS = [
	"authorization",
	"cookie",
	"password",
	"secret",
	"token",
	"proof",
	"credential",
	"apikey",
	"api_key",
	"approval",
] as const;

export type PublicTranslationFailureReason =
	| "not_an_object"
	| "credential_in_public_body"
	| "not_published"
	| "public_locale_missing"
	| "public_source_locale_leak"
	| "public_locale_mismatch"
	| "public_resource_mismatch"
	| "public_revision_mismatch"
	| "public_source_revision_missing"
	| "public_source_revision_mismatch"
	| "public_canonical_missing"
	| "public_canonical_mismatch";

export type PublicTranslationAssessment =
	| {
			readonly ok: true;
			readonly locale: string;
			readonly revision: string;
			readonly articleId: string;
			readonly sourceArticleRevision: string;
	  }
	| { readonly ok: false; readonly reason: PublicTranslationFailureReason };

/**
 * Anonymous public JSON proves a target locale only when it is published, locale-matched,
 * and free of credential fields. A source-locale document is not proof of the translation.
 * The assessment never echoes the body.
 */
export function assessPublicArticleTranslation(input: {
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
}): PublicTranslationAssessment {
	if (!input.json || typeof input.json !== "object" || Array.isArray(input.json)) {
		return { ok: false, reason: "not_an_object" };
	}
	const rec = input.json as Record<string, unknown>;
	for (const key of Object.keys(rec)) {
		if ((PUBLIC_TRANSLATION_FORBIDDEN_KEYS as readonly string[]).includes(key.toLowerCase())) {
			return { ok: false, reason: "credential_in_public_body" };
		}
	}
	if (rec.status !== "published") return { ok: false, reason: "not_published" };
	const locale = canonicalizeArticleLocale(rec.locale ?? rec.lang);
	if (!locale) return { ok: false, reason: "public_locale_missing" };
	const target = canonicalizeArticleLocale(input.targetLocale);
	const source = input.sourceLocale === undefined ? null : canonicalizeArticleLocale(input.sourceLocale);
	if (source && locale === source && source !== target) {
		return { ok: false, reason: "public_source_locale_leak" };
	}
	if (!target || locale !== target) return { ok: false, reason: "public_locale_mismatch" };
	const id = typeof rec.id === "string" ? rec.id : typeof rec.articleId === "string" ? rec.articleId : "";
	if (id !== input.articleId) return { ok: false, reason: "public_resource_mismatch" };
	if (typeof rec.revision !== "string" || rec.revision !== input.revision) {
		return { ok: false, reason: "public_revision_mismatch" };
	}
	const publishedSource = readSourceArticleRevision(rec);
	if (!publishedSource.ok) return { ok: false, reason: "public_source_revision_missing" };
	if (input.sourceArticleRevision !== undefined && publishedSource.sourceArticleRevision !== input.sourceArticleRevision) {
		return { ok: false, reason: "public_source_revision_mismatch" };
	}
	if (
		input.site &&
		input.canonicalOrigin !== undefined &&
		input.canonicalOrigin !== input.site.canonicalOrigin
	) {
		return { ok: false, reason: "public_canonical_mismatch" };
	}
	if (
		input.site &&
		input.articleHtmlPath !== undefined &&
		input.articleHtmlPath !== input.site.articleHtmlPath
	) {
		return { ok: false, reason: "public_canonical_mismatch" };
	}
	const trustedOrigin = input.site?.canonicalOrigin ?? input.canonicalOrigin;
	if (trustedOrigin !== undefined) {
		const trustedHtmlPath = input.site ? input.site.articleHtmlPath : input.articleHtmlPath;
		const expected = expectedPublicTranslationCanonical({
			canonicalOrigin: trustedOrigin,
			articleId: input.articleId,
			targetLocale: target,
			articleHtmlPath: trustedHtmlPath,
			site: input.site,
		});
		const actual = rec.canonical;
		if (typeof actual !== "string" || actual.trim() === "") {
			return { ok: false, reason: "public_canonical_missing" };
		}
		if (!expected || !samePublicCanonical(actual, expected, target)) {
			return { ok: false, reason: "public_canonical_mismatch" };
		}
	}
	return {
		ok: true,
		locale,
		revision: rec.revision,
		articleId: id,
		sourceArticleRevision: publishedSource.sourceArticleRevision,
	};
}

/** Public projection of a published translation. Drafts return null so the draft body is not emitted. */
export function projectPublicArticleTranslation(input: {
	readonly status: string;
	readonly publicUrl?: string;
	readonly articleId: string;
	readonly targetLocale: string;
	readonly revision: string;
	readonly sourceArticleRevision: string;
	readonly title: string;
	readonly body: string;
}): Record<string, unknown> | null {
	if (input.status !== "published" || !input.publicUrl) return null;
	const target = canonicalizeArticleLocale(input.targetLocale);
	if (!target || target !== input.targetLocale) return null;
	if (!isOpaqueRevision(input.sourceArticleRevision) || rejectNumericRevision(input.sourceArticleRevision)) return null;
	return {
		id: input.articleId,
		locale: target,
		revision: input.revision,
		sourceArticleRevision: input.sourceArticleRevision,
		sourceRevision: input.sourceArticleRevision,
		title: input.title,
		content: input.body,
		status: "published",
		url: input.publicUrl,
	};
}

export function publicArticleTranslationPath(articleId: string, targetLocale: string): string {
	return `${DEFAULT_ARTICLE_HTML_PATH}/${encodeURIComponent(articleId)}?lang=${encodeURIComponent(targetLocale)}`;
}

/** Final HTML path for a trusted prefix. The id and `lang` query match the JSON proof path. */
function translationHtmlCanonicalPath(articleHtmlPath: string, articleId: string, targetLocale: string): string {
	const proof = publicArticleTranslationPath(articleId, targetLocale);
	return `${articleHtmlPath}${proof.slice(DEFAULT_ARTICLE_HTML_PATH.length)}`;
}

/**
 * Final HTML canonical a trusted site policy requires on the public translation JSON.
 * The prefix comes from `site.articleHtmlPath` or `articleHtmlPath`, never from a payload.
 * Omitted prefix keeps `/articles/:id?lang`.
 */
export function expectedPublicTranslationCanonical(input: {
	readonly canonicalOrigin: string;
	readonly articleId: string;
	readonly targetLocale: string;
	readonly articleHtmlPath?: string;
	readonly site?: PublicVerifySitePolicy;
}): string | null {
	if (!input.articleId || /[\u0000-\u001F\u007F\\/]/.test(input.articleId) || input.articleId.includes("..")) {
		return null;
	}
	if (canonicalizeArticleLocale(input.targetLocale) !== input.targetLocale) return null;
	if (input.site && input.site.canonicalOrigin !== input.canonicalOrigin) return null;
	if (
		input.site &&
		input.articleHtmlPath !== undefined &&
		input.articleHtmlPath !== input.site.articleHtmlPath
	) {
		return null;
	}
	const articleHtmlPath = normalizeArticleHtmlPath(input.site ? input.site.articleHtmlPath : input.articleHtmlPath);
	if (!articleHtmlPath) return null;
	if (!parsePublicVerifySitePolicy({ canonicalOrigin: input.canonicalOrigin, articleHtmlPath })) return null;
	return resolvePublicVerifyUrl(
		translationHtmlCanonicalPath(articleHtmlPath, input.articleId, input.targetLocale),
		input.canonicalOrigin,
	);
}

/** Path text before `?` or `#`, without decoding percent-escapes or dot-segments. */
function rawHttpPath(value: string): string | null {
	const match = /^[a-z][a-z0-9+.-]*:\/\/[^/?#]+(\/[^?#]*)?(?:\?[^#]*)?$/i.exec(value);
	if (!match) return null;
	const path = match[1] ?? "/";
	if (!path.startsWith("/") || path.includes("//")) return null;
	return path;
}

function samePublicCanonical(actual: string, expected: string, targetLocale: string): boolean {
	if (actual !== actual.trim() || /[\u0000-\u001F\u007F\\]/.test(actual) || actual.includes("#")) return false;
	const actualPath = rawHttpPath(actual);
	const expectedPath = rawHttpPath(expected);
	if (!actualPath || !expectedPath || actualPath !== expectedPath) return false;
	if (hasDotSegment(actualPath) || hasDotSegment(expectedPath)) return false;
	let left: URL;
	let right: URL;
	try {
		left = new URL(actual);
		right = new URL(expected);
	} catch {
		return false;
	}
	if (left.username || left.password || left.hash) return false;
	if (left.protocol !== right.protocol || left.port !== right.port) return false;
	if (bareHostname(left) !== bareHostname(right) || left.pathname !== right.pathname) return false;
	if (left.pathname !== actualPath || right.pathname !== expectedPath) return false;
	const keys = [...left.searchParams.keys()];
	return keys.length === 1 && keys[0] === "lang" && left.searchParams.get("lang") === targetLocale;
}

export function resolvePublicTranslationVerifyUrl(input: {
	readonly publicBaseUrl?: string;
	readonly articleId: string;
	readonly targetLocale: string;
	readonly allowHosts?: readonly string[];
	readonly site?: PublicVerifySitePolicy;
}): { readonly ok: true; readonly url: string } | { readonly ok: false; readonly reason: "locale_invalid" | "unresolvable" | "host_not_allowlisted" | "site_policy_invalid" } {
	if (canonicalizeArticleLocale(input.targetLocale) !== input.targetLocale) {
		return { ok: false, reason: "locale_invalid" };
	}
	const parsedSite = input.site ? parsePublicVerifySitePolicy(input.site) : null;
	if (input.site && !parsedSite) return { ok: false, reason: "site_policy_invalid" };
	if (parsedSite && input.publicBaseUrl) {
		const parsedBase = parsePublicVerifySitePolicy({ canonicalOrigin: input.publicBaseUrl });
		if (!parsedBase || !sameSiteRoot(parsedBase, parsedSite)) return { ok: false, reason: "site_policy_invalid" };
	}
	const base = input.publicBaseUrl ?? input.site?.canonicalOrigin;
	const url = base
		? resolvePublicVerifyUrl(publicArticleTranslationPath(input.articleId, input.targetLocale), base)
		: null;
	if (!url) return { ok: false, reason: "unresolvable" };
	if (parsedSite) {
		let target: URL;
		try {
			target = new URL(url);
		} catch {
			return { ok: false, reason: "host_not_allowlisted" };
		}
		if (!urlMatchesParsedSite(target, parsedSite)) return { ok: false, reason: "host_not_allowlisted" };
	} else if (!isAllowedPublicVerifyUrl(url, input.allowHosts ?? DEFAULT_PUBLIC_VERIFY_HOSTS)) {
		return { ok: false, reason: "host_not_allowlisted" };
	}
	return { ok: true, url };
}

/**
 * Anonymous GET only. There is no credential argument: public verification must not send
 * Authorization, cookies, or approval proofs. Draft JSON and source-locale JSON are not success.
 */
export async function verifyPublicArticleTranslation(input: {
	readonly publicBaseUrl?: string;
	readonly articleId: string;
	readonly targetLocale: string;
	readonly sourceLocale?: string;
	readonly revision: string;
	readonly sourceArticleRevision?: string;
	readonly fetch?: typeof fetch;
	readonly policy?: Partial<PublicVerifyPolicy>;
	/** Per-site origin and exact hosts. Replaces the default allowlist for this call. */
	readonly site?: PublicVerifySitePolicy;
}): Promise<
	| {
			readonly ok: true;
			readonly url: string;
			readonly locale: string;
			readonly revision: string;
			readonly articleId: string;
			readonly sourceArticleRevision: string;
	  }
	| { readonly ok: false; readonly url?: string; readonly reason: string }
> {
	const resolved = resolvePublicTranslationVerifyUrl({
		publicBaseUrl: input.publicBaseUrl,
		articleId: input.articleId,
		targetLocale: input.targetLocale,
		allowHosts: input.policy?.allowHosts,
		site: input.site,
	});
	if (!resolved.ok) return resolved;
	const fetched = await fetchAnonymousPublicArticle(resolved.url, {
		fetch: input.fetch,
		policy: input.policy,
		site: input.site,
	});
	if (!fetched.ok || !fetched.json) {
		return { ok: false, url: resolved.url, reason: fetched.reason ?? "public_get_failed" };
	}
	const assessed = assessPublicArticleTranslation({
		json: fetched.json,
		articleId: input.articleId,
		targetLocale: input.targetLocale,
		sourceLocale: input.sourceLocale,
		revision: input.revision,
		sourceArticleRevision: input.sourceArticleRevision,
		site: input.site,
		canonicalOrigin: input.site?.canonicalOrigin,
		articleHtmlPath: input.site?.articleHtmlPath,
	});
	if (!assessed.ok) return { ok: false, url: resolved.url, reason: assessed.reason };
	return {
		ok: true,
		url: resolved.url,
		locale: assessed.locale,
		revision: assessed.revision,
		articleId: assessed.articleId,
		sourceArticleRevision: assessed.sourceArticleRevision,
	};
}

export function approvalMatchesRequest(req: OperationRequest): boolean {
	const validated = validateApprovalBinding(req.approval);
	if (!validated.ok) return false;
	const bind = validated.bind;
	return (
		bind.projectId === req.projectId &&
		bind.environment === req.environment &&
		resourceMatchesBinding(req.resource, bind.resourceId) &&
		bind.revision === req.revision &&
		bind.action === req.action
	);
}

export type IdempotencyRecord = {
	readonly payload: unknown;
	readonly receipt: OperationReceipt;
};

export function decideIdempotency(
	stored: IdempotencyRecord | undefined,
	incomingPayload: unknown,
): IdempotencyDecision {
	if (!stored) return { kind: "execute" };
	if (payloadConflict(stored.payload, incomingPayload)) {
		const receipt: OperationReceipt = {
			operationId: stored.receipt.operationId,
			status: "conflict",
			idempotencyKey: stored.receipt.idempotencyKey,
			acceptedAt: stored.receipt.acceptedAt,
			completedAt: new Date().toISOString(),
			error: {
				code: "conflict",
				message: "Same idempotency key with a different payload",
			},
		};
		return { kind: "conflict", receipt };
	}
	return { kind: "replay", receipt: stored.receipt };
}

export function errorCodeFor(kind: "capability" | "policy" | "availability"): ProjectErrorCode {
	switch (kind) {
		case "capability":
			return "unsupported";
		case "policy":
			return "forbidden";
		case "availability":
			return "unavailable";
	}
}

export type CapabilityLookup = {
	readonly implemented: boolean;
	readonly availability: Availability;
};

export function classifyOperationError(
	lookup: CapabilityLookup,
	opts?: { subjectAllowed?: boolean },
): ProjectErrorCode | null {
	if (lookup.availability === "down") return "unavailable";
	if (!lookup.implemented) return "unsupported";
	if (opts?.subjectAllowed === false) return "forbidden";
	return null;
}

export async function pollUntilTerminal(
	transport: Pick<ProjectMachineTransport, "poll">,
	operationId: string,
	opts?: { timeoutMs?: number; intervalMs?: number; now?: () => number; sleep?: (ms: number) => Promise<void> },
): Promise<ClientPollOutcome> {
	const timeoutMs = opts?.timeoutMs ?? 5_000;
	const intervalMs = opts?.intervalMs ?? 25;
	const now = opts?.now ?? Date.now;
	const sleep = opts?.sleep ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));
	const deadline = now() + timeoutMs;
	let lastReceipt: OperationReceipt | undefined;
	while (now() < deadline) {
		const polled = await transport.poll(operationId);
		if ("error" in polled) {
			await sleep(intervalMs);
			continue;
		}
		lastReceipt = polled;
		if (isTerminalReceipt(polled.status)) {
			return { kind: "terminal", receipt: polled };
		}
		await sleep(intervalMs);
	}
	return {
		kind: "unknown",
		reason: "client_stopped_waiting",
		operationId,
		lastReceipt,
		message: CLIENT_POLL_TIMEOUT_MESSAGE,
	};
}

export class OperationStatusLedger {
	private readonly byId = new Map<string, OperationReceipt>();
	private readonly byIdempotency = new Map<string, IdempotencyRecord>();

	statusByOperationId(operationId: string): OperationReceipt | undefined {
		return this.byId.get(operationId);
	}

	put(receipt: OperationReceipt, payload: unknown): void {
		this.byId.set(receipt.operationId, receipt);
		this.byIdempotency.set(receipt.idempotencyKey, { payload, receipt });
	}

	decide(idempotencyKey: string, incomingPayload: unknown): IdempotencyDecision {
		return decideIdempotency(this.byIdempotency.get(idempotencyKey), incomingPayload);
	}

	accept(req: OperationRequest, operationId: string, acceptedAt: string): OperationReceipt {
		const decision = this.decide(req.idempotencyKey, req.payload);
		if (decision.kind === "replay" || decision.kind === "conflict") return decision.receipt;
		const receipt: OperationReceipt = {
			operationId,
			status: "accepted",
			idempotencyKey: req.idempotencyKey,
			acceptedAt,
			waitHintSec: 30,
		};
		this.put(receipt, req.payload);
		return receipt;
	}
}

export const REQUIRED_CAPABILITIES_FIELDS = [
	"projectId",
	"contractVersion",
	"environment",
	"availability",
	"operations",
] as const;

export const REQUIRED_OPERATION_REQUEST_FIELDS = [
	"operation",
	"projectId",
	"environment",
	"resource",
	"revision",
	"action",
	"payload",
	"idempotencyKey",
] as const;

export const REQUIRED_RECEIPT_FIELDS = ["operationId", "status", "idempotencyKey", "acceptedAt"] as const;

export const REQUIRED_APPROVAL_BIND_FIELDS = REQUIRED_APPROVAL_BINDING_FIELDS;

export const T4_ADMIN_ROLE = {
	consumer: true,
	operatorUi: true,
	permissionSourceOfTruth: false,
	approvalSourceOfTruth: false,
	capabilitySourceOfTruth: false,
	identityProvider: false,
	bearerSourceOfTruth: false,
} as const;

export const INTEGRATION_CATEGORIES = ["source_connector", "project_machine_api", "runner"] as const;
export type IntegrationCategory = (typeof INTEGRATION_CATEGORIES)[number];
