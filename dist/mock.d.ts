import { type ApprovalBinding, type OperationReceipt, type ProjectCapabilities, type ProjectMachineTransport, type Revision } from "./contract";
import { InMemoryOperationStore } from "./store";
export type MockArticle = {
    id: string;
    title: string;
    body: string;
    status: "draft" | "published";
    revision: Revision;
    publicUrl?: string;
};
/** Target-locale copy. `draft` never carries publicUrl; only publish sets it. */
export type MockArticleTranslation = {
    articleId: string;
    sourceLocale: string;
    targetLocale: string;
    /** Opaque source article revision this translation was written from. */
    sourceArticleRevision: string;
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
    readonly translations: Map<string, MockArticleTranslation>;
    seedArticle(article: MockArticle): void;
    seedTranslation(translation: MockArticleTranslation): void;
    runAccepted(operationId: string): OperationReceipt;
};
export declare function studioDiscoverCapabilities(overrides?: Partial<ProjectCapabilities>): ProjectCapabilities;
export declare function websWriteCapabilities(overrides?: Partial<ProjectCapabilities>): ProjectCapabilities;
export declare function fixtureApproval(partial?: Partial<ApprovalBinding>): ApprovalBinding;
export declare function createMockProjectMachine(capabilities?: ProjectCapabilities): MockProjectMachine;
export declare function runEditorialWriteSequence(machine: MockProjectMachine, opts?: {
    articleId?: string;
    approval?: ApprovalBinding;
}): Promise<{
    article: MockArticle;
    receipts: OperationReceipt[];
}>;
