import type { MailOptions, MailResult, MailSendOptions } from '../contracts/mail';

export interface MailSender {
  send(options: MailOptions, sendOptions?: MailSendOptions): Promise<MailResult>;
}

const DEFAULT_MAIL_TIMEOUT_MS = 7_000;

function resolveTimeout(rawTimeoutMs: string | undefined): number {
  const parsed = rawTimeoutMs ? Number.parseInt(rawTimeoutMs, 10) : NaN;
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_MAIL_TIMEOUT_MS;
  return parsed;
}

function resolveConfig(env: Record<string, string | undefined> = process.env as Record<string, string | undefined>) {
  return {
    apiUrl: env.MAIL_API_URL?.trim() || '',
    apiKey: env.MAIL_API_KEY?.trim() || '',
    timeoutMs: resolveTimeout(env.MAIL_API_TIMEOUT_MS?.trim()),
  };
}

function buildResultFromError(error: unknown): MailResult {
  const message = error instanceof Error ? error.message : String(error);
  return {
    success: false,
    reason: 'network_error',
    error: `Mail send failed: ${message}`,
  };
}

/** HTTP adapter that talks to the existing MailProxy / mail HTTP API. Sites never see Mautic. */
export class HttpMailSender implements MailSender {
  constructor(
    private readonly env: Record<string, string | undefined> = process.env as Record<string, string | undefined>,
    private readonly fetchImpl?: typeof fetch,
  ) {}

  async send(options: MailOptions, sendOptions: MailSendOptions = {}): Promise<MailResult> {
    const fetchImpl = this.fetchImpl ?? globalThis.fetch;
    const { apiUrl, apiKey, timeoutMs } = resolveConfig(this.env);
    const context = sendOptions.context ? `[${sendOptions.context}] ` : '';
    const requireMailConfig = sendOptions.requireMailConfig ?? false;

    if (!apiUrl || !apiKey) {
      console.warn(`${context}Mail API URL or API key is not configured. Email not sent.`);
      return {
        success: false,
        reason: 'not_configured',
        error: 'MAIL_API_URL and MAIL_API_KEY must be configured.',
      };
    }
    void requireMailConfig;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    };
    if (sendOptions.idempotencyKey) {
      headers['Idempotency-Key'] = sendOptions.idempotencyKey;
    }

    const requestBody = {
      from: options.from,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text || options.html.replace(/<[^>]*>/g, ''),
    };

    try {
      const response = await fetchImpl(`${apiUrl.replace(/\/+$/, '')}/mail/send`, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (!response.ok) {
        const status = response.status;
        const statusText = response.statusText;
        console.warn(`${context}Mail API request failed with ${status} ${statusText}`);
        return {
          success: false,
          reason: 'http_error',
          status,
          statusText,
          error: `Mail API responded with status ${status}: ${statusText}`,
        };
      }

      return { success: true };
    } catch (error) {
      console.warn(`${context}Mail API request failed:`, {
        error: error instanceof Error ? error.message : String(error),
      });
      return buildResultFromError(error);
    }
  }
}

/** Drop-in for webs `MailProxy` static helpers. */
export class MailProxy {
  static sender: MailSender = new HttpMailSender();

  static async sendMail(options: MailOptions, sendOptions: MailSendOptions = {}): Promise<MailResult> {
    return this.sender.send(options, sendOptions);
  }

  static async sendAccountMail(
    options: MailOptions,
    sendOptions: MailSendOptions & { context?: 'account-verification' | 'account-password-reset' | 'account' } = {},
  ): Promise<MailResult> {
    return this.sender.send(options, {
      ...sendOptions,
      context: sendOptions.context ?? 'account',
      requireMailConfig: true,
    });
  }
}
