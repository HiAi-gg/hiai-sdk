/** Public data only. Transport authentication and channel binding belong to the host. */
export type AssistantTurn = {
    id: string;
    text: string;
    attachments?: {
        id: string;
        type: "image" | "audio" | "document";
    }[];
    handoff?: {
        consent: true;
        language: string;
        summary: string;
    };
};
export type AssistantEvent = {
    version: 1;
    type: "chunk";
    id: string;
    text: string;
} | {
    version: 1;
    type: "receipt";
    id: string;
    status: "answered" | "human" | "resumed" | "cancelled" | "budget" | "unavailable" | "clarify";
    text?: string;
    sources?: string[];
    ticket?: string;
};
export type AssistantTransport = (turn: AssistantTurn, signal: AbortSignal) => AsyncIterable<AssistantEvent>;
export declare function createAssistantClient(transport: AssistantTransport): {
    send(turn: AssistantTurn, onChunk: (text: string) => void): Promise<{
        version: 1;
        type: "receipt";
        id: string;
        status: "answered" | "human" | "resumed" | "cancelled" | "budget" | "unavailable" | "clarify";
        text?: string;
        sources?: string[];
        ticket?: string;
    }>;
    cancel(id: string): void;
};
