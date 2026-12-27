import { createHmac, timingSafeEqual } from "node:crypto";
import type { ApprovalBinding } from "./contract";
import { stableStringify } from "./contract";

type Environment = Readonly<Record<string, string | undefined>>;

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

export function approvalTrustMode(env: Environment = process.env): ApprovalTrustMode {
	const raw = env[APPROVAL_TRUST_MODE_ENV];
	if (raw === "fixture" && env.NODE_ENV !== "production") return "fixture";
	return "service";
}

export function approvalProofSecretsFromEnv(env: Environment = process.env): string[] {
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
