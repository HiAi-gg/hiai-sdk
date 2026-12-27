export type FieldErrorCode = 'REQUIRED' | 'EMAIL_INVALID' | 'PHONE_INVALID' | 'URL_INVALID' | 'TOO_SHORT' | 'TOO_LONG' | 'INVALID' | 'OPTION_INVALID';
export interface FieldSpec {
    name: string;
    type: 'text' | 'email' | 'tel' | 'url' | 'textarea' | 'select' | 'checkbox' | 'radio' | 'date' | 'date-range';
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
export declare function isHoneypotTriggered(data: Record<string, unknown>, honeypotField?: string): boolean;
export declare function validateFormData(data: Record<string, unknown>, spec: FormSpec): ValidationResult;
