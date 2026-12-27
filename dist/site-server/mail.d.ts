import type { MailOptions, MailResult, MailSendOptions } from '../contracts/mail';
export interface MailSender {
    send(options: MailOptions, sendOptions?: MailSendOptions): Promise<MailResult>;
}
/** HTTP adapter that talks to the existing MailProxy / mail HTTP API. Sites never see Mautic. */
export declare class HttpMailSender implements MailSender {
    private readonly env;
    private readonly fetchImpl?;
    constructor(env?: Record<string, string | undefined>, fetchImpl?: typeof fetch | undefined);
    send(options: MailOptions, sendOptions?: MailSendOptions): Promise<MailResult>;
}
/** Drop-in for webs `MailProxy` static helpers. */
export declare class MailProxy {
    static sender: MailSender;
    static sendMail(options: MailOptions, sendOptions?: MailSendOptions): Promise<MailResult>;
    static sendAccountMail(options: MailOptions, sendOptions?: MailSendOptions & {
        context?: 'account-verification' | 'account-password-reset' | 'account';
    }): Promise<MailResult>;
}
