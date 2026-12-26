import {
	type IdempotencyDecision,
	type OperationReceipt,
	type OperationRequest,
	type OperationStatus,
	type ProjectCapabilities,
	type ProjectError,
	approvalFreshness,
	approvalMatchesRequest,
	articleTranslationRequiresApproval,
	DEFAULT_APPROVAL_MAX_AGE_MS,
	isArticleTranslationOperation,
	isOpaqueRevision,
	isTerminalReceipt,
	operationFingerprint,
	rejectNumericRevision,
	requiredScopeForOperation,
	validateArticleTranslationRequest,
	type MachineScope,
} from "./contract";
import { approvalProofSecretsFromEnv, isAuthenticApproval } from "./approval";

export type StoredOperation = {
	readonly request: OperationRequest;
	receipt: OperationReceipt;
	readonly payloadCanon: string;
};

export type ResourceRevisionLookup = (resource: { type: string; id: string }) => string | undefined;

export class InMemoryOperationStore {
	private readonly byId = new Map<string, StoredOperation>();
	private readonly byIdempotency = new Map<string, string>();
	private readonly claimed = new Set<string>();
	private seq = 0;
	private deniedSubjects = new Set<string>();
	private grantedScopes: MachineScope[] | null = null;
	private revisionLookup: ResourceRevisionLookup | null = null;
	private proofSecrets: readonly string[] = approvalProofSecretsFromEnv();
	private now: () => number = Date.now;
	private approvalMaxAgeMs = DEFAULT_APPROVAL_MAX_AGE_MS;
	private readonly consumedProofs = new Set<string>();

	constructor(private readonly capabilities: ProjectCapabilities) {}

	denySubject(subjectId: string): void {
		this.deniedSubjects.add(subjectId);
	}

	grantScopes(scopes: readonly MachineScope[]): void {
		this.grantedScopes = [...scopes];
	}

	setRevisionLookup(lookup: ResourceRevisionLookup): void {
		this.revisionLookup = lookup;
	}

	setApprovalProofSecrets(secrets: readonly string[]): void {
		this.proofSecrets = [...secrets];
	}

	setClock(now: () => number): void {
		this.now = now;
	}

	setApprovalMaxAgeMs(ms: number): void {
		this.approvalMaxAgeMs = ms;
	}

	/** First caller to apply this operation wins; concurrent/replay callers must not mutate again. */
	tryClaim(operationId: string): boolean {
		if (this.claimed.has(operationId)) return false;
		const stored = this.byId.get(operationId);
		if (!stored || isTerminalReceipt(stored.receipt.status)) return false;
		this.claimed.add(operationId);
		if (stored.receipt.status === "accepted") this.complete(operationId, "processing");
		return true;
	}

	get(operationId: string): OperationReceipt | undefined {
		return this.byId.get(operationId)?.receipt;
	}

	/** Newest accepted receipt, if any. Package 0.1.1 helper; not a wire change. */
	latest(): OperationReceipt | undefined {
		let newest: OperationReceipt | undefined;
		for (const stored of this.byId.values()) {
			if (!newest || stored.receipt.acceptedAt > newest.acceptedAt) {
				newest = stored.receipt;
			}
		}
		return newest;
	}

	requestOf(operationId: string): OperationRequest | undefined {
		return this.byId.get(operationId)?.request;
	}

	decide(req: OperationRequest): IdempotencyDecision {
		const existingId = this.byIdempotency.get(this.idemKey(req));
		if (!existingId) return { kind: "execute" };
		const stored = this.byId.get(existingId);
		if (!stored) return { kind: "execute" };
		if (operationFingerprint(stored.request) !== operationFingerprint(req)) {
			const receipt: OperationReceipt = {
				operationId: stored.receipt.operationId,
				status: "conflict",
				idempotencyKey: req.idempotencyKey,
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

	accept(
		req: OperationRequest,
		opts?: { subjectId?: string },
	): OperationReceipt | { error: ProjectError; http: number } {
		const gate = this.precheck(req, opts?.subjectId);
		if (gate) return gate;

		const decision = this.decide(req);
		if (decision.kind === "replay") return decision.receipt;
		if (decision.kind === "conflict") return { error: decision.receipt.error!, http: 409 };

		if (req.approval?.proof && this.consumedProofs.has(req.approval.proof)) {
			return {
				error: { code: "forbidden", message: "ApprovalBinding proof was already consumed" },
				http: 403,
			};
		}

		const operationId = `op-${++this.seq}`;
		const acceptedAt = new Date().toISOString();
		const receipt: OperationReceipt = {
			operationId,
			status: "accepted",
			idempotencyKey: req.idempotencyKey,
			acceptedAt,
			waitHintSec: 30,
		};
		this.byId.set(operationId, {
			request: req,
			receipt,
			payloadCanon: operationFingerprint(req),
		});
		this.byIdempotency.set(this.idemKey(req), operationId);
		if (req.approval?.proof) this.consumedProofs.add(req.approval.proof);
		return receipt;
	}

	complete(operationId: string, status: OperationStatus, extra?: Partial<OperationReceipt>): OperationReceipt {
		const stored = this.byId.get(operationId);
		if (!stored) throw new Error(`unknown operationId ${operationId}`);
		stored.receipt = {
			...stored.receipt,
			...extra,
			status,
			completedAt: extra?.completedAt ?? new Date().toISOString(),
		};
		return stored.receipt;
	}

	advance(operationId: string): OperationReceipt {
		const stored = this.byId.get(operationId);
		if (!stored) throw new Error(`unknown operationId ${operationId}`);
		if (stored.receipt.status === "accepted") {
			return this.complete(operationId, "processing");
		}
		if (stored.receipt.status === "processing") {
			return this.complete(operationId, "succeeded", {
				result: stored.request.payload,
			});
		}
		return stored.receipt;
	}

	poll(operationId: string): OperationReceipt | { error: ProjectError; http: number } {
		const receipt = this.get(operationId);
		if (!receipt) {
			return { error: { code: "not_found", message: "Unknown operationId" }, http: 404 };
		}
		return receipt;
	}

	isTerminal(operationId: string): boolean {
		const receipt = this.get(operationId);
		return receipt ? isTerminalReceipt(receipt.status) : false;
	}

	private idemKey(req: OperationRequest): string {
		return `${req.projectId}:${req.idempotencyKey}`;
	}

	/**
	 * Draft and publish compare both revision and expectedRevision to the target locale head.
	 * Approval already has to match request.revision, so it binds that same head.
	 * The target-locale head is not the source article head. Identical idempotency replays and
	 * same-key payload conflicts skip this check so the receipt rules stay ahead of CAS.
	 * Get stays a read: missing locale is not_found; expectedRevision uses the generic CAS below.
	 */
	private translationLocaleRevision(
		req: OperationRequest,
		decision: IdempotencyDecision | undefined,
	): { error: ProjectError; http: number } | "missing" | null {
		if (!this.revisionLookup) return null;
		const current = this.revisionLookup(req.resource);
		if (
			(req.operation === "articles.translations.get" || req.operation === "articles.translations.publish") &&
			current === undefined
		) {
			return "missing";
		}
		if (req.operation !== "articles.translations.draft" && req.operation !== "articles.translations.publish") {
			return null;
		}
		if (decision?.kind === "replay" || decision?.kind === "conflict") return null;
		if (current !== undefined) {
			if (req.expectedRevision !== current || req.revision !== current) {
				return {
					error: { code: "conflict_revision", message: "Resource revision changed; re-read" },
					http: 409,
				};
			}
			return null;
		}
		if (req.expectedRevision !== undefined) {
			return {
				error: { code: "conflict_revision", message: "Resource revision changed; re-read" },
				http: 409,
			};
		}
		return null;
	}

	/**
	 * When the adapter's revision lookup knows `{ type: "article", id }`, draft and publish
	 * must name that source head. Undefined means this package cannot see the row; the site
	 * adapter must still refuse a stale sourceArticleRevision. See SOURCE_ARTICLE_REVISION_CAS.
	 * Get does not CAS the live source head: readback confirms the revision stored on the translation.
	 */
	private sourceArticleHead(
		req: OperationRequest,
		sourceArticleRevision: string,
		articleId: string,
		decision: IdempotencyDecision | undefined,
	): { error: ProjectError; http: number } | null {
		if (req.operation === "articles.translations.get") return null;
		if (decision?.kind === "replay" || decision?.kind === "conflict") return null;
		if (!this.revisionLookup) return null;
		const head = this.revisionLookup({ type: "article", id: articleId });
		if (head === undefined) return null;
		if (head !== sourceArticleRevision) {
			return {
				error: {
					code: "conflict_revision",
					message: "sourceArticleRevision does not match the source article head",
				},
				http: 409,
			};
		}
		return null;
	}

	private precheck(
		req: OperationRequest,
		subjectId?: string,
	): { error: ProjectError; http: number } | null {
		if (rejectNumericRevision(req.revision) || !isOpaqueRevision(req.revision)) {
			return { error: { code: "invalid_input", message: "revision must be an opaque string" }, http: 400 };
		}
		if (req.expectedRevision !== undefined && !isOpaqueRevision(req.expectedRevision)) {
			return {
				error: { code: "invalid_input", message: "expectedRevision must be an opaque string" },
				http: 400,
			};
		}
		if (req.projectId !== this.capabilities.projectId) {
			return { error: { code: "forbidden", message: "Request projectId does not match this project" }, http: 403 };
		}
		if (req.environment !== this.capabilities.environment) {
			return { error: { code: "forbidden", message: "Request environment does not match this project" }, http: 403 };
		}
		if (this.capabilities.availability === "down") {
			return { error: { code: "unavailable", message: "Project API is down" }, http: 503 };
		}
		const op = this.capabilities.operations.find((row) => row.id === req.operation);
		if (!op || !op.implemented) {
			return {
				error: { code: "unsupported", message: `Operation ${req.operation} is not implemented` },
				http: 422,
			};
		}
		if (this.grantedScopes) {
			const needed = requiredScopeForOperation(req.operation);
			if (needed && !this.grantedScopes.includes(needed)) {
				return { error: { code: "forbidden", message: "M2M scope does not allow this operation" }, http: 403 };
			}
		}
		if (subjectId && this.deniedSubjects.has(subjectId)) {
			return { error: { code: "forbidden", message: "Subject is not allowed" }, http: 403 };
		}
		let translationMissing = false;
		const translationDecision = isArticleTranslationOperation(req.operation) ? this.decide(req) : undefined;
		if (isArticleTranslationOperation(req.operation)) {
			const locale = validateArticleTranslationRequest(this.capabilities, req);
			if (!locale.ok) {
				return {
					error: { code: locale.code, message: locale.message },
					http: locale.code === "unsupported" ? 422 : 400,
				};
			}
			const sourceHead = this.sourceArticleHead(
				req,
				locale.sourceArticleRevision,
				locale.articleId,
				translationDecision,
			);
			if (sourceHead) return sourceHead;
			const localeRevision = this.translationLocaleRevision(req, translationDecision);
			if (localeRevision === "missing") translationMissing = true;
			else if (localeRevision) return localeRevision;
		}
		const translationReceiptOwnsKey =
			translationDecision?.kind === "replay" || translationDecision?.kind === "conflict";
		if (req.expectedRevision !== undefined && this.revisionLookup && !translationReceiptOwnsKey) {
			const current = this.revisionLookup(req.resource);
			if (current !== undefined && current !== req.expectedRevision) {
				return {
					error: { code: "conflict_revision", message: "Resource revision changed; re-read" },
					http: 409,
				};
			}
		}
		if (op.requiresApproval || articleTranslationRequiresApproval(req.operation)) {
			if (!req.approval) {
				return { error: { code: "approval_required", message: "ApprovalBinding required" }, http: 403 };
			}
			if (!approvalMatchesRequest(req)) {
				return {
					error: { code: "approval_stale", message: "ApprovalBinding does not match request" },
					http: 409,
				};
			}
			const bind = req.approval;
			if (!bind || !isAuthenticApproval(bind, this.proofSecrets)) {
				return {
					error: { code: "forbidden", message: "ApprovalBinding is not an authentic human decision" },
					http: 403,
				};
			}
			const fresh = approvalFreshness(bind, { now: this.now(), maxAgeMs: this.approvalMaxAgeMs });
			if (!fresh.ok) {
				if (fresh.reason === "approval_expired") {
					return { error: { code: "approval_stale", message: "ApprovalBinding has expired" }, http: 409 };
				}
				return {
					error: { code: "invalid_input", message: "ApprovalBinding decidedAt is invalid" },
					http: 400,
				};
			}
		}
		if (translationMissing) {
			return { error: { code: "not_found", message: "Article translation does not exist" }, http: 404 };
		}
		return null;
	}
}
