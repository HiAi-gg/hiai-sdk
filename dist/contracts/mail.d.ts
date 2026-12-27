export interface MailOptions {
    from: string;
    to: string;
    subject: string;
    html: string;
    text?: string;
}
export type MailFailureReason = 'not_configured' | 'http_error' | 'network_error';
export interface MailResult {
    success: boolean;
    reason?: MailFailureReason;
    error?: string;
    status?: number;
    statusText?: string;
}
export interface MailSendOptions {
    requireMailConfig?: boolean;
    idempotencyKey?: string;
    context?: string;
}
export declare const MAIL_ENV_KEYS: {
    readonly apiUrl: "MAIL_API_URL";
    readonly apiKey: "MAIL_API_KEY";
    readonly timeoutMs: "MAIL_API_TIMEOUT_MS";
};
