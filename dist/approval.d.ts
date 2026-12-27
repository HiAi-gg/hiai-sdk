import type { ApprovalBinding } from "./contract";
type Environment = Readonly<Record<string, string | undefined>>;
export declare const FIXTURE_APPROVAL_PROOF_SECRET = "project-machine-fixture-proof";
export declare const APPROVAL_PROOF_PREFIX: "v1:";
export declare function approvalDecisionCanon(bind: ApprovalBinding): string;
export declare function signApprovalBinding(bind: ApprovalBinding, secret: string): ApprovalBinding;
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
export declare const APPROVAL_TRUST_MODE_ENV: "PROJECT_MACHINE_TRUST_MODE";
export type ApprovalTrustMode = "service" | "fixture";
export declare function approvalTrustMode(env?: Environment): ApprovalTrustMode;
export declare function approvalProofSecretsFromEnv(env?: Environment): string[];
export declare function verifyApprovalProof(bind: ApprovalBinding, secrets: readonly string[]): boolean;
export declare function isAuthenticApproval(bind: ApprovalBinding, secrets?: readonly string[]): boolean;
export {};
