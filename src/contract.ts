/**
 * Team 2 — Project machine contract
 * Schema / wire version: 0.1.0. Package 0.1.1 adds InMemoryOperationStore.latest() only.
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
export const schemaVersion = "0.1.0" as const;
export const PROJECT_MACHINE_CONTRACT_VERSION = schemaVersion;
export const DRAFT_CONTRACT_VERSION = "0.1.0-draft" as const;

/** @deprecated Ratified. Old draft label; not the wire version. */
export const UNRATIFIED_RELEASE_VERSION = DRAFT_CONTRACT_VERSION;

export function isDraftContractVersion(value: string): boolean {
	return value === DRAFT_CONTRACT_VERSION;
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
 */
export type ProjectOperationId =
	| "capabilities.discover"
	| "articles.list"
	| "articles.get"
	| "articles.create"
	| "articles.update"
	| "articles.publish"
	| "articles.unpublish"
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

export function isM1Operation(id: string): boolean {
	return (M1_OPERATION_IDS as readonly string[]).includes(id);
}

export type ProjectOperationDescriptor = {
	readonly id: ProjectOperationId | (string & {});
	/** Capability: implemented in this project's API. Not policy. Not uptime. */
	readonly implemented: boolean;
	readonly requiresApproval?: boolean;
};

export type ProjectCapabilities = {
	readonly projectId: string;
	readonly contractVersion: typeof PROJECT_MACHINE_CONTRACT_VERSION | (string & {});
	readonly environment: ProjectEnvironment;
	/** Now. Unavailable ≠ unsupported. */
	readonly availability: Availability;
	readonly operations: readonly ProjectOperationDescriptor[];
	readonly languages?: readonly string[];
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
	if (operation === "articles.publish" || operation === "articles.unpublish") return "publish";
	if (operation === "reviews.moderate") return "moderate";
	if (operation === "media.write") return "media:write";
	if (operation === "articles.create" || operation === "articles.update" || operation === "pages.update") {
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

export type ProjectMachineTransport = {
	discover(): Promise<ProjectCapabilities>;
	submit(req: OperationRequest): Promise<OperationReceipt | { error: ProjectError; http: number }>;
	poll(operationId: string): Promise<OperationReceipt | { error: ProjectError; http: number }>;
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

export function canonicalPayload(payload: unknown): string {
	return JSON.stringify(payload);
}

export function payloadConflict(a: unknown, b: unknown): boolean {
	return canonicalPayload(a) !== canonicalPayload(b);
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
