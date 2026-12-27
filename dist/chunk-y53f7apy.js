import {
  isOpaqueRevision2,
  rejectNumericRevision2,
  isArticleTranslationOperation2,
  articleTranslationRequiresApproval2,
  validateArticleTranslationRequest2,
  requiredScopeForOperation2,
  isTerminalReceipt2,
  stableStringify2,
  operationFingerprint2,
  DEFAULT_APPROVAL_MAX_AGE_MS2,
  approvalFreshness2,
  approvalMatchesRequest2
} from "./chunk-r5zbn94v.js";

// src/approval.ts
import { createHmac, timingSafeEqual } from "node:crypto";
var FIXTURE_APPROVAL_PROOF_SECRET2 = "project-machine-fixture-proof";
var APPROVAL_PROOF_PREFIX2 = "v1:";
function approvalDecisionCanon2(bind) {
  return stableStringify2({
    approvalId: bind.approvalId,
    authority: bind.authority,
    projectId: bind.projectId,
    environment: bind.environment,
    action: bind.action,
    resourceId: bind.resourceId,
    revision: bind.revision,
    decidedAt: bind.decidedAt,
    actorRef: bind.actorRef ?? ""
  });
}
function hmacHex(secret, data) {
  return createHmac("sha256", secret).update(data).digest("hex");
}
function signApprovalBinding2(bind, secret) {
  const unsigned = { ...bind, proof: undefined };
  delete unsigned.proof;
  return { ...bind, proof: `${APPROVAL_PROOF_PREFIX2}${hmacHex(secret, approvalDecisionCanon2(unsigned))}` };
}
var APPROVAL_TRUST_MODE_ENV2 = "PROJECT_MACHINE_TRUST_MODE";
function approvalTrustMode2(env = process.env) {
  const raw = env[APPROVAL_TRUST_MODE_ENV2];
  if (raw === "fixture" && env.NODE_ENV !== "production")
    return "fixture";
  return "service";
}
function approvalProofSecretsFromEnv2(env = process.env) {
  const secrets = [];
  if (typeof env.APPROVAL_PROOF_SECRET === "string" && env.APPROVAL_PROOF_SECRET.length > 0) {
    secrets.push(env.APPROVAL_PROOF_SECRET);
  }
  if (approvalTrustMode2(env) === "fixture")
    secrets.push(FIXTURE_APPROVAL_PROOF_SECRET2);
  return secrets;
}
function verifyApprovalProof2(bind, secrets) {
  if (!bind.proof?.startsWith(APPROVAL_PROOF_PREFIX2) || secrets.length === 0)
    return false;
  const actual = Buffer.from(bind.proof);
  for (const secret of secrets) {
    const expected = Buffer.from(`${APPROVAL_PROOF_PREFIX2}${hmacHex(secret, approvalDecisionCanon2(bind))}`);
    if (actual.length === expected.length && timingSafeEqual(actual, expected))
      return true;
  }
  return false;
}
function isAuthenticApproval2(bind, secrets = approvalProofSecretsFromEnv2()) {
  return verifyApprovalProof2(bind, secrets);
}

// src/store.ts
class InMemoryOperationStore2 {
  capabilities;
  byId = new Map;
  byIdempotency = new Map;
  claimed = new Set;
  seq = 0;
  deniedSubjects = new Set;
  grantedScopes = null;
  revisionLookup = null;
  proofSecrets = approvalProofSecretsFromEnv2();
  now = Date.now;
  approvalMaxAgeMs = DEFAULT_APPROVAL_MAX_AGE_MS2;
  consumedProofs = new Set;
  constructor(capabilities) {
    this.capabilities = capabilities;
  }
  denySubject(subjectId) {
    this.deniedSubjects.add(subjectId);
  }
  grantScopes(scopes) {
    this.grantedScopes = [...scopes];
  }
  setRevisionLookup(lookup) {
    this.revisionLookup = lookup;
  }
  setApprovalProofSecrets(secrets) {
    this.proofSecrets = [...secrets];
  }
  setClock(now) {
    this.now = now;
  }
  setApprovalMaxAgeMs(ms) {
    this.approvalMaxAgeMs = ms;
  }
  tryClaim(operationId) {
    if (this.claimed.has(operationId))
      return false;
    const stored = this.byId.get(operationId);
    if (!stored || isTerminalReceipt2(stored.receipt.status))
      return false;
    this.claimed.add(operationId);
    if (stored.receipt.status === "accepted")
      this.complete(operationId, "processing");
    return true;
  }
  get(operationId) {
    return this.byId.get(operationId)?.receipt;
  }
  latest() {
    let newest;
    for (const stored of this.byId.values()) {
      if (!newest || stored.receipt.acceptedAt > newest.acceptedAt) {
        newest = stored.receipt;
      }
    }
    return newest;
  }
  requestOf(operationId) {
    return this.byId.get(operationId)?.request;
  }
  decide(req) {
    const existingId = this.byIdempotency.get(this.idemKey(req));
    if (!existingId)
      return { kind: "execute" };
    const stored = this.byId.get(existingId);
    if (!stored)
      return { kind: "execute" };
    if (operationFingerprint2(stored.request) !== operationFingerprint2(req)) {
      const receipt = {
        operationId: stored.receipt.operationId,
        status: "conflict",
        idempotencyKey: req.idempotencyKey,
        acceptedAt: stored.receipt.acceptedAt,
        completedAt: new Date().toISOString(),
        error: {
          code: "conflict",
          message: "Same idempotency key with a different payload"
        }
      };
      return { kind: "conflict", receipt };
    }
    return { kind: "replay", receipt: stored.receipt };
  }
  accept(req, opts) {
    const gate = this.precheck(req, opts?.subjectId);
    if (gate)
      return gate;
    const decision = this.decide(req);
    if (decision.kind === "replay")
      return decision.receipt;
    if (decision.kind === "conflict")
      return { error: decision.receipt.error, http: 409 };
    if (req.approval?.proof && this.consumedProofs.has(req.approval.proof)) {
      return {
        error: { code: "forbidden", message: "ApprovalBinding proof was already consumed" },
        http: 403
      };
    }
    const operationId = `op-${++this.seq}`;
    const acceptedAt = new Date().toISOString();
    const receipt = {
      operationId,
      status: "accepted",
      idempotencyKey: req.idempotencyKey,
      acceptedAt,
      waitHintSec: 30
    };
    this.byId.set(operationId, {
      request: req,
      receipt,
      payloadCanon: operationFingerprint2(req)
    });
    this.byIdempotency.set(this.idemKey(req), operationId);
    if (req.approval?.proof)
      this.consumedProofs.add(req.approval.proof);
    return receipt;
  }
  complete(operationId, status, extra) {
    const stored = this.byId.get(operationId);
    if (!stored)
      throw new Error(`unknown operationId ${operationId}`);
    stored.receipt = {
      ...stored.receipt,
      ...extra,
      status,
      completedAt: extra?.completedAt ?? new Date().toISOString()
    };
    return stored.receipt;
  }
  advance(operationId) {
    const stored = this.byId.get(operationId);
    if (!stored)
      throw new Error(`unknown operationId ${operationId}`);
    if (stored.receipt.status === "accepted") {
      return this.complete(operationId, "processing");
    }
    if (stored.receipt.status === "processing") {
      return this.complete(operationId, "succeeded", {
        result: stored.request.payload
      });
    }
    return stored.receipt;
  }
  poll(operationId) {
    const receipt = this.get(operationId);
    if (!receipt) {
      return { error: { code: "not_found", message: "Unknown operationId" }, http: 404 };
    }
    return receipt;
  }
  isTerminal(operationId) {
    const receipt = this.get(operationId);
    return receipt ? isTerminalReceipt2(receipt.status) : false;
  }
  idemKey(req) {
    return `${req.projectId}:${req.idempotencyKey}`;
  }
  translationLocaleRevision(req, decision) {
    if (!this.revisionLookup)
      return null;
    const current = this.revisionLookup(req.resource);
    if ((req.operation === "articles.translations.get" || req.operation === "articles.translations.publish") && current === undefined) {
      return "missing";
    }
    if (req.operation !== "articles.translations.draft" && req.operation !== "articles.translations.publish") {
      return null;
    }
    if (decision?.kind === "replay" || decision?.kind === "conflict")
      return null;
    if (current !== undefined) {
      if (req.expectedRevision !== current || req.revision !== current) {
        return {
          error: { code: "conflict_revision", message: "Resource revision changed; re-read" },
          http: 409
        };
      }
      return null;
    }
    if (req.expectedRevision !== undefined) {
      return {
        error: { code: "conflict_revision", message: "Resource revision changed; re-read" },
        http: 409
      };
    }
    return null;
  }
  sourceArticleHead(req, sourceArticleRevision, articleId, decision) {
    if (req.operation === "articles.translations.get")
      return null;
    if (decision?.kind === "replay" || decision?.kind === "conflict")
      return null;
    if (!this.revisionLookup)
      return null;
    const head = this.revisionLookup({ type: "article", id: articleId });
    if (head === undefined)
      return null;
    if (head !== sourceArticleRevision) {
      return {
        error: {
          code: "conflict_revision",
          message: "sourceArticleRevision does not match the source article head"
        },
        http: 409
      };
    }
    return null;
  }
  precheck(req, subjectId) {
    if (rejectNumericRevision2(req.revision) || !isOpaqueRevision2(req.revision)) {
      return { error: { code: "invalid_input", message: "revision must be an opaque string" }, http: 400 };
    }
    if (req.expectedRevision !== undefined && !isOpaqueRevision2(req.expectedRevision)) {
      return {
        error: { code: "invalid_input", message: "expectedRevision must be an opaque string" },
        http: 400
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
        http: 422
      };
    }
    if (this.grantedScopes) {
      const needed = requiredScopeForOperation2(req.operation);
      if (needed && !this.grantedScopes.includes(needed)) {
        return { error: { code: "forbidden", message: "M2M scope does not allow this operation" }, http: 403 };
      }
    }
    if (subjectId && this.deniedSubjects.has(subjectId)) {
      return { error: { code: "forbidden", message: "Subject is not allowed" }, http: 403 };
    }
    let translationMissing = false;
    const translationDecision = isArticleTranslationOperation2(req.operation) ? this.decide(req) : undefined;
    if (isArticleTranslationOperation2(req.operation)) {
      const locale = validateArticleTranslationRequest2(this.capabilities, req);
      if (!locale.ok) {
        return {
          error: { code: locale.code, message: locale.message },
          http: locale.code === "unsupported" ? 422 : 400
        };
      }
      const sourceHead = this.sourceArticleHead(req, locale.sourceArticleRevision, locale.articleId, translationDecision);
      if (sourceHead)
        return sourceHead;
      const localeRevision = this.translationLocaleRevision(req, translationDecision);
      if (localeRevision === "missing")
        translationMissing = true;
      else if (localeRevision)
        return localeRevision;
    }
    const translationReceiptOwnsKey = translationDecision?.kind === "replay" || translationDecision?.kind === "conflict";
    if (req.expectedRevision !== undefined && this.revisionLookup && !translationReceiptOwnsKey) {
      const current = this.revisionLookup(req.resource);
      if (current !== undefined && current !== req.expectedRevision) {
        return {
          error: { code: "conflict_revision", message: "Resource revision changed; re-read" },
          http: 409
        };
      }
    }
    if (op.requiresApproval || articleTranslationRequiresApproval2(req.operation)) {
      if (!req.approval) {
        return { error: { code: "approval_required", message: "ApprovalBinding required" }, http: 403 };
      }
      if (!approvalMatchesRequest2(req)) {
        return {
          error: { code: "approval_stale", message: "ApprovalBinding does not match request" },
          http: 409
        };
      }
      const bind = req.approval;
      if (!bind || !isAuthenticApproval2(bind, this.proofSecrets)) {
        return {
          error: { code: "forbidden", message: "ApprovalBinding is not an authentic human decision" },
          http: 403
        };
      }
      const fresh = approvalFreshness2(bind, { now: this.now(), maxAgeMs: this.approvalMaxAgeMs });
      if (!fresh.ok) {
        if (fresh.reason === "approval_expired") {
          return { error: { code: "approval_stale", message: "ApprovalBinding has expired" }, http: 409 };
        }
        return {
          error: { code: "invalid_input", message: "ApprovalBinding decidedAt is invalid" },
          http: 400
        };
      }
    }
    if (translationMissing) {
      return { error: { code: "not_found", message: "Article translation does not exist" }, http: 404 };
    }
    return null;
  }
}

export { FIXTURE_APPROVAL_PROOF_SECRET2, APPROVAL_PROOF_PREFIX2, approvalDecisionCanon2, signApprovalBinding2, APPROVAL_TRUST_MODE_ENV2, approvalTrustMode2, approvalProofSecretsFromEnv2, verifyApprovalProof2, isAuthenticApproval2, InMemoryOperationStore2 };

//# debugId=1934011C27BCB87364756E2164756E21
//# sourceMappingURL=chunk-y53f7apy.js.map
