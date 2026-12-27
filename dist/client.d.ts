import { type ProjectMachineTransport, type ClientPollOutcome } from "./contract";
export { fetchAnonymousPublicArticle, verifyPublicArticleTranslation } from "./public-verification";
export type { ProjectMachineRequestOptions } from "./contract";
export type ProjectMachineClientOptions = {
    readonly baseUrl: string;
    /** Opaque service credential. Callers pass a secretRef-resolved value; never log it. */
    readonly credential?: string;
    readonly fetch?: typeof fetch;
    /** Per-request timeout. Defaults to 10 seconds. */
    readonly timeoutMs?: number;
};
export type ProjectMachineClientErrorKind = "network" | "timeout" | "aborted" | "invalid_response" | "version_mismatch" | "http";
export declare class ProjectMachineClientError extends Error {
    readonly kind: ProjectMachineClientErrorKind;
    readonly httpStatus?: number | undefined;
    readonly name = "ProjectMachineClientError";
    constructor(kind: ProjectMachineClientErrorKind, message: string, httpStatus?: number | undefined);
}
export declare function createProjectMachineClient(opts: ProjectMachineClientOptions): ProjectMachineTransport;
export declare function pollUntilTerminal(transport: Pick<ProjectMachineTransport, "poll">, operationId: string, opts?: {
    timeoutMs?: number;
    intervalMs?: number;
    now?: () => number;
    sleep?: (ms: number) => Promise<void>;
    signal?: AbortSignal;
}): Promise<ClientPollOutcome>;
