import { describe, expect, test } from "bun:test";
import fixtures from "../fixtures/contract.fixtures.json";
import { InMemoryOperationStore } from "./store";
import {
	APPROVAL_TRUST_MODE_ENV,
	DEFAULT_APPROVAL_MAX_AGE_MS,
	FIXTURE_APPROVAL_PROOF_SECRET,
	approvalFreshness,
	approvalTrustMode,
	fixtureApproval,
	isAuthenticApproval,
	isRejected,
	signApprovalBinding,
	type OperationRequest,
	type ProjectCapabilities,
} from "./index";

process.env[APPROVAL_TRUST_MODE_ENV] = "fixture";

const websCaps = fixtures.cases.find((c) => c.id === "discover.webs.editorial-example")
	?.projectCapabilities as ProjectCapabilities;

function signReq(req: OperationRequest): OperationRequest {
	if (!req.approval) return req;
	if (req.approval.proof) return req;
	return { ...req, approval: signApprovalBinding(req.approval, FIXTURE_APPROVAL_PROOF_SECRET) };
}

function updateArticle(overrides: Partial<OperationRequest> = {}): OperationRequest {
	const first = fixtures.cases.find((c) => c.id === "idempotency.replay")?.first as OperationRequest;
	return signReq({ ...first, ...overrides });
}

const FROZEN_NOW = Date.parse("2026-09-13T12:00:00.000Z");

describe("approval binding and replay trust boundary", () => {
	test("changing request action without re-binding is approval_stale", () => {
		const store = new InMemoryOperationStore(websCaps);
		store.setClock(() => FROZEN_NOW);
		const signed = fixtureApproval({
			action: "articles.update",
			resourceId: "note-demo",
			revision: "rev-1",
			decidedAt: "2026-09-13T11:00:00.000Z",
		});
		const result = store.accept(
			updateArticle({
				operation: "articles.publish",
				action: "articles.publish",
				idempotencyKey: "rebind-action-1",
				approval: signed,
			}),
		);
		expect(isRejected(result)).toBe(true);
		if (isRejected(result)) {
			expect(result.http).toBe(409);
			expect(result.error.code).toBe("approval_stale");
		}
	});

	test("changing request resource without re-binding is approval_stale", () => {
		const store = new InMemoryOperationStore(websCaps);
		store.setClock(() => FROZEN_NOW);
		const signed = fixtureApproval({
			action: "articles.update",
			resourceId: "note-demo",
			revision: "rev-1",
			decidedAt: "2026-09-13T11:00:00.000Z",
		});
		const result = store.accept(
			updateArticle({
				resource: { type: "article", id: "other-note" },
				idempotencyKey: "rebind-resource-1",
				approval: signed,
			}),
		);
		expect(isRejected(result)).toBe(true);
		if (isRejected(result)) expect(result.error.code).toBe("approval_stale");
	});

	test("changing request revision without re-binding is approval_stale", () => {
		const store = new InMemoryOperationStore(websCaps);
		store.setClock(() => FROZEN_NOW);
		const signed = fixtureApproval({
			action: "articles.update",
			resourceId: "note-demo",
			revision: "rev-1",
			decidedAt: "2026-09-13T11:00:00.000Z",
		});
		const result = store.accept(
			updateArticle({
				revision: "rev-2",
				idempotencyKey: "rebind-revision-1",
				approval: signed,
			}),
		);
		expect(isRejected(result)).toBe(true);
		if (isRejected(result)) expect(result.error.code).toBe("approval_stale");
	});

	test("rewriting bind fields without re-signing fails closed (HMAC)", () => {
		const store = new InMemoryOperationStore(websCaps);
		store.setClock(() => FROZEN_NOW);
		const signed = fixtureApproval({
			action: "articles.update",
			resourceId: "note-demo",
			revision: "rev-1",
			decidedAt: "2026-09-13T11:00:00.000Z",
		});
		for (const tamper of [
			{ action: "articles.publish" },
			{ resourceId: "other-note" },
			{ revision: "rev-99" },
		] as const) {
			const approval = { ...signed, ...tamper };
			expect(isAuthenticApproval(approval)).toBe(false);
			const result = store.accept(
				updateArticle({
					action: tamper.action ?? "articles.update",
					operation: tamper.action === "articles.publish" ? "articles.publish" : "articles.update",
					resource: tamper.resourceId
						? { type: "article", id: tamper.resourceId }
						: { type: "article", id: "note-demo" },
					revision: tamper.revision ?? "rev-1",
					idempotencyKey: `tamper-${Object.keys(tamper)[0]}`,
					approval,
				}),
			);
			expect(isRejected(result)).toBe(true);
			if (isRejected(result)) expect(["forbidden", "approval_stale"]).toContain(result.error.code);
		}
	});

	test("missing proof fails closed", () => {
		const store = new InMemoryOperationStore(websCaps);
		store.setClock(() => FROZEN_NOW);
		const signedReq = updateArticle({
			idempotencyKey: "missing-proof-1",
			approval: fixtureApproval({
				action: "articles.update",
				resourceId: "note-demo",
				revision: "rev-1",
				decidedAt: "2026-09-13T11:00:00.000Z",
			}),
		});
		const { proof: _drop, ...fields } = signedReq.approval!;
		const result = store.accept({ ...signedReq, approval: fields });
		expect(isRejected(result)).toBe(true);
		if (isRejected(result)) {
			expect(result.http).toBe(403);
			expect(result.error.code).toBe("forbidden");
		}
		expect(isAuthenticApproval(fields as never)).toBe(false);
	});

	test("expired decidedAt fails closed as approval_stale", () => {
		const decidedAt = "2026-09-11T12:00:00.000Z";
		const bind = signApprovalBinding(
			{
				approvalId: "appr-expired",
				authority: "hiai-kit",
				projectId: "webs",
				environment: "dev",
				action: "articles.update",
				resourceId: "note-demo",
				revision: "rev-1",
				decidedAt,
			},
			FIXTURE_APPROVAL_PROOF_SECRET,
		);
		const freshness = approvalFreshness(bind, { now: FROZEN_NOW, maxAgeMs: DEFAULT_APPROVAL_MAX_AGE_MS });
		expect(freshness.ok).toBe(false);
		if (!freshness.ok) expect(freshness.reason).toBe("approval_expired");

		const store = new InMemoryOperationStore(websCaps);
		store.setClock(() => FROZEN_NOW);
		store.setApprovalMaxAgeMs(DEFAULT_APPROVAL_MAX_AGE_MS);
		const result = store.accept(updateArticle({ idempotencyKey: "expired-proof-1", approval: bind }));
		expect(isRejected(result)).toBe(true);
		if (isRejected(result)) {
			expect(result.http).toBe(409);
			expect(result.error.code).toBe("approval_stale");
		}
	});

	test("unparseable decidedAt fails closed", () => {
		const bind = signApprovalBinding(
			{
				approvalId: "appr-bad-date",
				authority: "hiai-kit",
				projectId: "webs",
				environment: "dev",
				action: "articles.update",
				resourceId: "note-demo",
				revision: "rev-1",
				decidedAt: "not-a-timestamp",
			},
			FIXTURE_APPROVAL_PROOF_SECRET,
		);
		expect(approvalFreshness(bind, { now: FROZEN_NOW }).ok).toBe(false);

		const store = new InMemoryOperationStore(websCaps);
		store.setClock(() => FROZEN_NOW);
		const result = store.accept(updateArticle({ idempotencyKey: "bad-decided-1", approval: bind }));
		expect(isRejected(result)).toBe(true);
		if (isRejected(result)) expect(["invalid_input", "approval_stale"]).toContain(result.error.code);
	});

	test("replayed proof on a new idempotency key fails closed; same key still replays", () => {
		const store = new InMemoryOperationStore(websCaps);
		store.setClock(() => FROZEN_NOW);
		const req = updateArticle({
			idempotencyKey: "consumed-proof-a",
			approval: fixtureApproval({
				approvalId: "appr-once",
				action: "articles.update",
				resourceId: "note-demo",
				revision: "rev-1",
				decidedAt: "2026-09-13T11:00:00.000Z",
			}),
		});
		const first = store.accept(req);
		if (isRejected(first)) throw new Error(first.error.message);
		expect(first.status).toBe("accepted");

		const reused = store.accept({ ...req, idempotencyKey: "consumed-proof-b" });
		expect(isRejected(reused)).toBe(true);
		if (isRejected(reused)) {
			expect(reused.http).toBe(403);
			expect(reused.error.code).toBe("forbidden");
		}

		const replay = store.accept(req);
		if (isRejected(replay)) throw new Error(replay.error.message);
		expect(replay.operationId).toBe(first.operationId);
	});

	test("fixture trust mode cannot become production trust", () => {
		expect(approvalTrustMode({ NODE_ENV: "production", [APPROVAL_TRUST_MODE_ENV]: "fixture" })).toBe(
			"service",
		);
		expect(approvalTrustMode({ NODE_ENV: "production" })).toBe("service");
		expect(approvalTrustMode({})).toBe("service");
	});
});
