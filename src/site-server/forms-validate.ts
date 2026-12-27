export type FieldErrorCode =
  | 'REQUIRED'
  | 'EMAIL_INVALID'
  | 'PHONE_INVALID'
  | 'URL_INVALID'
  | 'TOO_SHORT'
  | 'TOO_LONG'
  | 'INVALID'
  | 'OPTION_INVALID';

export interface FieldSpec {
  name: string;
  type:
    | 'text'
    | 'email'
    | 'tel'
    | 'url'
    | 'textarea'
    | 'select'
    | 'checkbox'
    | 'radio'
    | 'date'
    | 'date-range';
  required?: boolean;
  min?: number;
  max?: number;
  pattern?: string;
  options?: string[];
  labelKey?: string;
  placeholderKey?: string;
  rows?: number;
}

export interface FormSpec {
  fields: FieldSpec[];
  honeypot?: string;
  consentRequired?: boolean;
  submitLabelKey?: string;
  successKey?: string;
}

export interface ValidationResult {
  ok: boolean;
  normalized?: Record<string, unknown>;
  fieldErrors?: Record<string, FieldErrorCode>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/i;
const PHONE_PATTERN = /^\+?[\d\s\-()]{7,20}$/;
const URL_PATTERN = /^https?:\/\/[^\s]+$/i;

function isEmpty(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string' && value.trim().length === 0) return true;
  return false;
}

export function isHoneypotTriggered(data: Record<string, unknown>, honeypotField?: string): boolean {
  if (!honeypotField) return false;
  const val = data[honeypotField];
  return typeof val === 'string' && val.trim().length > 0;
}

export function validateFormData(data: Record<string, unknown>, spec: FormSpec): ValidationResult {
  if (isHoneypotTriggered(data, spec.honeypot)) {
    return { ok: true };
  }

  const fieldErrors: Record<string, FieldErrorCode> = {};
  const normalized: Record<string, unknown> = {};

  for (const field of spec.fields) {
    const raw = data[field.name];
    const value = typeof raw === 'string' ? raw.trim() : raw;

    if (field.required && isEmpty(value)) {
      fieldErrors[field.name] = 'REQUIRED';
      continue;
    }

    if (isEmpty(value)) {
      normalized[field.name] = value ?? null;
      continue;
    }

    const strValue = String(value);

    switch (field.type) {
      case 'email':
        normalized[field.name] = strValue.toLowerCase();
        if (!EMAIL_PATTERN.test(strValue)) fieldErrors[field.name] = 'EMAIL_INVALID';
        break;
      case 'tel':
        normalized[field.name] = strValue;
        if (!PHONE_PATTERN.test(strValue)) fieldErrors[field.name] = 'PHONE_INVALID';
        break;
      case 'url':
        normalized[field.name] = strValue;
        if (!URL_PATTERN.test(strValue)) fieldErrors[field.name] = 'URL_INVALID';
        break;
      case 'select':
      case 'radio':
        normalized[field.name] = strValue;
        if (field.options?.length && !field.options.includes(strValue)) {
          fieldErrors[field.name] = 'OPTION_INVALID';
        }
        break;
      case 'checkbox':
        normalized[field.name] = value === true || value === 'true' || value === '1' || value === 1;
        break;
      case 'date':
      case 'date-range': {
        normalized[field.name] = strValue;
        const datePattern = /^\d{4}-\d{2}-\d{2}$/;
        const parts = strValue.includes(' - ') ? strValue.split(' - ').map((s) => s.trim()) : [strValue];
        if (!parts.every((p) => datePattern.test(p))) fieldErrors[field.name] = 'INVALID';
        break;
      }
      default:
        normalized[field.name] = strValue;
        break;
    }

    if (fieldErrors[field.name]) continue;

    if (typeof value === 'string') {
      if (field.min !== undefined && strValue.length < field.min) {
        fieldErrors[field.name] = 'TOO_SHORT';
        continue;
      }
      if (field.max !== undefined && strValue.length > field.max) {
        fieldErrors[field.name] = 'TOO_LONG';
        continue;
      }
    }

    if (field.pattern) {
      try {
        if (!new RegExp(field.pattern).test(strValue)) {
          fieldErrors[field.name] = 'INVALID';
        }
      } catch {
        fieldErrors[field.name] = 'INVALID';
      }
    }
  }

  if (spec.consentRequired) {
    const consent = data.consent;
    if (consent !== true && consent !== 'true') {
      fieldErrors.consent = 'REQUIRED';
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  return { ok: true, normalized };
}
