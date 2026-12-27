import {
  PROJECT_MACHINE_CONTRACT_VERSION2,
  isArticleTranslationOperation2,
  articleTranslationResourceId2,
  parseArticleTranslationResourceId2,
  readSourceArticleRevision2,
  resourceKey2,
  publicArticleTranslationPath2
} from "./chunk-r5zbn94v.js";
import {
  FIXTURE_APPROVAL_PROOF_SECRET2,
  signApprovalBinding2,
  InMemoryOperationStore2
} from "./chunk-y53f7apy.js";

// src/mock.ts
function studioDiscoverCapabilities2(overrides = {}) {
  return {
    projectId: "studio",
    contractVersion: PROJECT_MACHINE_CONTRACT_VERSION2,
    environment: "dev",
    availability: "up",
    mock: false,
    languages: ["en"],
    publicUrl: "https://studio.example.com",
    operations: [
      { id: "capabilities.discover", implemented: true },
      { id: "articles.list", implemented: true },
      { id: "articles.get", implemented: true },
      { id: "pages.list", implemented: true },
      { id: "pages.get", implemented: true },
      { id: "articles.create", implemented: false },
      { id: "articles.update", implemented: false },
      { id: "articles.publish", implemented: false }
    ],
    ...overrides
  };
}
function websWriteCapabilities2(overrides = {}) {
  return {
    projectId: "webs",
    contractVersion: PROJECT_MACHINE_CONTRACT_VERSION2,
    environment: "dev",
    availability: "up",
    mock: false,
    languages: ["en"],
    articleTranslations: {
      sourceLocales: ["en"],
      targetLocales: ["ru", "pt", "es"]
    },
    publicUrl: "http://portal.localhost/portal",
    operations: [
      { id: "capabilities.discover", implemented: true },
      { id: "articles.list", implemented: true },
      { id: "articles.get", implemented: true },
      { id: "articles.create", implemented: true, requiresApproval: true },
      { id: "articles.update", implemented: true, requiresApproval: true },
      { id: "articles.publish", implemented: true, requiresApproval: true },
      { id: "articles.unpublish", implemented: true, requiresApproval: true },
      { id: "articles.translations.draft", implemented: true, requiresApproval: true },
      { id: "articles.translations.get", implemented: true },
      { id: "articles.translations.publish", implemented: true, requiresApproval: true },
      { id: "media.get", implemented: true },
      { id: "media.write", implemented: true }
    ],
    ...overrides
  };
}
function fixtureApproval2(partial = {}) {
  const bind = {
    approvalId: "appr-fixture",
    authority: "hiai-kit",
    projectId: "webs",
    environment: "dev",
    action: "articles.publish",
    resourceId: "note-demo",
    revision: "rev-1",
    decidedAt: new Date().toISOString(),
    ...partial
  };
  if (bind.proof)
    return bind;
  return signApprovalBinding2(bind, FIXTURE_APPROVAL_PROOF_SECRET2);
}
function nextRevision(current) {
  const n = Number(current.replace(/^rev-/, ""));
  if (Number.isFinite(n))
    return `rev-${n + 1}`;
  return `${current}+`;
}
function createMockProjectMachine2(capabilities = websWriteCapabilities2()) {
  const store = new InMemoryOperationStore2(capabilities);
  store.setApprovalProofSecrets([FIXTURE_APPROVAL_PROOF_SECRET2]);
  const articles = new Map;
  const translations = new Map;
  store.setRevisionLookup((resource) => {
    if (resource.type === "article-translation")
      return translations.get(resource.id)?.revision;
    return articles.get(resource.id)?.revision;
  });
  store.grantScopes(["project:read", "draft:write", "publish", "moderate", "media:write"]);
  const machine = {
    capabilities,
    store,
    articles,
    translations,
    seedArticle(article) {
      articles.set(article.id, article);
    },
    seedTranslation(translation) {
      translations.set(articleTranslationResourceId2(translation.articleId, translation.targetLocale), translation);
    },
    async discover() {
      return capabilities;
    },
    async submit(req) {
      const accepted = store.accept(req);
      if ("error" in accepted)
        return accepted;
      return accepted;
    },
    async poll(operationId) {
      return store.poll(operationId);
    },
    runAccepted(operationId) {
      const request = store.requestOf(operationId);
      if (!request)
        throw new Error(`unknown ${operationId}`);
      if (isArticleTranslationOperation2(request.operation)) {
        if (!store.tryClaim(operationId)) {
          const existing = store.get(operationId);
          if (!existing)
            throw new Error(`unknown ${operationId}`);
          return existing;
        }
      } else {
        store.complete(operationId, "processing");
      }
      const result = applyMutation(articles, translations, request);
      if (isArticleTranslationOperation2(request.operation) && isTranslationApplyFailure(result)) {
        return store.complete(operationId, "failed", {
          error: {
            code: result.code,
            message: translationFailureMessage(result.code)
          }
        });
      }
      return store.complete(operationId, "succeeded", { result });
    }
  };
  return machine;
}
function isTranslationApplyFailure(result) {
  if (!result || typeof result !== "object" || !("ok" in result) || result.ok !== false) {
    return false;
  }
  const code = "code" in result ? result.code : undefined;
  return code === "not_found" || code === "invalid_input" || code === "conflict_revision";
}
function translationFailureMessage(code) {
  if (code === "not_found")
    return "Article translation was not found";
  if (code === "conflict_revision")
    return "Resource revision changed; re-read";
  return "Article translation was not applied";
}
function translationRevisionGuard(req, existing) {
  if (req.operation !== "articles.translations.draft" && req.operation !== "articles.translations.publish") {
    return null;
  }
  if (existing) {
    if (req.expectedRevision !== existing.revision || req.revision !== existing.revision) {
      return { ok: false, code: "conflict_revision" };
    }
    return null;
  }
  if (req.operation === "articles.translations.publish")
    return { ok: false, code: "not_found" };
  if (req.expectedRevision !== undefined)
    return { ok: false, code: "conflict_revision" };
  return null;
}
function applyMutation(articles, translations, req) {
  if (isArticleTranslationOperation2(req.operation))
    return applyTranslation(articles, translations, req);
  const payload = req.payload ?? {};
  if (req.operation === "articles.create") {
    const id = req.resource.id;
    const article = {
      id,
      title: String(payload.title ?? "Untitled"),
      body: String(payload.body ?? payload.content ?? ""),
      status: "draft",
      revision: "rev-1"
    };
    articles.set(id, article);
    return article;
  }
  const existing = articles.get(req.resource.id);
  if (!existing)
    return { ok: false };
  if (req.operation === "articles.update") {
    const updated = {
      ...existing,
      title: payload.title !== undefined ? String(payload.title) : existing.title,
      body: payload.body !== undefined ? String(payload.body) : payload.content !== undefined ? String(payload.content) : existing.body,
      revision: nextRevision(existing.revision)
    };
    articles.set(updated.id, updated);
    return updated;
  }
  if (req.operation === "articles.publish") {
    const published = {
      ...existing,
      status: "published",
      revision: nextRevision(existing.revision),
      publicUrl: `/articles/${existing.id}`
    };
    articles.set(published.id, published);
    return published;
  }
  return { resource: resourceKey2(req.resource) };
}
function applyTranslation(articles, translations, req) {
  const parsed = parseArticleTranslationResourceId2(req.resource.id);
  if (!parsed)
    return { ok: false, code: "invalid_input" };
  const payload = req.payload ?? {};
  const existing = translations.get(req.resource.id);
  const parent = articles.get(parsed.articleId);
  if (!parent)
    return { ok: false, code: "not_found" };
  const guard = translationRevisionGuard(req, existing);
  if (guard)
    return guard;
  const sourceArticle = readSourceArticleRevision2(payload);
  if (!sourceArticle.ok)
    return { ok: false, code: "invalid_input" };
  if (req.operation === "articles.translations.get") {
    if (!existing)
      return { ok: false, code: "not_found" };
    if (existing.sourceArticleRevision !== sourceArticle.sourceArticleRevision) {
      return { ok: false, code: "conflict_revision" };
    }
    return existing;
  }
  if (req.operation === "articles.translations.draft") {
    const title = payload.title !== undefined ? String(payload.title) : existing?.title ?? "";
    const body = payload.body !== undefined ? String(payload.body) : payload.content !== undefined ? String(payload.content) : existing?.body ?? "";
    const drafted = {
      articleId: parsed.articleId,
      sourceLocale: String(payload.sourceLocale),
      targetLocale: parsed.targetLocale,
      sourceArticleRevision: sourceArticle.sourceArticleRevision,
      title,
      body,
      status: "draft",
      revision: existing ? nextRevision(existing.revision) : "rev-1"
    };
    translations.set(req.resource.id, drafted);
    return drafted;
  }
  if (req.operation === "articles.translations.publish") {
    if (!existing)
      return { ok: false, code: "not_found" };
    if (existing.sourceArticleRevision !== sourceArticle.sourceArticleRevision) {
      return { ok: false, code: "conflict_revision" };
    }
    const published = {
      ...existing,
      sourceArticleRevision: existing.sourceArticleRevision,
      status: "published",
      revision: nextRevision(existing.revision),
      publicUrl: publicArticleTranslationPath2(parsed.articleId, parsed.targetLocale)
    };
    translations.set(req.resource.id, published);
    return published;
  }
  return { ok: false, code: "invalid_input" };
}
async function runEditorialWriteSequence2(machine, opts) {
  const articleId = opts?.articleId ?? "note-demo";
  const receipts = [];
  const caps = await machine.discover();
  if (!caps.operations.some((op) => op.id === "articles.publish" && op.implemented)) {
    throw new Error("write sequence requires articles.publish");
  }
  const createReq = {
    operation: "articles.create",
    projectId: caps.projectId,
    environment: caps.environment,
    resource: { type: "article", id: articleId },
    revision: "rev-0",
    action: "articles.create",
    payload: { title: "Demo", body: "Hello" },
    idempotencyKey: `write-create-${articleId}`,
    approval: fixtureApproval2({
      ...opts?.approval ?? {},
      action: "articles.create",
      resourceId: articleId,
      revision: "rev-0",
      proof: undefined
    })
  };
  const created = await machine.submit(createReq);
  if ("http" in created)
    throw new Error(created.error.message);
  receipts.push(machine.runAccepted(created.operationId));
  const articleAfterCreate = machine.articles.get(articleId);
  if (!articleAfterCreate)
    throw new Error("create did not persist");
  const updateReq = {
    operation: "articles.update",
    projectId: caps.projectId,
    environment: caps.environment,
    resource: { type: "article", id: articleId },
    revision: articleAfterCreate.revision,
    expectedRevision: articleAfterCreate.revision,
    action: "articles.update",
    payload: { body: "Hello, revised" },
    idempotencyKey: `write-update-${articleId}`,
    approval: fixtureApproval2({
      action: "articles.update",
      resourceId: articleId,
      revision: articleAfterCreate.revision
    })
  };
  const updated = await machine.submit(updateReq);
  if ("http" in updated)
    throw new Error(updated.error.message);
  receipts.push(machine.runAccepted(updated.operationId));
  const articleAfterUpdate = machine.articles.get(articleId);
  if (!articleAfterUpdate)
    throw new Error("update did not persist");
  const publishReq = {
    operation: "articles.publish",
    projectId: caps.projectId,
    environment: caps.environment,
    resource: { type: "article", id: articleId },
    revision: articleAfterUpdate.revision,
    expectedRevision: articleAfterUpdate.revision,
    action: "articles.publish",
    payload: { status: "published" },
    idempotencyKey: `write-publish-${articleId}`,
    approval: fixtureApproval2({
      action: "articles.publish",
      resourceId: articleId,
      revision: articleAfterUpdate.revision
    })
  };
  const published = await machine.submit(publishReq);
  if ("http" in published)
    throw new Error(published.error.message);
  receipts.push(machine.runAccepted(published.operationId));
  const article = machine.articles.get(articleId);
  if (!article?.publicUrl)
    throw new Error("publish did not yield public URL");
  return { article, receipts };
}

export { studioDiscoverCapabilities2, websWriteCapabilities2, fixtureApproval2, createMockProjectMachine2, runEditorialWriteSequence2 };

//# debugId=B7625483DC6B66B064756E2164756E21
//# sourceMappingURL=chunk-55rr8c49.js.map
