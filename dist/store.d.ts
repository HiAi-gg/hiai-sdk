import { type IdempotencyDecision, type OperationReceipt, type OperationRequest, type OperationStatus, type ProjectCapabilities, type ProjectError, type MachineScope } from "./contract";
export type StoredOperation = {
    readonly request: OperationRequest;
    receipt: OperationReceipt;
    readonly payloadCanon: string;
};
export type ResourceRevisionLookup = (resource: {
    type: string;
    id: string;
}) => string | undefined;
export declare class InMemoryOperationStore {
    private readonly capabilities;
    private readonly byId;
    private readonly byIdempotency;
    private readonly claimed;
    private seq;
    private deniedSubjects;
    private grantedScopes;
    private revisionLookup;
    private proofSecrets;
    private now;
    private approvalMaxAgeMs;
    private readonly consumedProofs;
    constructor(capabilities: ProjectCapabilities);
    denySubject(subjectId: string): void;
    grantScopes(scopes: readonly MachineScope[]): void;
    setRevisionLookup(lookup: ResourceRevisionLookup): void;
    setApprovalProofSecrets(secrets: readonly string[]): void;
    setClock(now: () => number): void;
    setApprovalMaxAgeMs(ms: number): void;
    /** First caller to apply this operation wins; concurrent/replay callers must not mutate again. */
    tryClaim(operationId: string): boolean;
    get(operationId: string): OperationReceipt | undefined;
    /** Newest accepted receipt, if any. Package 0.1.1 helper; not a wire change. */
    latest(): OperationReceipt | undefined;
    requestOf(operationId: string): OperationRequest | undefined;
    decide(req: OperationRequest): IdempotencyDecision;
    accept(req: OperationRequest, opts?: {
        subjectId?: string;
    }): OperationReceipt | {
        error: ProjectError;
        http: number;
    };
    complete(operationId: string, status: OperationStatus, extra?: Partial<OperationReceipt>): OperationReceipt;
    advance(operationId: string): OperationReceipt;
    poll(operationId: string): OperationReceipt | {
        error: ProjectError;
        http: number;
    };
    isTerminal(operationId: string): boolean;
    private idemKey;
    /**
     * Draft and publish compare both revision and expectedRevision to the target locale head.
     * Approval already has to match request.revision, so it binds that same head.
     * The target-locale head is not the source article head. Identical idempotency replays and
     * same-key payload conflicts skip this check so the receipt rules stay ahead of CAS.
     * Get stays a read: missing locale is not_found; expectedRevision uses the generic CAS below.
     */
    private translationLocaleRevision;
    /**
     * When the adapter's revision lookup knows `{ type: "article", id }`, draft and publish
     * must name that source head. Undefined means this package cannot see the row; the site
     * adapter must still refuse a stale sourceArticleRevision. See SOURCE_ARTICLE_REVISION_CAS.
     * Get does not CAS the live source head: readback confirms the revision stored on the translation.
     */
    private sourceArticleHead;
    private precheck;
}
