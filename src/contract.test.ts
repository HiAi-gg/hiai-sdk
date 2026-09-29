import { describe, expect, test } from "bun:test";
import fixtures from "../fixtures/contract.fixtures.json";
import { InMemoryOperationStore } from "./store";
import {
	APPROVAL_TRUST_MODE_ENV,
	ADMIN_BFF_CAPABILITIES_PATH_TEMPLATE,
	approvalProofSecretsFromEnv,
	approvalTrustMode,
	isRejected,
	CLIENT_POLL_TIMEOUT_MESSAGE,
	FORBIDDEN_SHARED_DISCOVER_PATH,
	M1_OPERATION_IDS,
	NEXT_MILESTONE_OPERATION_IDS,
	OPERATION_STATUSES,
	PACKAGE_NAME,
	PROJECT_CAPABILITIES_PATH,
	PROJECT_MACHINE_CONTRACT_VERSION,
	TERMINAL_OPERATION_STATUSES,
	DRAFT_CONTRACT_VERSION,
	UNRATIFIED_RELEASE_VERSION,
	adminBffCapabilitiesPath,
	assessPublicArticleTranslation,
	canonicalPayload,
	classifyDiscoveryState,
	classifyOperationError,
	createMockProjectMachine,
	errorCodeFor,
	expectedPublicTranslationCanonical,
	FIXTURE_APPROVAL_PROOF_SECRET,
	fixtureApproval,
	isAllowedPublicVerifyUrl,
	isAuthenticApproval,
	isDraftContractVersion,
	isForbiddenApprovalBoolean,
	isM1Operation,
	normalizeArticleHtmlPath,
	isOpaqueRevision,
	isOperationStatus,
	isTerminalReceipt,
	operationFingerprint,
	resolvePublicTranslationVerifyUrl,
	resolvePublicVerifyUrl,
	parsePublicVerifySitePolicy,
	parseServiceCredentialAuthorization,
	pollUntilTerminal,
	publicArticleTranslationPath,
	rejectNumericRevision,
	requiredScopeForOperation,
	runEditorialWriteSequence,
	schemaVersion,
	signApprovalBinding,
	validateApprovalBinding,
	verifyPublicArticleTranslation,
	websWriteCapabilities,
	type OperationRequest,
	type ProjectCapabilities,
	type OperationStatus,
} from "./index";

// Explicit test opt-in. Stores built below trust the public fixture secret only because of this line.
process.env[APPROVAL_TRUST_MODE_ENV] = "fixture";

const crocoCaps = fixtures.cases.find((c) => c.id === "discover.croco.read-only")
	?.projectCapabilities as ProjectCapabilities;

const websCaps = fixtures.cases.find((c) => c.id === "discover.webs.editorial-example")
	?.projectCapabilities as ProjectCapabilities;

const websDown = fixtures.cases.find((c) => c.id === "discover.webs.unavailable")
	?.projectCapabilities as ProjectCapabilities;

function signReq(req: OperationRequest): OperationRequest {
	if (!req.approval || isForbiddenApprovalBoolean(req.approval)) return req;
	if (req.approval.proof) return req;
	const approval = { ...req.approval, decidedAt: new Date().toISOString() };
	return { ...req, approval: signApprovalBinding(approval, FIXTURE_APPROVAL_PROOF_SECRET) };
}

function updateArticle(overrides: Partial<OperationRequest> = {}): OperationRequest {
	const first = fixtures.cases.find((c) => c.id === "idempotency.replay")?.first as OperationRequest;
	return signReq({ ...first, ...overrides });
}

describe("project machine contract 0.1.0", () => {
	test("schemaVersion is ratified 0.1.0", () => {
		expect(schemaVersion).toBe("0.1.0");
		expect(PROJECT_MACHINE_CONTRACT_VERSION).toBe("0.1.0");
		expect(PACKAGE_NAME).toBe("@hiai-gg/project-machine-contract");
		expect(fixtures.contractVersion).toBe(schemaVersion);
		expect(isDraftContractVersion(schemaVersion)).toBe(false);
		expect(isDraftContractVersion(DRAFT_CONTRACT_VERSION)).toBe(true);
		expect(isDraftContractVersion(UNRATIFIED_RELEASE_VERSION)).toBe(true);
		expect(crocoCaps.contractVersion).toBe("0.1.0");
		expect(websCaps.contractVersion).toBe("0.1.0");
	});

	test("InMemoryOperationStore.latest is additive and does not change the wire version", () => {
		const store = new InMemoryOperationStore(websCaps);
		expect(store.latest()).toBeUndefined();
		expect(PROJECT_MACHINE_CONTRACT_VERSION).toBe("0.1.0");
	});

	test("A3 canonical discover URL is GET /api/v1/project-capabilities", () => {
		expect(PROJECT_CAPABILITIES_PATH).toBe("/api/v1/project-capabilities");
		expect(FORBIDDEN_SHARED_DISCOVER_PATH).toBe("/api/capabilities");
		expect(fixtures.paths.discover).toBe(PROJECT_CAPABILITIES_PATH);
		expect(ADMIN_BFF_CAPABILITIES_PATH_TEMPLATE).toBe("/api/platform/projects/:projectId/capabilities");
		expect(adminBffCapabilitiesPath("croco")).toBe("/api/platform/projects/croco/capabilities");
	});

	test("A2 revision is opaque string, never number on the wire", () => {
		expect(isOpaqueRevision("rev-1")).toBe(true);
		expect(isOpaqueRevision("")).toBe(false);
		expect(rejectNumericRevision(12)).toBe(true);
		expect(isOpaqueRevision(12 as unknown)).toBe(false);
		const req = updateArticle();
		expect(typeof req.revision).toBe("string");
		expect(typeof req.expectedRevision).toBe("string");
	});

	test("A1 ApprovalBinding is required; boolean approved is forbidden", () => {
		expect(isForbiddenApprovalBoolean({ approved: true })).toBe(true);
		expect(isForbiddenApprovalBoolean({ approved: false })).toBe(true);
		expect(isForbiddenApprovalBoolean(fixtureApproval())).toBe(false);

		const forbidden = validateApprovalBinding({ approved: true } as never);
		expect(forbidden.ok).toBe(false);
		if (!forbidden.ok) expect(forbidden.reason).toBe("boolean_approved_forbidden");

		const adminAuthority = validateApprovalBinding(fixtureApproval({ authority: "hiai-admin" }));
		expect(adminAuthority.ok).toBe(false);

		const complete = validateApprovalBinding(fixtureApproval());
		expect(complete.ok).toBe(true);
	});

	test("A4 M2M is opaque Bearer; contract does not know JWT vs API key", () => {
		expect(parseServiceCredentialAuthorization("Bearer svc_abc").ok).toBe(true);
		expect(parseServiceCredentialAuthorization("Basic abc").ok).toBe(false);
		expect(parseServiceCredentialAuthorization(null).ok).toBe(false);
		expect(requiredScopeForOperation("articles.update")).toBe("draft:write");
		expect(requiredScopeForOperation("articles.publish")).toBe("publish");
		expect(requiredScopeForOperation("articles.update")).not.toBe(
			requiredScopeForOperation("articles.publish"),
		);
	});

	test("A6 forms.submit is next-milestone, not M1", () => {
		expect(isM1Operation("forms.submit")).toBe(false);
		expect(NEXT_MILESTONE_OPERATION_IDS).toContain("forms.submit");
		expect(M1_OPERATION_IDS).not.toContain("forms.submit");
		expect(crocoCaps.operations.some((op) => op.id === "forms.submit")).toBe(false);
		expect(websCaps.operations.some((op) => op.id === "forms.submit")).toBe(false);
	});

	test("1. accepted receipt can be looked up by operationId", () => {
		const store = new InMemoryOperationStore(websCaps);
		const accepted = store.accept(updateArticle());
		if (isRejected(accepted)) throw new Error(`unexpected gate: ${accepted.error.code}`);
		expect(accepted.status).toBe("accepted");
		expect(store.get(accepted.operationId)).toEqual(accepted);
		const polled = store.poll(accepted.operationId);
		if (isRejected(polled)) throw new Error(`missing receipt ${accepted.operationId}`);
		expect(polled.operationId).toBe(accepted.operationId);
		expect(polled.status).toBe("accepted");
	});

	test("2. terminal states are succeeded | failed | conflict; no completed; processing is non-terminal", () => {
		expect([...TERMINAL_OPERATION_STATUSES]).toEqual(["succeeded", "failed", "conflict"]);
		expect([...OPERATION_STATUSES]).toEqual(["accepted", "processing", "succeeded", "failed", "conflict"]);
		expect(isOperationStatus("completed")).toBe(false);
		expect(isOperationStatus("running")).toBe(false);
		expect(isOperationStatus("cancelled")).toBe(false);
		expect(isTerminalReceipt("accepted")).toBe(false);
		expect(isTerminalReceipt("processing")).toBe(false);
		for (const status of TERMINAL_OPERATION_STATUSES) {
			expect(isTerminalReceipt(status)).toBe(true);
		}
		const closed = new Set<OperationStatus>(TERMINAL_OPERATION_STATUSES);
		expect(closed.size).toBe(3);
	});

	test("3. same idempotency key + different payload → conflict", () => {
		const store = new InMemoryOperationStore(websCaps);
		const first = signReq(fixtures.cases.find((c) => c.id === "idempotency.conflict")?.first as OperationRequest);
		const accepted = store.accept(first);
		if (isRejected(accepted)) throw new Error(`unexpected gate: ${accepted.error.code}`);
		const second = store.accept({
			...first,
			payload: { title: "B" },
		});
		expect(isRejected(second)).toBe(true);
		if (!(isRejected(second))) return;
		expect(second.http).toBe(409);
		expect(second.error.code).toBe("conflict");
		const decision = store.decide({
			...first,
			payload: { title: "B" },
		});
		expect(decision.kind).toBe("conflict");
		if (decision.kind !== "conflict") return;
		expect(decision.receipt.status).toBe("conflict");
		expect(decision.receipt.error?.code).toBe("conflict");
	});

	test("4. same key + same payload → replay", () => {
		const store = new InMemoryOperationStore(websCaps);
		const req = updateArticle();
		const first = store.accept(req);
		if (isRejected(first)) throw new Error(`unexpected gate: ${first.error.code}`);
		const second = store.accept(req);
		if (isRejected(second)) throw new Error(`unexpected gate: ${second.error.code}`);
		expect(second.operationId).toBe(first.operationId);
		expect(store.decide(req).kind).toBe("replay");
	});

	test("5. capability vs policy vs availability errors are different codes", () => {
		expect(errorCodeFor("capability")).toBe("unsupported");
		expect(errorCodeFor("policy")).toBe("forbidden");
		expect(errorCodeFor("availability")).toBe("unavailable");

		const down = new InMemoryOperationStore(websDown);
		const unavailable = down.accept({
			operation: "articles.publish",
			projectId: "webs",
			environment: "dev",
			resource: { type: "article", id: "note-demo" },
			revision: "rev-fixture-2",
			action: "articles.publish",
			payload: { status: "published" },
			idempotencyKey: "fix-unavailable-1",
		});
		expect(isRejected(unavailable)).toBe(true);
		if (isRejected(unavailable)) expect(unavailable.error.code).toBe("unavailable");

		const croco = new InMemoryOperationStore(crocoCaps);
		const unsupported = croco.accept({
			operation: "comments.create",
			projectId: "croco",
			environment: "dev",
			resource: { type: "article", id: "hiai-observe" },
			revision: "rev-fixture-1",
			action: "comments.create",
			payload: { body: "fixture" },
			idempotencyKey: "fix-unsupported-1",
		});
		expect(isRejected(unsupported)).toBe(true);
		if (isRejected(unsupported)) expect(unsupported.error.code).toBe("unsupported");

		const policyStore = new InMemoryOperationStore(websCaps);
		policyStore.denySubject("kit-caller");
		const forbidden = policyStore.accept(updateArticle({ idempotencyKey: "fix-forbidden-1" }), {
			subjectId: "kit-caller",
		});
		expect(isRejected(forbidden)).toBe(true);
		if (isRejected(forbidden)) expect(forbidden.error.code).toBe("forbidden");
	});

	test("6. approval bind rejects missing revision or admin authority", () => {
		const missingRevision = validateApprovalBinding({
			approvalId: "a1",
			authority: "hiai-kit",
			projectId: "webs",
			environment: "dev",
			action: "articles.publish",
			resourceId: "note-demo",
			decidedAt: "2026-09-06T00:00:00.000Z",
		});
		expect(missingRevision.ok).toBe(false);
		if (!missingRevision.ok) expect(missingRevision.missing).toContain("revision");

		const complete = validateApprovalBinding(fixtureApproval());
		expect(complete.ok).toBe(true);
	});

	test("7. unsupported ≠ unavailable; MOCK ≠ LIVE; OFFLINE ≠ unsupported", () => {
		expect(errorCodeFor("capability")).not.toBe(errorCodeFor("availability"));
		expect(classifyOperationError({ implemented: false, availability: "up" })).toBe("unsupported");
		expect(classifyOperationError({ implemented: true, availability: "down" })).toBe("unavailable");
		expect(classifyDiscoveryState({ configured: false, fetchFailed: false })).toBe("UNDISCOVERED");
		expect(classifyDiscoveryState({ configured: true, fetchFailed: true })).toBe("OFFLINE");
		expect(classifyDiscoveryState({ configured: true, fetchFailed: false, capabilities: { mock: true } })).toBe(
			"MOCK",
		);
		expect(classifyDiscoveryState({ configured: true, fetchFailed: false, capabilities: { mock: false } })).toBe(
			"LIVE",
		);
	});

	test("8. stale approval on publish is approval_stale", () => {
		const store = new InMemoryOperationStore(websCaps);
		const req = fixtures.cases.find((c) => c.id === "approval.stale-revision")?.request as OperationRequest;
		const result = store.accept(req);
		expect(isRejected(result)).toBe(true);
		if (isRejected(result)) {
			expect(result.http).toBe(409);
			expect(result.error.code).toBe("approval_stale");
		}
	});

	test("9. client poll timeout is unknown, not failed", async () => {
		const store = new InMemoryOperationStore(websCaps);
		const accepted = store.accept(updateArticle({ idempotencyKey: "poll-timeout" }));
		if (isRejected(accepted)) throw new Error(accepted.error.message);
		const outcome = await pollUntilTerminal(
			{ poll: async (id) => store.poll(id) },
			accepted.operationId,
			{ timeoutMs: 20, intervalMs: 5, now: (() => {
				let t = 0;
				return () => (t += 10);
			})() },
		);
		expect(outcome.kind).toBe("unknown");
		if (outcome.kind === "unknown") {
			expect(outcome.message).toBe(CLIENT_POLL_TIMEOUT_MESSAGE);
			expect(outcome.operationId).toBe(accepted.operationId);
		}
		const still = store.poll(accepted.operationId);
		if (isRejected(still)) throw new Error("operationId must remain queryable");
		expect(still.status).toBe("accepted");
		expect(still.status).not.toBe("failed");
	});

	test("10. T4-2 discovery states and webs write sequence reach succeeded + public URL", async () => {
		const machine = createMockProjectMachine(websWriteCapabilities());
		const { article, receipts } = await runEditorialWriteSequence(machine);
		expect(receipts.every((r) => r.status === "succeeded")).toBe(true);
		expect(article.status).toBe("published");
		expect(article.publicUrl).toBeTruthy();
		expect(typeof article.revision).toBe("string");
		expect(classifyDiscoveryState({ configured: true, fetchFailed: false, capabilities: machine.capabilities })).toBe(
			"LIVE",
		);
	});

	test("12. wrong projectId is forbidden, not a second error taxonomy", () => {
		const store = new InMemoryOperationStore(websCaps);
		const result = store.accept(updateArticle({ projectId: "croco", idempotencyKey: "wrong-project-1" }));
		expect(isRejected(result)).toBe(true);
		if (isRejected(result)) {
			expect(result.http).toBe(403);
			expect(result.error.code).toBe("forbidden");
		}
	});

	test("13. expectedRevision mismatch is conflict_revision", () => {
		const machine = createMockProjectMachine();
		machine.seedArticle({ id: "note-demo", title: "Demo", body: "Hi", status: "draft", revision: "rev-2" });
		const result = machine.store.accept(
			updateArticle({
				expectedRevision: "rev-1",
				revision: "rev-1",
				approval: fixtureApproval({ action: "articles.update", revision: "rev-1" }),
			}),
		);
		expect(isRejected(result)).toBe(true);
		if (isRejected(result)) expect(result.error.code).toBe("conflict_revision");
	});

	test("forged ApprovalBinding with valid fields is not an authentic human decision", () => {
		const store = new InMemoryOperationStore(websCaps);
		store.grantScopes(["project:read", "draft:write", "publish"]);
		const forged: OperationRequest = {
			operation: "articles.publish",
			projectId: "webs",
			environment: "dev",
			resource: { type: "article", id: "note-demo" },
			revision: "rev-1",
			action: "articles.publish",
			payload: { status: "published" },
			idempotencyKey: "forged-approval-1",
			approval: {
				approvalId: "appr-forged",
				authority: "hiai-post",
				projectId: "webs",
				environment: "dev",
				action: "articles.publish",
				resourceId: "note-demo",
				revision: "rev-1",
				decidedAt: "2026-09-06T00:00:00.000Z",
				actorRef: "human-editor",
			},
		};
		const result = store.accept(forged);
		expect(isRejected(result)).toBe(true);
		if (isRejected(result)) {
			expect(result.http).toBe(403);
			expect(result.error.code).toBe("forbidden");
		}
		expect(isAuthenticApproval(forged.approval as never)).toBe(false);
	});

	test("equivalent JSON key order is not a false idempotency conflict; trace metadata is ignored", () => {
		const store = new InMemoryOperationStore(websCaps);
		const req = updateArticle({
			idempotencyKey: "key-order-1",
			payload: { title: "Demo", body: "Hi", taskId: "t-1" },
		});
		const first = store.accept(req);
		if (isRejected(first)) throw new Error(first.error.message);
		const replay = store.accept({
			...req,
			payload: { body: "Hi", title: "Demo", correlationId: "c-2" },
		});
		if (isRejected(replay)) throw new Error(replay.error.message);
		expect(replay.operationId).toBe(first.operationId);
		expect(canonicalPayload({ b: 1, a: 2 })).toBe(canonicalPayload({ a: 2, b: 1 }));
	});

	test("same key with a different operation or resource conflicts", () => {
		const store = new InMemoryOperationStore(websCaps);
		const first = store.accept(updateArticle({ idempotencyKey: "op-fp-1" }));
		if (isRejected(first)) throw new Error(first.error.message);
		const otherOp = store.accept(
			updateArticle({
				idempotencyKey: "op-fp-1",
				operation: "articles.publish",
				action: "articles.publish",
				approval: fixtureApproval({ action: "articles.publish" }),
			}),
		);
		expect(isRejected(otherOp)).toBe(true);
		if (isRejected(otherOp)) expect(otherOp.error.code).toBe("conflict");
		const otherEnv = store.accept(
			updateArticle({
				idempotencyKey: "op-fp-1",
				environment: "preview",
				approval: fixtureApproval({ action: "articles.update", environment: "preview" }),
			}),
		);
		expect(isRejected(otherEnv)).toBe(true);
		if (isRejected(otherEnv)) expect(["conflict", "forbidden"]).toContain(otherEnv.error.code);
		expect(operationFingerprint(updateArticle({ payload: { z: 1, a: 1 } }))).toBe(
			operationFingerprint(updateArticle({ payload: { a: 1, z: 1 } })),
		);
	});

	test("HMAC proof authenticates a human decision; tampered proof is rejected", () => {
		const unsigned = fixtureApproval({ proof: undefined });
		expect(unsigned.proof).toBeTruthy();
		expect(isAuthenticApproval(unsigned)).toBe(true);
		const tampered = { ...unsigned, revision: "rev-forged" };
		expect(isAuthenticApproval(tampered)).toBe(false);
		const wrongMac = signApprovalBinding(unsigned, "wrong-secret");
		expect(isAuthenticApproval(wrongMac)).toBe(false);
		expect(isAuthenticApproval({ ...unsigned, proof: undefined })).toBe(false);
	});

	test("approval trust boundary: fixture secret needs explicit opt-in; production refuses it", () => {
		const fixtureSigned = fixtureApproval({ proof: undefined });
		const service = { APPROVAL_PROOF_SECRET: "svc-secret" };
		const serviceSigned = signApprovalBinding({ ...fixtureSigned, proof: undefined }, "svc-secret");

		// unset NODE_ENV, unset mode → service; fixture proof refused
		expect(approvalTrustMode({})).toBe("service");
		expect(approvalProofSecretsFromEnv({})).toEqual([]);
		expect(isAuthenticApproval(fixtureSigned, approvalProofSecretsFromEnv({}))).toBe(false);
		// development / test alone do not enable fixture trust
		for (const NODE_ENV of ["development", "test"]) {
			expect(approvalTrustMode({ NODE_ENV })).toBe("service");
			expect(approvalProofSecretsFromEnv({ NODE_ENV })).toEqual([]);
			expect(isAuthenticApproval(fixtureSigned, approvalProofSecretsFromEnv({ NODE_ENV }))).toBe(false);
		}
		// unknown mode value → service
		expect(approvalTrustMode({ [APPROVAL_TRUST_MODE_ENV]: "yes" })).toBe("service");
		expect(approvalProofSecretsFromEnv({ [APPROVAL_TRUST_MODE_ENV]: "yes" })).toEqual([]);
		// production never trusts fixture, even with the flag
		expect(approvalTrustMode({ NODE_ENV: "production", [APPROVAL_TRUST_MODE_ENV]: "fixture" })).toBe("service");
		expect(
			isAuthenticApproval(
				fixtureSigned,
				approvalProofSecretsFromEnv({ NODE_ENV: "production", [APPROVAL_TRUST_MODE_ENV]: "fixture", ...service }),
			),
		).toBe(false);
		// service mode: only APPROVAL_PROOF_SECRET; without it nothing is trusted (fail-closed)
		expect(approvalProofSecretsFromEnv({ [APPROVAL_TRUST_MODE_ENV]: "service" })).toEqual([]);
		expect(approvalProofSecretsFromEnv({ [APPROVAL_TRUST_MODE_ENV]: "service", ...service })).toEqual(["svc-secret"]);
		expect(isAuthenticApproval(serviceSigned, approvalProofSecretsFromEnv(service))).toBe(true);
		expect(isAuthenticApproval(fixtureSigned, approvalProofSecretsFromEnv(service))).toBe(false);
		// explicit fixture mode outside production trusts both
		const fixtureEnv = { [APPROVAL_TRUST_MODE_ENV]: "fixture", ...service };
		expect(approvalTrustMode(fixtureEnv)).toBe("fixture");
		expect(isAuthenticApproval(fixtureSigned, approvalProofSecretsFromEnv(fixtureEnv))).toBe(true);
		expect(isAuthenticApproval(serviceSigned, approvalProofSecretsFromEnv(fixtureEnv))).toBe(true);
		// substituted action / revision / project break the proof under the service secret
		const secrets = approvalProofSecretsFromEnv(service);
		expect(isAuthenticApproval({ ...serviceSigned, action: "articles.unpublish" }, secrets)).toBe(false);
		expect(isAuthenticApproval({ ...serviceSigned, revision: "rev-99" }, secrets)).toBe(false);
		expect(isAuthenticApproval({ ...serviceSigned, projectId: "croco" }, secrets)).toBe(false);
	});

	test("service-mode store refuses fixture proofs; accepts the configured service secret", () => {
		const store = new InMemoryOperationStore(websCaps);
		store.setApprovalProofSecrets(approvalProofSecretsFromEnv({ APPROVAL_PROOF_SECRET: "svc-secret" }));
		const fixtureReq = updateArticle({ idempotencyKey: "svc-mode-fixture" });
		const refused = store.accept(fixtureReq);
		expect(isRejected(refused)).toBe(true);
		if (isRejected(refused)) {
			expect(refused.http).toBe(403);
			expect(refused.error.code).toBe("forbidden");
		}
		const unsigned = { ...fixtureReq.approval!, proof: undefined };
		delete (unsigned as { proof?: string }).proof;
		const serviceReq = {
			...fixtureReq,
			idempotencyKey: "svc-mode-service",
			approval: signApprovalBinding(unsigned, "svc-secret"),
		};
		const accepted = store.accept(serviceReq);
		if (isRejected(accepted)) throw new Error(accepted.error.message);
		expect(accepted.status).toBe("accepted");
		const empty = new InMemoryOperationStore(websCaps);
		empty.setApprovalProofSecrets(approvalProofSecretsFromEnv({}));
		const nothingTrusted = empty.accept({ ...serviceReq, idempotencyKey: "svc-mode-empty" });
		expect(isRejected(nothingTrusted)).toBe(true);
	});

	test("public verify URL policy denies SSRF and non-JSON", () => {
		expect(isAllowedPublicVerifyUrl("https://evil.example/ssrf")).toBe(false);
		expect(isAllowedPublicVerifyUrl("file:///etc/passwd")).toBe(false);
		expect(isAllowedPublicVerifyUrl("http://127.0.0.1:3018/api/public/articles/x")).toBe(true);
		expect(resolvePublicVerifyUrl("/articles/x", "http://127.0.0.1:3018")).toBe(
			"http://127.0.0.1:3018/articles/x",
		);
	});

	test("scope is per request, not the union of all principals", () => {
		const store = new InMemoryOperationStore(websCaps);
		store.grantScopes(["project:read", "draft:write"]);
		const publish = store.accept(
			updateArticle({
				operation: "articles.publish",
				action: "articles.publish",
				idempotencyKey: "scope-union-1",
				approval: fixtureApproval({ action: "articles.publish" }),
			}),
		);
		expect(isRejected(publish)).toBe(true);
		if (isRejected(publish)) expect(publish.error.code).toBe("forbidden");
		const draft = store.accept(updateArticle({ idempotencyKey: "scope-union-draft" }));
		if (isRejected(draft)) throw new Error(draft.error.message);
		expect(draft.status).toBe("accepted");
	});
});

const HTML_ORIGIN = "https://thecupof.com";
const HTML_BASE = "http://192.168.1.111/tourlark";
const HTML_ID = "gyokuro";
const HTML_TARGET = "ru";
const HTML_SOURCE = "en";

function htmlProof(overrides: Record<string, unknown> = {}): Record<string, unknown> {
	return {
		id: HTML_ID,
		locale: HTML_TARGET,
		revision: "rev-2",
		status: "published",
		sourceArticleRevision: "rev-9",
		sourceRevision: "rev-9",
		title: "Gyokuro",
		content: "Public",
		canonical: `${HTML_ORIGIN}/articles/${HTML_ID}?lang=${HTML_TARGET}`,
		...overrides,
	};
}

function htmlFetch(body: unknown, status = 200, seen?: string[]): typeof fetch {
	return (async (input: RequestInfo | URL) => {
		const url = String(input);
		seen?.push(url);
		if (seen && seen.length > 1) throw new Error(`followed redirect to ${url}`);
		return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
	}) as unknown as typeof fetch;
}

describe("trusted article HTML canonical prefix", () => {
	test("omitted articleHtmlPath keeps the /articles canonical and the JSON proof URL", async () => {
		expect(normalizeArticleHtmlPath(undefined)).toBe("/articles");
		expect(parsePublicVerifySitePolicy({ canonicalOrigin: HTML_ORIGIN })?.articleHtmlPath).toBe("/articles");
		expect(publicArticleTranslationPath(HTML_ID, HTML_TARGET)).toBe(`/articles/${HTML_ID}?lang=${HTML_TARGET}`);
		const legacy = `${HTML_ORIGIN}/articles/${HTML_ID}?lang=${HTML_TARGET}`;
		expect(
			expectedPublicTranslationCanonical({
				canonicalOrigin: HTML_ORIGIN,
				articleId: HTML_ID,
				targetLocale: HTML_TARGET,
			}),
		).toBe(legacy);
		expect(
			expectedPublicTranslationCanonical({
				canonicalOrigin: HTML_ORIGIN,
				articleId: HTML_ID,
				targetLocale: HTML_TARGET,
				articleHtmlPath: "/articles",
			}),
		).toBe(legacy);
		expect(
			expectedPublicTranslationCanonical({
				canonicalOrigin: HTML_BASE,
				articleId: HTML_ID,
				targetLocale: HTML_TARGET,
			}),
		).toBe(`${HTML_BASE}/articles/${HTML_ID}?lang=${HTML_TARGET}`);

		const seen: string[] = [];
		const verified = await verifyPublicArticleTranslation({
			site: { canonicalOrigin: HTML_ORIGIN },
			articleId: HTML_ID,
			targetLocale: HTML_TARGET,
			sourceLocale: HTML_SOURCE,
			revision: "rev-2",
			sourceArticleRevision: "rev-9",
			fetch: htmlFetch(htmlProof(), 200, seen),
		});
		expect(verified.ok).toBe(true);
		if (verified.ok) expect(verified.url).toBe(legacy);
		expect(seen).toEqual([legacy]);
		expect(
			resolvePublicTranslationVerifyUrl({
				site: { canonicalOrigin: HTML_ORIGIN },
				articleId: HTML_ID,
				targetLocale: HTML_TARGET,
			}),
		).toEqual({ ok: true, url: legacy });
	});

	test("/news, /guide, and /article are final HTML canonicals while JSON stays /articles", async () => {
		for (const prefix of ["/news", "/guide", "/article"] as const) {
			const html = `${HTML_ORIGIN}${prefix}/${HTML_ID}?lang=${HTML_TARGET}`;
			const proof = `${HTML_ORIGIN}/articles/${HTML_ID}?lang=${HTML_TARGET}`;
			const site = { canonicalOrigin: HTML_ORIGIN, articleHtmlPath: prefix };
			expect(normalizeArticleHtmlPath(prefix)).toBe(prefix);
			expect(parsePublicVerifySitePolicy(site)?.articleHtmlPath).toBe(prefix);
			expect(
				expectedPublicTranslationCanonical({
					canonicalOrigin: HTML_ORIGIN,
					articleId: HTML_ID,
					targetLocale: HTML_TARGET,
					site,
				}),
			).toBe(html);
			expect(
				expectedPublicTranslationCanonical({
					canonicalOrigin: HTML_BASE,
					articleId: HTML_ID,
					targetLocale: HTML_TARGET,
					articleHtmlPath: prefix,
				}),
			).toBe(`${HTML_BASE}${prefix}/${HTML_ID}?lang=${HTML_TARGET}`);

			const assessed = assessPublicArticleTranslation({
				json: htmlProof({ canonical: html, articleHtmlPath: "/articles", path: "/articles", url: proof }),
				articleId: HTML_ID,
				targetLocale: HTML_TARGET,
				sourceLocale: HTML_SOURCE,
				revision: "rev-2",
				sourceArticleRevision: "rev-9",
				site,
			});
			expect(assessed.ok).toBe(true);

			const seen: string[] = [];
			const verified = await verifyPublicArticleTranslation({
				site,
				articleId: HTML_ID,
				targetLocale: HTML_TARGET,
				sourceLocale: HTML_SOURCE,
				revision: "rev-2",
				sourceArticleRevision: "rev-9",
				fetch: htmlFetch(htmlProof({ canonical: html }), 200, seen),
			});
			expect(verified.ok).toBe(true);
			if (verified.ok) expect(verified.url).toBe(proof);
			expect(seen).toEqual([proof]);
			expect(
				resolvePublicTranslationVerifyUrl({
					site,
					articleId: HTML_ID,
					targetLocale: HTML_TARGET,
				}),
			).toEqual({ ok: true, url: proof });
		}
	});

	test("scheme, host, query, hash, dot-segment, and encoded prefixes are rejected", async () => {
		const invalid = [
			"",
			"news",
			"/news/",
			"/news//city",
			"//evil.example/news",
			"https://evil.example/news",
			"http://evil.example/articles",
			"https://thecupof.com/news",
			"http://192.168.1.111/news",
			"/news?lang=ru",
			"/news#top",
			"/news/../guide",
			"/../news",
			"/./news",
			"/news/.",
			"/news/..",
			"/%2e%2e/news",
			"/news/%2e%2e",
			"/news%2fadmin",
			"/news%2Fadmin",
			"/%61rticles",
			"/articles/%2fsecret",
			"/articles/%5csecret",
			"/%2e%2e",
			"/foo/%2e/%2e/bar",
			"javascript:/news",
			"file:///etc/passwd",
			"/news extra",
			"/news\\admin",
			"\\\\evil\\news",
			"/articles/%2e%2e/%2e%2e/etc",
		];
		for (const articleHtmlPath of invalid) {
			expect(normalizeArticleHtmlPath(articleHtmlPath)).toBeNull();
			expect(parsePublicVerifySitePolicy({ canonicalOrigin: HTML_ORIGIN, articleHtmlPath })).toBeNull();
			expect(
				expectedPublicTranslationCanonical({
					canonicalOrigin: HTML_ORIGIN,
					articleId: HTML_ID,
					targetLocale: HTML_TARGET,
					articleHtmlPath,
				}),
			).toBeNull();
			const seen: string[] = [];
			const blocked = await verifyPublicArticleTranslation({
				site: { canonicalOrigin: HTML_ORIGIN, articleHtmlPath },
				articleId: HTML_ID,
				targetLocale: HTML_TARGET,
				sourceLocale: HTML_SOURCE,
				revision: "rev-2",
				sourceArticleRevision: "rev-9",
				fetch: htmlFetch(htmlProof(), 200, seen),
			});
			expect(blocked).toEqual({ ok: false, reason: "site_policy_invalid" });
			expect(seen).toHaveLength(0);
		}
		expect(parsePublicVerifySitePolicy({ canonicalOrigin: HTML_ORIGIN, articleHtmlPath: "/news", allowHosts: ["*"] })).toBeNull();
	});

	test("a payload path cannot replace the trusted prefix, and the wrong canonical is denied", () => {
		const guide = `${HTML_ORIGIN}/guide/${HTML_ID}?lang=${HTML_TARGET}`;
		const news = `${HTML_ORIGIN}/news/${HTML_ID}?lang=${HTML_TARGET}`;
		const articles = `${HTML_ORIGIN}/articles/${HTML_ID}?lang=${HTML_TARGET}`;
		const base = {
			articleId: HTML_ID,
			targetLocale: HTML_TARGET,
			sourceLocale: HTML_SOURCE,
			revision: "rev-2",
			sourceArticleRevision: "rev-9",
		};
		const payloadPaths = {
			articleHtmlPath: "/news",
			htmlPath: "/news",
			path: "/news",
			url: news,
			sourceCanonical: `${HTML_ORIGIN}/news/${HTML_ID}`,
			targetCanonical: news,
		};

		expect(
			assessPublicArticleTranslation({
				...base,
				canonicalOrigin: HTML_ORIGIN,
				json: htmlProof({ ...payloadPaths, canonical: news }),
			}),
		).toEqual({ ok: false, reason: "public_canonical_mismatch" });

		expect(
			assessPublicArticleTranslation({
				...base,
				site: { canonicalOrigin: HTML_ORIGIN, articleHtmlPath: "/guide" },
				json: htmlProof({ ...payloadPaths, canonical: news }),
			}),
		).toEqual({ ok: false, reason: "public_canonical_mismatch" });

		expect(
			assessPublicArticleTranslation({
				...base,
				site: { canonicalOrigin: HTML_ORIGIN, articleHtmlPath: "/guide" },
				json: htmlProof({ ...payloadPaths, canonical: articles }),
			}),
		).toEqual({ ok: false, reason: "public_canonical_mismatch" });

		expect(
			assessPublicArticleTranslation({
				...base,
				site: { canonicalOrigin: HTML_ORIGIN, articleHtmlPath: "/article" },
				json: htmlProof({ canonical: `${HTML_ORIGIN}/articles/${HTML_ID}?lang=${HTML_TARGET}` }),
			}),
		).toEqual({ ok: false, reason: "public_canonical_mismatch" });

		const encoded = assessPublicArticleTranslation({
			...base,
			site: { canonicalOrigin: HTML_ORIGIN, articleHtmlPath: "/news" },
			json: htmlProof({ canonical: `${HTML_ORIGIN}/%6eews/${HTML_ID}?lang=${HTML_TARGET}` }),
		});
		expect(encoded).toEqual({ ok: false, reason: "public_canonical_mismatch" });

		const dotted = assessPublicArticleTranslation({
			...base,
			site: { canonicalOrigin: HTML_ORIGIN, articleHtmlPath: "/news" },
			json: htmlProof({ canonical: `${HTML_ORIGIN}/news/./${HTML_ID}?lang=${HTML_TARGET}` }),
		});
		expect(dotted).toEqual({ ok: false, reason: "public_canonical_mismatch" });

		const hosted = assessPublicArticleTranslation({
			...base,
			site: { canonicalOrigin: HTML_ORIGIN, articleHtmlPath: "/news" },
			json: htmlProof({ canonical: `https://evil.example/news/${HTML_ID}?lang=${HTML_TARGET}` }),
		});
		expect(hosted).toEqual({ ok: false, reason: "public_canonical_mismatch" });

		const accepted = assessPublicArticleTranslation({
			...base,
			articleHtmlPath: "/evil",
			site: { canonicalOrigin: HTML_ORIGIN, articleHtmlPath: "/guide" },
			json: htmlProof({ ...payloadPaths, canonical: guide }),
		});
		expect(accepted).toEqual({ ok: false, reason: "public_canonical_mismatch" });

		expect(
			assessPublicArticleTranslation({
				...base,
				site: { canonicalOrigin: HTML_ORIGIN, articleHtmlPath: "/guide" },
				json: htmlProof({ ...payloadPaths, canonical: guide }),
			}).ok,
		).toBe(true);
	});

	test("status, revision, source revision, and redirect checks still fail under a custom prefix", async () => {
		const site = { canonicalOrigin: HTML_ORIGIN, articleHtmlPath: "/news" };
		const canonical = `${HTML_ORIGIN}/news/${HTML_ID}?lang=${HTML_TARGET}`;
		const proof = `${HTML_ORIGIN}/articles/${HTML_ID}?lang=${HTML_TARGET}`;
		const fields = {
			articleId: HTML_ID,
			targetLocale: HTML_TARGET,
			sourceLocale: HTML_SOURCE,
			revision: "rev-2",
			sourceArticleRevision: "rev-9",
			site,
		};
		expect(
			assessPublicArticleTranslation({
				...fields,
				json: htmlProof({ canonical, status: "draft" }),
			}),
		).toEqual({ ok: false, reason: "not_published" });
		expect(
			assessPublicArticleTranslation({
				...fields,
				json: htmlProof({ canonical, revision: "rev-1" }),
			}),
		).toEqual({ ok: false, reason: "public_revision_mismatch" });
		expect(
			assessPublicArticleTranslation({
				...fields,
				json: htmlProof({ canonical, sourceArticleRevision: undefined, sourceRevision: undefined }),
			}),
		).toEqual({ ok: false, reason: "public_source_revision_missing" });
		expect(
			assessPublicArticleTranslation({
				...fields,
				json: htmlProof({ canonical, sourceArticleRevision: "rev-8", sourceRevision: "rev-8" }),
			}),
		).toEqual({ ok: false, reason: "public_source_revision_mismatch" });

		const seen: string[] = [];
		const redirected = await verifyPublicArticleTranslation({
			site,
			articleId: HTML_ID,
			targetLocale: HTML_TARGET,
			sourceLocale: HTML_SOURCE,
			revision: "rev-2",
			sourceArticleRevision: "rev-9",
			fetch: (async (input: RequestInfo | URL) => {
				seen.push(String(input));
				return new Response(null, { status: 302, headers: { location: "https://evil.example/news" } });
			}) as unknown as typeof fetch,
		});
		expect(redirected).toEqual({ ok: false, url: proof, reason: "redirect_denied" });
		expect(seen).toEqual([proof]);

		const wrong = await verifyPublicArticleTranslation({
			site,
			articleId: HTML_ID,
			targetLocale: HTML_TARGET,
			sourceLocale: HTML_SOURCE,
			revision: "rev-2",
			sourceArticleRevision: "rev-9",
			fetch: htmlFetch(htmlProof({ canonical: `${HTML_ORIGIN}/articles/${HTML_ID}?lang=${HTML_TARGET}` })),
		});
		expect(wrong.ok).toBe(false);
		if (!wrong.ok) {
			expect(wrong.reason).toBe("public_canonical_mismatch");
			expect(wrong.url).toBe(proof);
		}
	});
});
