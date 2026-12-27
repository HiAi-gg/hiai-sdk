import { describe, expect, it, mock } from 'bun:test';
import { HttpMailSender } from './mail';

describe('HttpMailSender', () => {
  it('returns not_configured when env is empty', async () => {
    const sender = new HttpMailSender({});
    const result = await sender.send({
      from: 'a@x',
      to: 'b@x',
      subject: 'hi',
      html: '<p>hi</p>',
    });
    expect(result.success).toBe(false);
    expect(result.reason).toBe('not_configured');
  });

  it('POSTs /mail/send with bearer token', async () => {
    const fetchMock = mock(async (url: string, init?: RequestInit) => {
      expect(url).toBe('http://mail.localhost/mail/send');
      expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer k');
      return new Response('ok', { status: 200 });
    }) as unknown as typeof fetch;
    const sender = new HttpMailSender(
      { MAIL_API_URL: 'http://mail.localhost', MAIL_API_KEY: 'k' },
      fetchMock,
    );
    const result = await sender.send({
      from: 'a@x',
      to: 'b@x',
      subject: 'hi',
      html: '<p>hi</p>',
    });
    expect(result.success).toBe(true);
  });
});
