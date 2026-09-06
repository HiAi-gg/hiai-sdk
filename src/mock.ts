import {
	type ApprovalBinding,
	type OperationReceipt,
	type OperationRequest,
	type ProjectCapabilities,
	type ProjectMachineTransport,
	type Revision,
	FIXTURE_APPROVAL_PROOF_SECRET,
	PROJECT_MACHINE_CONTRACT_VERSION,
	resourceKey,
	signApprovalBinding,
} from "./contract";
import { InMemoryOperationStore } from "./store";

export type MockArticle = {
	id: string;
	title: string;
	body: string;
	status: "draft" | "published";
	revision: Revision;
	publicUrl?: string;
};

export type MockProjectMachine = ProjectMachineTransport & {
	readonly capabilities: ProjectCapabilities;
	readonly store: InMemoryOperationStore;
	readonly articles: Map<string, MockArticle>;
	seedArticle(article: MockArticle): void;
	runAccepted(operationId: string): OperationReceipt;
};

export function crocoDiscoverCapabilities(overrides: Partial<ProjectCapabilities> = {}): ProjectCapabilities {
	return {
		projectId: "croco",
		contractVersion: PROJECT_MACHINE_CONTRACT_VERSION,
		environment: "dev",
		availability: "up",
		mock: false,
		languages: ["en"],
		publicUrl: "https://croco.team",
		operations: [
			{ id: "capabilities.discover", implemented: true },
			{ id: "articles.list", implemented: true },
			{ id: "articles.get", implemented: true },
			{ id: "pages.list", implemented: true },
			{ id: "pages.get", implemented: true },
			{ id: "articles.create", implemented: false },
			{ id: "articles.update", implemented: false },
			{ id: "articles.publish", implemented: false },
		],
		...overrides,
	};
}

export function websWriteCapabilities(overrides: Partial<ProjectCapabilities> = {}): ProjectCapabilities {
	return {
		projectId: "webs",
		contractVersion: PROJECT_MACHINE_CONTRACT_VERSION,
		environment: "dev",
		availability: "up",
		mock: false,
		languages: ["en"],
		publicUrl: "http://webs-cool.localhost/webs_cool",
		operations: [
			{ id: "capabilities.discover", implemented: true },
			{ id: "articles.list", implemented: true },
			{ id: "articles.get", implemented: true },
			{ id: "articles.create", implemented: true, requiresApproval: true },
			{ id: "articles.update", implemented: true, requiresApproval: true },
			{ id: "articles.publish", implemented: true, requiresApproval: true },
			{ id: "articles.unpublish", implemented: true, requiresApproval: true },
			{ id: "media.get", implemented: true },
			{ id: "media.write", implemented: true },
		],
		...overrides,
	};
}

export function fixtureApproval(partial: Partial<ApprovalBinding> = {}): ApprovalBinding {
	const bind: ApprovalBinding = {
		approvalId: "appr-fixture",
		authority: "hiai-kit",
		projectId: "webs",
		environment: "dev",
		action: "articles.publish",
		resourceId: "note-demo",
		revision: "rev-1",
		decidedAt: "2026-09-06T00:00:00.000Z",
		...partial,
	};
	if (bind.proof) return bind;
	return signApprovalBinding(bind, FIXTURE_APPROVAL_PROOF_SECRET);
}

function nextRevision(current: string): Revision {
	const n = Number(current.replace(/^rev-/, ""));
	if (Number.isFinite(n)) return `rev-${n + 1}`;
	return `${current}+`;
}

export function createMockProjectMachine(capabilities: ProjectCapabilities = websWriteCapabilities()): MockProjectMachine {
	const store = new InMemoryOperationStore(capabilities);
	// Mock is an explicit test adapter: it trusts the public fixture secret regardless of env.
	store.setApprovalProofSecrets([FIXTURE_APPROVAL_PROOF_SECRET]);
	const articles = new Map<string, MockArticle>();
	store.setRevisionLookup((resource) => articles.get(resource.id)?.revision);
	store.grantScopes(["project:read", "draft:write", "publish", "moderate", "media:write"]);

	const machine: MockProjectMachine = {
		capabilities,
		store,
		articles,
		seedArticle(article) {
			articles.set(article.id, article);
		},
		async discover() {
			return capabilities;
		},
		async submit(req: OperationRequest) {
			const accepted = store.accept(req);
			if ("error" in accepted) return accepted;
			return accepted;
		},
		async poll(operationId: string) {
			return store.poll(operationId);
		},
		runAccepted(operationId: string) {
			const request = store.requestOf(operationId);
			if (!request) throw new Error(`unknown ${operationId}`);
			store.complete(operationId, "processing");
			const result = applyMutation(articles, request);
			return store.complete(operationId, "succeeded", { result });
		},
	};
	return machine;
}

function applyMutation(articles: Map<string, MockArticle>, req: OperationRequest): unknown {
	const payload = (req.payload ?? {}) as Record<string, unknown>;
	if (req.operation === "articles.create") {
		const id = req.resource.id;
		const article: MockArticle = {
			id,
			title: String(payload.title ?? "Untitled"),
			body: String(payload.body ?? payload.content ?? ""),
			status: "draft",
			revision: "rev-1",
		};
		articles.set(id, article);
		return article;
	}
	const existing = articles.get(req.resource.id);
	if (!existing) return { ok: false };
	if (req.operation === "articles.update") {
		const updated: MockArticle = {
			...existing,
			title: payload.title !== undefined ? String(payload.title) : existing.title,
			body: payload.body !== undefined ? String(payload.body) : payload.content !== undefined ? String(payload.content) : existing.body,
			revision: nextRevision(existing.revision),
		};
		articles.set(updated.id, updated);
		return updated;
	}
	if (req.operation === "articles.publish") {
		const published: MockArticle = {
			...existing,
			status: "published",
			revision: nextRevision(existing.revision),
			publicUrl: `/articles/${existing.id}`,
		};
		articles.set(published.id, published);
		return published;
	}
	return { resource: resourceKey(req.resource) };
}

export async function runEditorialWriteSequence(
	machine: MockProjectMachine,
	opts?: { articleId?: string; approval?: ApprovalBinding },
): Promise<{
	article: MockArticle;
	receipts: OperationReceipt[];
}> {
	const articleId = opts?.articleId ?? "note-demo";
	const receipts: OperationReceipt[] = [];
	const caps = await machine.discover();
	if (!caps.operations.some((op) => op.id === "articles.publish" && op.implemented)) {
		throw new Error("write sequence requires articles.publish");
	}

	const createReq: OperationRequest = {
		operation: "articles.create",
		projectId: caps.projectId,
		environment: caps.environment,
		resource: { type: "article", id: articleId },
		revision: "rev-0",
		action: "articles.create",
		payload: { title: "Demo", body: "Hello" },
		idempotencyKey: `write-create-${articleId}`,
		// Re-bind and re-sign: a proof over the caller's original fields must not survive field substitution.
		approval: fixtureApproval({
			...(opts?.approval ?? {}),
			action: "articles.create",
			resourceId: articleId,
			revision: "rev-0",
			proof: undefined,
		}),
	};
	const created = await machine.submit(createReq);
	if ("http" in created) throw new Error(created.error.message);
	receipts.push(machine.runAccepted(created.operationId));

	const articleAfterCreate = machine.articles.get(articleId);
	if (!articleAfterCreate) throw new Error("create did not persist");

	const updateReq: OperationRequest = {
		operation: "articles.update",
		projectId: caps.projectId,
		environment: caps.environment,
		resource: { type: "article", id: articleId },
		revision: articleAfterCreate.revision,
		expectedRevision: articleAfterCreate.revision,
		action: "articles.update",
		payload: { body: "Hello, revised" },
		idempotencyKey: `write-update-${articleId}`,
		approval: fixtureApproval({
			action: "articles.update",
			resourceId: articleId,
			revision: articleAfterCreate.revision,
		}),
	};
	const updated = await machine.submit(updateReq);
	if ("http" in updated) throw new Error(updated.error.message);
	receipts.push(machine.runAccepted(updated.operationId));

	const articleAfterUpdate = machine.articles.get(articleId);
	if (!articleAfterUpdate) throw new Error("update did not persist");

	const publishReq: OperationRequest = {
		operation: "articles.publish",
		projectId: caps.projectId,
		environment: caps.environment,
		resource: { type: "article", id: articleId },
		revision: articleAfterUpdate.revision,
		expectedRevision: articleAfterUpdate.revision,
		action: "articles.publish",
		payload: { status: "published" },
		idempotencyKey: `write-publish-${articleId}`,
		approval: fixtureApproval({
			action: "articles.publish",
			resourceId: articleId,
			revision: articleAfterUpdate.revision,
		}),
	};
	const published = await machine.submit(publishReq);
	if ("http" in published) throw new Error(published.error.message);
	receipts.push(machine.runAccepted(published.operationId));

	const article = machine.articles.get(articleId);
	if (!article?.publicUrl) throw new Error("publish did not yield public URL");
	return { article, receipts };
}
