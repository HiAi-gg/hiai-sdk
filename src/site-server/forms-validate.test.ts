import { describe, expect, it } from 'bun:test';
import { isHoneypotTriggered, validateFormData, type FormSpec } from './forms-validate';

const contactSpec: FormSpec = {
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'message', type: 'textarea', required: true, min: 3 },
  ],
  honeypot: 'website',
};

describe('validateFormData', () => {
  it('normalizes a valid contact payload', () => {
    const result = validateFormData(
      { name: ' Alex ', email: 'Alex@Example.com', message: 'Hello there' },
      contactSpec,
    );
    expect(result.ok).toBe(true);
    expect(result.normalized?.email).toBe('alex@example.com');
    expect(result.normalized?.name).toBe('Alex');
  });

  it('returns field errors', () => {
    const result = validateFormData({ name: '', email: 'nope', message: 'hi' }, contactSpec);
    expect(result.ok).toBe(false);
    expect(result.fieldErrors?.name).toBe('REQUIRED');
    expect(result.fieldErrors?.email).toBe('EMAIL_INVALID');
    expect(result.fieldErrors?.message).toBe('TOO_SHORT');
  });

  it('treats filled honeypot as silent ok', () => {
    expect(isHoneypotTriggered({ website: 'http://spam' }, 'website')).toBe(true);
    const result = validateFormData({ website: 'http://spam', name: 'x' }, contactSpec);
    expect(result.ok).toBe(true);
    expect(result.normalized).toBeUndefined();
  });
});
