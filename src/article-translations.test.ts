import { describe, expect, test } from "bun:test";
import fixtures from "../fixtures/contract.fixtures.json";
import { InMemoryOperationStore } from "./store";
import {
	ARTICLE_TRANSLATION_OPERATION_IDS,
	FIXTURE_APPROVAL_PROOF_SECRET,
	M1_OPERATION_IDS,
	PROJECT_MACHINE_CONTRACT_VERSION,
	REQUIRED_APPROVAL_BINDING_FIELDS,
	REQUIRED_CAPABILITIES_FIELDS,
	REQUIRED_OPERATION_REQUEST_FIELDS,
	REQUIRED_RECEIPT_FIELDS,
	articleTranslationRequiresApproval,
	articleTranslationResourceId,
	assessPublicArticleTranslation,
	canonicalizeArticleLocale,
	createMockProjectMachine,
	studioDiscoverCapabilities,
	fixtureApproval,
	isArticleTranslationOperation,
	isM1Operation,
	isRejected,
	operationFingerprint,
	projectPublicArticleTranslation,
	readArticleTranslationCapability,
	SOURCE_ARTICLE_REVISION_CAS,
	requiredScopeForOperation,
	resolvePublicTranslationVerifyUrl,
	runEditorialWriteSequence,
	verifyPublicArticleTranslation,
	websWriteCapabilities,
	type ApprovalBinding,
	type OperationRequest,
	type ProjectCapabilities,
} from "./index";

const ARTICLE_ID = "note-demo";
const SOURCE = "en";
const TARGET = "ru";

function resourceId(targetLocale = TARGET): string {
	return articleTranslationResourceId(ARTICLE_ID, targetLocale);
}

function translationRequest(
	operation: "articles.translations.draft" | "articles.translations.get" | "articles.translations.publish",
	overrides: Partial<OperationRequest> = {},
): Omit<OperationRequest, "approval"> {
	const { payload: payloadOverride, ...rest } = overrides;
	const extra =
		payloadOverride && typeof payloadOverride === "object" && !Array.isArray(payloadOverride)
			? (payloadOverride as Record<string, unknown>)
			: {};
	const targetLocale = typeof extra.targetLocale === "string" ? extra.targetLocale : TARGET;
	return {
		operation,
		projectId: "webs",
		environment: "dev",
		resource: { type: "article-translation", id: resourceId(targetLocale) },
		revision: operation === "articles.translations.draft" ? "rev-0" : "rev-1",
		action: operation,
		payload: {
			sourceLocale: SOURCE,
			targetLocale,
			sourceArticleRevision: "rev-5",
			...(operation === "articles.translations.draft" ? { title: "Privet", body: "Chernovik" } : {}),
			...extra,
		},
		idempotencyKey: `${operation}-1`,
		...rest,
	};
}

function bind(
	req: Omit<OperationRequest, "approval">,
	approvalOverrides: Partial<ApprovalBinding> = {},
): OperationRequest {
	return {
		...req,
		approval: fixtureApproval({
			projectId: req.projectId,
			environment: req.environment,
			action: req.action,
			resourceId: req.resource.id,
			revision: req.revision,
			...approvalOverrides,
		}),
	};
}

function machine() {
	const project = createMockProjectMachine();
	project.seedArticle({
		id: ARTICLE_ID,
		title: "Hello",
		body: "Source body",
		status: "draft",
		revision: "rev-5",
	});
	return project;
}

describe("article translation operations", () => {
	test("ids and locale metadata are additive to wire 0.1.0", () => {
		expect(PROJECT_MACHINE_CONTRACT_VERSION).toBe("0.1.0");
		expect([...ARTICLE_TRANSLATION_OPERATION_IDS]).toEqual([
			"articles.translations.draft",
			"articles.translations.get",
			"articles.translations.publish",
		]);
		expect([...M1_OPERATION_IDS]).toEqual([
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
		]);
		for (const id of ARTICLE_TRANSLATION_OPERATION_IDS) {
			expect(isArticleTranslationOperation(id)).toBe(true);
			expect(isM1Operation(id)).toBe(false);
			expect(M1_OPERATION_IDS).not.toContain(id);
		}
		expect(isArticleTranslationOperation("articles.publish")).toBe(false);
		expect([...REQUIRED_CAPABILITIES_FIELDS]).toEqual([
			"projectId",
			"contractVersion",
			"environment",
			"availability",
			"operations",
		]);
		expect([...REQUIRED_OPERATION_REQUEST_FIELDS]).toEqual([
			"operation",
			"projectId",
			"environment",
			"resource",
			"revision",
			"action",
			"payload",
			"idempotencyKey",
		]);
		expect([...REQUIRED_RECEIPT_FIELDS]).toEqual(["operationId", "status", "idempotencyKey", "acceptedAt"]);
		expect([...REQUIRED_APPROVAL_BINDING_FIELDS]).toEqual([
			"approvalId",
			"authority",
			"projectId",
			"environment",
			"action",
			"resourceId",
			"revision",
			"decidedAt",
		]);
		const studio = fixtures.cases.find((c) => c.id === "discover.studio.read-only");
		const webs = fixtures.cases.find((c) => c.id === "discover.webs.editorial-example");
		expect(
			studio?.projectCapabilities?.operations.some((op) => String(op.id).startsWith("articles.translations.")),
		).toBe(false);
		expect("articleTranslations" in (webs?.projectCapabilities ?? {})).toBe(false);
		const added = fixtures.cases.find((c) => c.id === "discover.webs.article-translations");
		expect(added?.projectCapabilities?.contractVersion).toBe("0.1.0");
		expect(added?.projectCapabilities?.articleTranslations).toEqual({
			sourceLocales: ["en"],
			targetLocales: ["ru", "pt-br"],
		});
	});

	test("scopes stay split and languages do not advertise translation pairs", () => {
		expect(requiredScopeForOperation("articles.translations.draft")).toBe("draft:write");
		expect(requiredScopeForOperation("articles.translations.get")).toBe("project:read");
		expect(requiredScopeForOperation("articles.translations.publish")).toBe("publish");
		expect(requiredScopeForOperation("articles.update")).toBe("draft:write");
		expect(requiredScopeForOperation("articles.publish")).toBe("publish");
		expect(articleTranslationRequiresApproval("articles.translations.draft")).toBe(true);
		expect(articleTranslationRequiresApproval("articles.translations.publish")).toBe(true);
		expect(articleTranslationRequiresApproval("articles.translations.get")).toBe(false);
		expect(canonicalizeArticleLocale("pt_BR")).toBe("pt-br");
		expect(canonicalizeArticleLocale("EN")).toBe("en");
		expect(canonicalizeArticleLocale("*")).toBeNull();
		expect(canonicalizeArticleLocale("")).toBeNull();
		expect(readArticleTranslationCapability({ articleTranslations: { sourceLocales: ["EN"], targetLocales: ["pt-BR"] } })).toEqual({
			ok: true,
			sourceLocales: ["en"],
			targetLocales: ["pt-br"],
		});
		expect(readArticleTranslationCapability({})).toEqual({ ok: false, reason: "missing" });
		expect(
			readArticleTranslationCapability({ articleTranslations: { sourceLocales: ["en", "EN"], targetLocales: ["ru"] } }).ok,
		).toBe(false);
		expect(
			readArticleTranslationCapability({ articleTranslations: { sourceLocales: ["*"], targetLocales: ["ru"] } }).ok,
		).toBe(false);

		const languagesOnly: ProjectCapabilities = {
			...websWriteCapabilities(),
			articleTranslations: undefined,
			languages: ["en", "ru"],
		};
		const store = new InMemoryOperationStore(languagesOnly);
		store.setApprovalProofSecrets([FIXTURE_APPROVAL_PROOF_SECRET]);
		store.grantScopes(["project:read", "draft:write", "publish"]);
		const refused = store.accept(bind(translationRequest("articles.translations.draft")));
		expect(isRejected(refused)).toBe(true);
		if (isRejected(refused)) {
			expect(refused.http).toBe(422);
			expect(refused.error.code).toBe("unsupported");
		}
	});

	test("draft, get, and publish keep parent CAS, approval binding, and drafts off the public projection", () => {
		const project = machine();
		const drafted = project.store.accept(bind(translationRequest("articles.translations.draft")));
		if (isRejected(drafted)) throw new Error(drafted.error.message);
		const draftReceipt = project.runAccepted(drafted.operationId);
		expect(draftReceipt.status).toBe("succeeded");
		const stored = project.translations.get(resourceId());
		expect(stored?.status).toBe("draft");
		expect(stored?.revision).toBe("rev-1");
		expect(stored?.sourceArticleRevision).toBe("rev-5");
		expect(stored?.publicUrl).toBeUndefined();
		expect(project.articles.get(ARTICLE_ID)?.revision).toBe("rev-5");
		expect(
			projectPublicArticleTranslation({
				status: stored!.status,
				publicUrl: stored?.publicUrl,
				articleId: ARTICLE_ID,
				targetLocale: TARGET,
				revision: stored!.revision,
				sourceArticleRevision: stored!.sourceArticleRevision,
				title: stored!.title,
				body: stored!.body,
			}),
		).toBeNull();

		const replay = project.store.accept(bind(translationRequest("articles.translations.draft")));
		if (isRejected(replay)) throw new Error(replay.error.message);
		expect(replay.operationId).toBe(drafted.operationId);
		expect(project.translations.get(resourceId())?.revision).toBe("rev-1");

		const read = project.store.accept(translationRequest("articles.translations.get", { idempotencyKey: "tr-get-1" }));
		if (isRejected(read)) throw new Error(read.error.message);
		const readReceipt = project.runAccepted(read.operationId);
		expect(readReceipt.status).toBe("succeeded");
		expect(project.translations.get(resourceId())?.revision).toBe("rev-1");

		const published = project.store.accept(
			bind(
				translationRequest("articles.translations.publish", {
					revision: "rev-1",
					expectedRevision: "rev-1",
					idempotencyKey: "tr-publish-1",
				}),
			),
		);
		if (isRejected(published)) throw new Error(published.error.message);
		const publishReceipt = project.runAccepted(published.operationId);
		expect(publishReceipt.status).toBe("succeeded");
		const live = project.translations.get(resourceId());
		expect(live?.status).toBe("published");
		expect(live?.revision).toBe("rev-2");
		expect(live?.publicUrl).toBe("/articles/note-demo?lang=ru");
		expect(project.articles.get(ARTICLE_ID)?.revision).toBe("rev-5");
		const projected = projectPublicArticleTranslation({
			status: live!.status,
			publicUrl: live?.publicUrl,
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			revision: live!.revision,
			sourceArticleRevision: live!.sourceArticleRevision,
			title: live!.title,
			body: live!.body,
		});
		expect(projected?.status).toBe("published");
		expect(projected?.locale).toBe("ru");
		expect(projected?.sourceArticleRevision).toBe("rev-5");
		expect(projected?.sourceRevision).toBe("rev-5");
		const proved = assessPublicArticleTranslation({
			json: projected,
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			sourceLocale: SOURCE,
			revision: "rev-2",
			sourceArticleRevision: "rev-5",
		});
		expect(proved.ok).toBe(true);
		if (proved.ok) expect(proved.sourceArticleRevision).toBe("rev-5");

		const edited = project.store.accept(
			bind(
				translationRequest("articles.translations.draft", {
					revision: "rev-2",
					expectedRevision: "rev-2",
					idempotencyKey: "tr-redraft-1",
					payload: { sourceLocale: SOURCE, targetLocale: TARGET, body: "SECRET DRAFT BODY" },
				}),
			),
		);
		if (isRejected(edited)) throw new Error(edited.error.message);
		project.runAccepted(edited.operationId);
		const redraft = project.translations.get(resourceId());
		expect(redraft?.status).toBe("draft");
		expect(redraft?.publicUrl).toBeUndefined();
		expect(redraft?.revision).toBe("rev-3");
		expect(project.articles.get(ARTICLE_ID)?.revision).toBe("rev-5");
		expect(
			projectPublicArticleTranslation({
				status: redraft!.status,
				articleId: ARTICLE_ID,
				targetLocale: TARGET,
				revision: redraft!.revision,
				sourceArticleRevision: redraft!.sourceArticleRevision,
				title: redraft!.title,
				body: redraft!.body,
			}),
		).toBeNull();
	});

	test("idempotency conflicts across locales and ignores trace key order", () => {
		const project = machine();
		const first = bind(
			translationRequest("articles.translations.draft", {
				idempotencyKey: "tr-key",
				payload: { sourceLocale: SOURCE, targetLocale: TARGET, title: "A", body: "B", taskId: "t-1" },
			}),
		);
		const accepted = project.store.accept(first);
		if (isRejected(accepted)) throw new Error(accepted.error.message);
		const reordered = project.store.accept(
			bind(
				translationRequest("articles.translations.draft", {
					idempotencyKey: "tr-key",
					payload: { body: "B", title: "A", targetLocale: TARGET, sourceLocale: SOURCE, correlationId: "c-9" },
				}),
			),
		);
		if (isRejected(reordered)) throw new Error(reordered.error.message);
		expect(reordered.operationId).toBe(accepted.operationId);

		const otherLocale = project.store.accept(
			bind(
				translationRequest("articles.translations.draft", {
					idempotencyKey: "tr-key",
					resource: { type: "article-translation", id: resourceId("pt") },
					payload: { sourceLocale: SOURCE, targetLocale: "pt", title: "A", body: "B" },
				}),
			),
		);
		expect(isRejected(otherLocale)).toBe(true);
		if (isRejected(otherLocale)) {
			expect(otherLocale.http).toBe(409);
			expect(otherLocale.error.code).toBe("conflict");
		}
		const still = project.store.poll(accepted.operationId);
		if (isRejected(still)) throw new Error(still.error.message);
		expect(still.status).toBe("accepted");
	});

	test("approval binds the translation resource and revision, and proofs are single-use", () => {
		const project = machine();
		const parentBound = project.store.accept(
			bind(translationRequest("articles.translations.draft", { idempotencyKey: "tr-parent-bind" }), {
				resourceId: ARTICLE_ID,
			}),
		);
		expect(isRejected(parentBound)).toBe(true);
		if (isRejected(parentBound)) expect(parentBound.error.code).toBe("approval_stale");

		const req = translationRequest("articles.translations.draft", { idempotencyKey: "tr-proof" });
		const signed = bind(req);
		const first = project.store.accept(signed);
		if (isRejected(first)) throw new Error(first.error.message);
		const reused = project.store.accept({ ...signed, idempotencyKey: "tr-proof-2" });
		expect(isRejected(reused)).toBe(true);
		if (isRejected(reused)) {
			expect(reused.http).toBe(403);
			expect(reused.error.code).toBe("forbidden");
		}

		project.seedTranslation({
			articleId: ARTICLE_ID,
			sourceLocale: SOURCE,
			targetLocale: TARGET,
			title: "Privet",
			body: "Chernovik",
			status: "draft",
			revision: "rev-2",
			sourceArticleRevision: "rev-5",
		});
		const staleRevision = project.store.accept(
			bind(
				translationRequest("articles.translations.publish", {
					revision: "rev-1",
					expectedRevision: "rev-1",
					idempotencyKey: "tr-stale-rev",
				}),
			),
		);
		expect(isRejected(staleRevision)).toBe(true);
		if (isRejected(staleRevision)) expect(staleRevision.error.code).toBe("conflict_revision");

		const current = project.store.accept(
			bind(
				translationRequest("articles.translations.publish", {
					revision: "rev-2",
					expectedRevision: "rev-2",
					idempotencyKey: "tr-current-rev",
				}),
			),
		);
		if (isRejected(current)) throw new Error(current.error.message);
		expect(current.status).toBe("accepted");
		expect(project.articles.get(ARTICLE_ID)?.revision).toBe("rev-5");
	});

	test("mutating translation ops require approval even when the descriptor omits the flag", () => {
		const caps = websWriteCapabilities({
			operations: websWriteCapabilities().operations.map((op) =>
				op.id === "articles.translations.draft" || op.id === "articles.translations.publish"
					? { id: op.id, implemented: true }
					: op,
			),
		});
		const store = new InMemoryOperationStore(caps);
		store.setApprovalProofSecrets([FIXTURE_APPROVAL_PROOF_SECRET]);
		store.grantScopes(["project:read", "draft:write", "publish"]);
		store.setRevisionLookup((resource) => (resource.id === resourceId() ? "rev-1" : undefined));
		const draft = store.accept({
			...translationRequest("articles.translations.draft", {
				revision: "rev-1",
				expectedRevision: "rev-1",
				idempotencyKey: "no-approval",
			}),
		});
		expect(isRejected(draft)).toBe(true);
		if (isRejected(draft)) expect(draft.error.code).toBe("approval_required");
		const publish = store.accept(
			translationRequest("articles.translations.publish", {
				revision: "rev-1",
				expectedRevision: "rev-1",
				idempotencyKey: "no-approval-publish",
			}),
		);
		expect(isRejected(publish)).toBe(true);
		if (isRejected(publish)) expect(publish.error.code).toBe("approval_required");
		const read = store.accept(translationRequest("articles.translations.get", { idempotencyKey: "read-no-approval" }));
		if (isRejected(read)) throw new Error(read.error.message);
		expect(read.status).toBe("accepted");
	});

	test("locale, scope, and unsupported gates do not relax articles.publish", () => {
		const project = machine();
		project.store.grantScopes(["project:read"]);
		const sourcePublish = project.store.accept(
			bind({
				operation: "articles.publish",
				projectId: "webs",
				environment: "dev",
				resource: { type: "article", id: ARTICLE_ID },
				revision: "rev-5",
				action: "articles.publish",
				payload: { status: "published" },
				idempotencyKey: "source-publish-scope",
			}),
		);
		expect(isRejected(sourcePublish)).toBe(true);
		if (isRejected(sourcePublish)) expect(sourcePublish.error.code).toBe("forbidden");
		const draft = project.store.accept(bind(translationRequest("articles.translations.draft", { idempotencyKey: "scope-draft" })));
		expect(isRejected(draft)).toBe(true);
		if (isRejected(draft)) expect(draft.error.code).toBe("forbidden");
		project.store.grantScopes(["project:read", "draft:write"]);
		const publish = project.store.accept(
			bind(
				translationRequest("articles.translations.publish", {
					revision: "rev-1",
					expectedRevision: "rev-1",
					idempotencyKey: "scope-publish",
				}),
			),
		);
		expect(isRejected(publish)).toBe(true);
		if (isRejected(publish)) expect(publish.error.code).toBe("forbidden");

		project.store.grantScopes(["project:read", "draft:write", "publish"]);
		const sameLocale = project.store.accept(
			bind(
				translationRequest("articles.translations.draft", {
					idempotencyKey: "same-locale",
					payload: { sourceLocale: "en", targetLocale: "en", title: "X" },
					resource: { type: "article-translation", id: resourceId("en") },
				}),
			),
		);
		expect(isRejected(sameLocale)).toBe(true);
		if (isRejected(sameLocale)) expect(sameLocale.error.code).toBe("invalid_input");
		const upper = project.store.accept(
			bind(
				translationRequest("articles.translations.draft", {
					idempotencyKey: "upper-locale",
					payload: { sourceLocale: "EN", targetLocale: "ru", title: "X" },
				}),
			),
		);
		expect(isRejected(upper)).toBe(true);
		if (isRejected(upper)) expect(upper.error.code).toBe("invalid_input");
		const wrongType = project.store.accept(
			bind(
				translationRequest("articles.translations.draft", {
					idempotencyKey: "wrong-type",
					resource: { type: "article", id: ARTICLE_ID },
				}),
			),
		);
		expect(isRejected(wrongType)).toBe(true);
		if (isRejected(wrongType)) expect(wrongType.error.code).toBe("invalid_input");

		const studio = new InMemoryOperationStore(studioDiscoverCapabilities());
		studio.setApprovalProofSecrets([FIXTURE_APPROVAL_PROOF_SECRET]);
		const unsupported = studio.accept(
			bind(
				translationRequest("articles.translations.draft", {
					projectId: "studio",
					idempotencyKey: "studio-tr",
				}),
			),
		);
		expect(isRejected(unsupported)).toBe(true);
		if (isRejected(unsupported)) expect(unsupported.error.code).toBe("unsupported");

		const missing = project.store.accept(
			translationRequest("articles.translations.get", {
				idempotencyKey: "missing-pt",
				resource: { type: "article-translation", id: resourceId("pt") },
				payload: { sourceLocale: SOURCE, targetLocale: "pt" },
			}),
		);
		expect(isRejected(missing)).toBe(true);
		if (isRejected(missing)) {
			expect(missing.http).toBe(404);
			expect(missing.error.code).toBe("not_found");
		}
	});

	test("draft and publish CAS the target locale, not the parent article or a sibling locale", () => {
		const project = machine();
		project.seedTranslation({
			articleId: ARTICLE_ID,
			sourceLocale: SOURCE,
			targetLocale: TARGET,
			title: "Privet",
			body: "Was",
			status: "draft",
			revision: "rev-2",
			sourceArticleRevision: "rev-5",
		});
		project.seedTranslation({
			articleId: ARTICLE_ID,
			sourceLocale: SOURCE,
			targetLocale: "pt",
			title: "Ola",
			body: "Era",
			status: "published",
			revision: "rev-4",
			sourceArticleRevision: "rev-5",
			publicUrl: "/articles/note-demo?lang=pt",
		});

		const omitted = project.store.accept(
			bind(
				translationRequest("articles.translations.draft", {
					revision: "rev-2",
					idempotencyKey: "cas-omit",
					payload: { sourceLocale: SOURCE, targetLocale: TARGET, body: "next" },
				}),
			),
		);
		expect(isRejected(omitted)).toBe(true);
		if (isRejected(omitted)) expect(omitted.error.code).toBe("conflict_revision");

		const siblingHead = project.store.accept(
			bind(
				translationRequest("articles.translations.publish", {
					revision: "rev-4",
					expectedRevision: "rev-4",
					idempotencyKey: "cas-sibling-head",
				}),
			),
		);
		expect(isRejected(siblingHead)).toBe(true);
		if (isRejected(siblingHead)) expect(siblingHead.error.code).toBe("conflict_revision");

		const approvalOnOld = project.store.accept(
			bind(
				translationRequest("articles.translations.publish", {
					revision: "rev-1",
					expectedRevision: "rev-2",
					idempotencyKey: "cas-approval-old",
				}),
			),
		);
		expect(isRejected(approvalOnOld)).toBe(true);
		if (isRejected(approvalOnOld)) expect(approvalOnOld.error.code).toBe("conflict_revision");

		const foreignCreate = project.store.accept(
			bind(
				translationRequest("articles.translations.draft", {
					revision: "rev-2",
					expectedRevision: "rev-2",
					idempotencyKey: "cas-foreign-create",
					resource: { type: "article-translation", id: resourceId("es") },
					payload: { sourceLocale: SOURCE, targetLocale: "es", title: "Hola" },
				}),
			),
		);
		expect(isRejected(foreignCreate)).toBe(true);
		if (isRejected(foreignCreate)) expect(foreignCreate.error.code).toBe("conflict_revision");
		expect(project.translations.has(resourceId("es"))).toBe(false);

		const ptDraft = {
			revision: "rev-4",
			expectedRevision: "rev-4",
			resource: { type: "article-translation" as const, id: resourceId("pt") },
		};
		const first = bind(
			translationRequest("articles.translations.draft", {
				...ptDraft,
				idempotencyKey: "cas-pt-a",
				payload: { sourceLocale: SOURCE, targetLocale: "pt", body: "Nova" },
			}),
			{ approvalId: "appr-pt-a" },
		);
		const second = bind(
			translationRequest("articles.translations.draft", {
				...ptDraft,
				idempotencyKey: "cas-pt-b",
				payload: { sourceLocale: SOURCE, targetLocale: "pt", body: "Outra" },
			}),
			{ approvalId: "appr-pt-b" },
		);
		const acceptedA = project.store.accept(first);
		const acceptedB = project.store.accept(second);
		if (isRejected(acceptedA)) throw new Error(acceptedA.error.message);
		if (isRejected(acceptedB)) throw new Error(acceptedB.error.message);
		const applied = project.runAccepted(acceptedA.operationId);
		expect(applied.status).toBe("succeeded");
		const lost = project.runAccepted(acceptedB.operationId);
		expect(lost.status).toBe("failed");
		expect(lost.error?.code).toBe("conflict_revision");
		expect(project.translations.get(resourceId("pt"))?.revision).toBe("rev-5");
		expect(project.translations.get(resourceId("pt"))?.body).toBe("Nova");
		expect(project.translations.get(resourceId())?.revision).toBe("rev-2");
		expect(project.articles.get(ARTICLE_ID)?.revision).toBe("rev-5");
		const repeated = project.runAccepted(acceptedA.operationId);
		expect(repeated.operationId).toBe(applied.operationId);
		expect(repeated.status).toBe("succeeded");
		expect(project.translations.get(resourceId("pt"))?.revision).toBe("rev-5");

		const replay = project.store.accept(first);
		if (isRejected(replay)) throw new Error(replay.error.message);
		expect(replay.operationId).toBe(acceptedA.operationId);
		expect(project.translations.get(resourceId("pt"))?.revision).toBe("rev-5");

		const articleUpdate = project.store.accept(
			bind({
				operation: "articles.update",
				projectId: "webs",
				environment: "dev",
				resource: { type: "article", id: ARTICLE_ID },
				revision: "rev-5",
				action: "articles.update",
				payload: { body: "Source still optional CAS" },
				idempotencyKey: "article-cas-optional",
			}),
		);
		if (isRejected(articleUpdate)) throw new Error(articleUpdate.error.message);
		expect(articleUpdate.status).toBe("accepted");
		const staleArticle = project.store.accept(
			bind({
				operation: "articles.update",
				projectId: "webs",
				environment: "dev",
				resource: { type: "article", id: ARTICLE_ID },
				revision: "rev-1",
				expectedRevision: "rev-1",
				action: "articles.update",
				payload: { body: "Stale source" },
				idempotencyKey: "article-cas-stale",
			}),
		);
		expect(isRejected(staleArticle)).toBe(true);
		if (isRejected(staleArticle)) expect(staleArticle.error.code).toBe("conflict_revision");
		expect(project.articles.get(ARTICLE_ID)?.revision).toBe("rev-5");
		expect(project.translations.get(resourceId("pt"))?.status).toBe("draft");
		expect(project.translations.get(resourceId("pt"))?.publicUrl).toBeUndefined();
	});

	test("sourceArticleRevision is required, fingerprinted, and mismatched heads are rejected", () => {
		expect(SOURCE_ARTICLE_REVISION_CAS).toBe("site-adapter");
		const project = machine();
		const missingPayload = translationRequest("articles.translations.draft", { idempotencyKey: "src-missing" });
		const missingFields = { ...(missingPayload.payload as Record<string, unknown>) };
		delete missingFields.sourceArticleRevision;
		delete missingFields.sourceRevision;
		const missing = project.store.accept(bind({ ...missingPayload, payload: missingFields }));
		expect(isRejected(missing)).toBe(true);
		if (isRejected(missing)) {
			expect(missing.http).toBe(400);
			expect(missing.error.code).toBe("invalid_input");
		}

		const numeric = project.store.accept(
			bind(
				translationRequest("articles.translations.draft", {
					idempotencyKey: "src-numeric",
					payload: { sourceArticleRevision: 12 },
				}),
			),
		);
		expect(isRejected(numeric)).toBe(true);
		if (isRejected(numeric)) expect(numeric.error.code).toBe("invalid_input");

		const alias = project.store.accept(
			bind(
				translationRequest("articles.translations.draft", {
					idempotencyKey: "src-alias",
					payload: { sourceArticleRevision: "rev-5", sourceRevision: "rev-4" },
				}),
			),
		);
		expect(isRejected(alias)).toBe(true);
		if (isRejected(alias)) expect(alias.error.code).toBe("invalid_input");

		const staleHead = project.store.accept(
			bind(
				translationRequest("articles.translations.draft", {
					idempotencyKey: "src-stale-head",
					payload: { sourceArticleRevision: "rev-4" },
				}),
			),
		);
		expect(isRejected(staleHead)).toBe(true);
		if (isRejected(staleHead)) {
			expect(staleHead.http).toBe(409);
			expect(staleHead.error.code).toBe("conflict_revision");
		}

		const named = translationRequest("articles.translations.draft", { idempotencyKey: "src-fp" });
		const otherSource = translationRequest("articles.translations.draft", {
			idempotencyKey: "src-fp",
			payload: { sourceArticleRevision: "rev-9" },
		});
		expect(operationFingerprint(named)).not.toBe(operationFingerprint(otherSource));
		const accepted = project.store.accept(bind(named));
		if (isRejected(accepted)) throw new Error(accepted.error.message);
		const conflicted = project.store.accept(bind(otherSource));
		expect(isRejected(conflicted)).toBe(true);
		if (isRejected(conflicted)) expect(conflicted.error.code).toBe("conflict");

		const articleStillOptional = project.store.accept(
			bind({
				operation: "articles.update",
				projectId: "webs",
				environment: "dev",
				resource: { type: "article", id: ARTICLE_ID },
				revision: "rev-5",
				action: "articles.update",
				payload: { body: "No sourceArticleRevision on articles.update" },
				idempotencyKey: "article-without-source-rev",
			}),
		);
		if (isRejected(articleStillOptional)) throw new Error(articleStillOptional.error.message);
		expect(articleStillOptional.status).toBe("accepted");

		const blind = new InMemoryOperationStore(websWriteCapabilities());
		blind.setApprovalProofSecrets([FIXTURE_APPROVAL_PROOF_SECRET]);
		blind.grantScopes(["project:read", "draft:write", "publish"]);
		blind.setRevisionLookup(() => undefined);
		const unseenHead = blind.accept(
			bind(
				translationRequest("articles.translations.draft", {
					idempotencyKey: "src-unseen-head",
					payload: { sourceArticleRevision: "rev-from-adapter" },
				}),
			),
		);
		if (isRejected(unseenHead)) throw new Error(unseenHead.error.message);
		expect(unseenHead.status).toBe("accepted");

		project.seedTranslation({
			articleId: ARTICLE_ID,
			sourceLocale: SOURCE,
			targetLocale: "es",
			title: "Hola",
			body: "Viejo",
			status: "draft",
			revision: "rev-1",
			sourceArticleRevision: "rev-4",
		});
		const publishMismatch = project.store.accept(
			bind(
				translationRequest("articles.translations.publish", {
					revision: "rev-1",
					expectedRevision: "rev-1",
					idempotencyKey: "src-publish-mismatch",
					resource: { type: "article-translation", id: resourceId("es") },
					payload: { targetLocale: "es", sourceArticleRevision: "rev-5" },
				}),
			),
		);
		if (isRejected(publishMismatch)) throw new Error(publishMismatch.error.message);
		const publishReceipt = project.runAccepted(publishMismatch.operationId);
		expect(publishReceipt.status).toBe("failed");
		expect(publishReceipt.error?.code).toBe("conflict_revision");
		expect(project.translations.get(resourceId("es"))?.sourceArticleRevision).toBe("rev-4");
		expect(project.translations.get(resourceId("es"))?.status).toBe("draft");

		const readMismatch = project.store.accept(
			translationRequest("articles.translations.get", {
				idempotencyKey: "src-read-mismatch",
				resource: { type: "article-translation", id: resourceId("es") },
				payload: { targetLocale: "es", sourceArticleRevision: "rev-5" },
			}),
		);
		if (isRejected(readMismatch)) throw new Error(readMismatch.error.message);
		const readReceipt = project.runAccepted(readMismatch.operationId);
		expect(readReceipt.status).toBe("failed");
		expect(readReceipt.error?.code).toBe("conflict_revision");

		const publicMismatch = assessPublicArticleTranslation({
			json: {
				id: ARTICLE_ID,
				locale: TARGET,
				revision: "rev-2",
				status: "published",
				sourceArticleRevision: "rev-4",
				title: "Privet",
				content: "Public",
			},
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			sourceLocale: SOURCE,
			revision: "rev-2",
			sourceArticleRevision: "rev-5",
		});
		expect(publicMismatch.ok).toBe(false);
		if (!publicMismatch.ok) expect(publicMismatch.reason).toBe("public_source_revision_mismatch");
		const publicMissing = assessPublicArticleTranslation({
			json: { id: ARTICLE_ID, locale: TARGET, revision: "rev-2", status: "published", title: "Privet", content: "Public" },
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			revision: "rev-2",
			sourceArticleRevision: "rev-5",
		});
		expect(publicMissing.ok).toBe(false);
		if (!publicMissing.ok) expect(publicMissing.reason).toBe("public_source_revision_missing");
	});

	test("existing article write sequence still publishes the source article", async () => {
		const project = createMockProjectMachine(websWriteCapabilities());
		const { article, receipts } = await runEditorialWriteSequence(project);
		expect(receipts.every((receipt) => receipt.status === "succeeded")).toBe(true);
		expect(article.publicUrl).toBe("/articles/note-demo");
		expect(article.status).toBe("published");
		expect(project.translations.size).toBe(0);
	});

	test("public verification stays anonymous and rejects drafts, source leaks, and off-list hosts", async () => {
		const draftBody = "SECRET DRAFT BODY";
		const draftAssessment = assessPublicArticleTranslation({
			json: {
				id: ARTICLE_ID,
				locale: TARGET,
				revision: "rev-3",
				status: "draft",
				title: "Privet",
				content: draftBody,
			},
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			sourceLocale: SOURCE,
			revision: "rev-3",
		});
		expect(draftAssessment.ok).toBe(false);
		if (!draftAssessment.ok) expect(draftAssessment.reason).toBe("not_published");
		expect(JSON.stringify(draftAssessment).includes(draftBody)).toBe(false);

		const leak = assessPublicArticleTranslation({
			json: { id: ARTICLE_ID, locale: "en", revision: "rev-2", status: "published", content: "Source body" },
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			sourceLocale: SOURCE,
			revision: "rev-2",
		});
		expect(leak.ok).toBe(false);
		if (!leak.ok) expect(leak.reason).toBe("public_source_locale_leak");

		const credential = assessPublicArticleTranslation({
			json: {
				id: ARTICLE_ID,
				locale: TARGET,
				revision: "rev-2",
				status: "published",
				proof: "v1:not-a-real-proof",
			},
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			sourceLocale: SOURCE,
			revision: "rev-2",
		});
		expect(credential.ok).toBe(false);
		if (!credential.ok) expect(credential.reason).toBe("credential_in_public_body");
		expect(JSON.stringify(credential).includes("v1:")).toBe(false);

		expect(resolvePublicTranslationVerifyUrl({ articleId: ARTICLE_ID, targetLocale: "RU" }).ok).toBe(false);
		expect(
			resolvePublicTranslationVerifyUrl({
				publicBaseUrl: "http://user:pass@127.0.0.1:3018",
				articleId: ARTICLE_ID,
				targetLocale: TARGET,
			}),
		).toEqual({ ok: false, reason: "host_not_allowlisted" });

		let calls = 0;
		const blocked = await verifyPublicArticleTranslation({
			publicBaseUrl: "https://evil.example",
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			sourceLocale: SOURCE,
			revision: "rev-2",
			fetch: (async () => {
				calls += 1;
				return new Response("{}", { status: 200 });
			}) as unknown as typeof fetch,
		});
		expect(blocked.ok).toBe(false);
		if (!blocked.ok) expect(blocked.reason).toBe("host_not_allowlisted");
		expect(calls).toBe(0);

		const seen: { url: string; init?: RequestInit }[] = [];
		const verified = await verifyPublicArticleTranslation({
			publicBaseUrl: "http://127.0.0.1:3018",
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			sourceLocale: SOURCE,
			revision: "rev-2",
			sourceArticleRevision: "rev-5",
			fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
				seen.push({ url: String(input), init });
				return new Response(
					JSON.stringify({
						id: ARTICLE_ID,
						locale: TARGET,
						revision: "rev-2",
						status: "published",
						sourceArticleRevision: "rev-5",
						sourceRevision: "rev-5",
						title: "Privet",
						content: "Public copy",
					}),
					{ status: 200, headers: { "content-type": "application/json" } },
				);
			}) as unknown as typeof fetch,
		});
		expect(verified.ok).toBe(true);
		if (verified.ok) {
			expect(Object.keys(verified).sort()).toEqual([
				"articleId",
				"locale",
				"ok",
				"revision",
				"sourceArticleRevision",
				"url",
			]);
			expect(verified.sourceArticleRevision).toBe("rev-5");
			expect(verified.url).toBe("http://127.0.0.1:3018/articles/note-demo?lang=ru");
		}
		expect(seen).toHaveLength(1);
		expect(seen[0]?.url).toBe("http://127.0.0.1:3018/articles/note-demo?lang=ru");
		expect(seen[0]?.init?.method).toBe("GET");
		expect(seen[0]?.init?.redirect).toBe("error");
		const headers = new Headers(seen[0]?.init?.headers);
		expect(headers.get("authorization")).toBeNull();
		expect(headers.get("cookie")).toBeNull();
		expect(headers.get("accept")).toBe("application/json");

		const tooBig = await verifyPublicArticleTranslation({
			publicBaseUrl: "http://127.0.0.1:3018",
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			revision: "rev-2",
			policy: { maxBytes: 8 },
			fetch: (async () =>
				new Response(`{"id":"${ARTICLE_ID}","locale":"ru","revision":"rev-2","status":"published"}`, {
					status: 200,
				})) as unknown as typeof fetch,
		});
		expect(tooBig.ok).toBe(false);
		if (!tooBig.ok) expect(tooBig.reason).toBe("response_too_large");

		const redirected = await verifyPublicArticleTranslation({
			publicBaseUrl: "http://127.0.0.1:3018",
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			revision: "rev-2",
			fetch: (async () => {
				throw new Error("redirect denied");
			}) as unknown as typeof fetch,
		});
		expect(redirected.ok).toBe(false);
		if (!redirected.ok) expect(redirected.reason).toBe("redirect_denied");
	});
});
