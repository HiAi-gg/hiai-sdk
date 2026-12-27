import { type FormSubmissionRequest, type FormSubmissionResult } from '../contracts/forms';
export interface FormsFetchOptions {
    apiBase: string;
    fetch?: typeof fetch;
}
export declare function submitForm(req: FormSubmissionRequest, opts: FormsFetchOptions): Promise<FormSubmissionResult>;
export declare function getFormSchema(opts: FormsFetchOptions & {
    siteSlug: string;
    formType: string;
    variant?: string;
}): Promise<{
    spec: unknown;
} | FormSubmissionResult>;
