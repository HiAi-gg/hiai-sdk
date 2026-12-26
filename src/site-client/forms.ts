import {
  FORMS_API_PREFIX,
  type FormSubmissionRequest,
  type FormSubmissionResult,
} from '../contracts/forms';

export interface FormsFetchOptions {
  apiBase: string;
  fetch?: typeof fetch;
}

function extractUtm(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const utm: Record<string, string> = {};
  for (const [key, value] of params) {
    if (key.startsWith('utm_')) utm[key] = value;
  }
  return utm;
}

function normalizeBase(apiBase: string): string {
  return apiBase.replace(/\/+$/, '');
}

export async function submitForm(
  req: FormSubmissionRequest,
  opts: FormsFetchOptions,
): Promise<FormSubmissionResult> {
  const fetchImpl = opts.fetch ?? globalThis.fetch;
  const meta = {
    sourceUrl: typeof window !== 'undefined' ? window.location.href : '',
    referrer: typeof document !== 'undefined' ? document.referrer : '',
    utm: extractUtm(),
    ...req.meta,
  };

  try {
    const res = await fetchImpl(`${normalizeBase(opts.apiBase)}${FORMS_API_PREFIX}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        siteSlug: req.siteSlug,
        formType: req.formType,
        variant: req.variant || 'default',
        lang: req.lang || 'en',
        data: req.data,
        meta,
      }),
    });

    const json = (await res.json()) as FormSubmissionResult & {
      success?: boolean;
      error?: string;
      code?: string;
      fieldErrors?: Record<string, string>;
      requestId?: string | number;
      requestRef?: string;
    };

    if (res.ok && json.success) {
      return { success: true, requestId: json.requestId ?? 0, requestRef: json.requestRef ?? '' };
    }

    return {
      success: false,
      error: json.error || 'Submission failed',
      code: json.code || 'UNKNOWN',
      fieldErrors: json.fieldErrors,
    };
  } catch {
    return { success: false, error: 'Network error. Please try again.', code: 'NETWORK' };
  }
}

export async function getFormSchema(
  opts: FormsFetchOptions & { siteSlug: string; formType: string; variant?: string },
): Promise<{ spec: unknown } | FormSubmissionResult> {
  const fetchImpl = opts.fetch ?? globalThis.fetch;
  const params = new URLSearchParams({
    siteSlug: opts.siteSlug,
    formType: opts.formType,
    variant: opts.variant || 'default',
  });
  try {
    const res = await fetchImpl(
      `${normalizeBase(opts.apiBase)}${FORMS_API_PREFIX}/schema?${params.toString()}`,
    );
    if (!res.ok) {
      const json = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
      return {
        success: false,
        error: json.error || 'Failed to load schema',
        code: json.code || 'UNKNOWN',
      };
    }
    return (await res.json()) as { spec: unknown };
  } catch {
    return { success: false, error: 'Network error. Please try again.', code: 'NETWORK' };
  }
}
