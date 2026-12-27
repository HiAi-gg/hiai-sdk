/**
 * Domain verification contracts.
 * Tracks ownership, DNS, route, TLS, and project check as separate stages.
 * Never serializes provider secrets, tokens, or internal/private IP addresses.
 */
import { z } from 'zod';
export declare const DOMAIN_STAGES: readonly ["ownership", "dns", "route", "tls", "project_check"];
export declare const DomainStageSchema: z.ZodEnum<{
    tls: "tls";
    ownership: "ownership";
    dns: "dns";
    route: "route";
    project_check: "project_check";
}>;
export type DomainStage = z.infer<typeof DomainStageSchema>;
export declare const DOMAIN_STAGE_STATUSES: readonly ["pending", "in_progress", "verified", "failed", "unlinked"];
export declare const DomainStageStatusSchema: z.ZodEnum<{
    failed: "failed";
    pending: "pending";
    in_progress: "in_progress";
    verified: "verified";
    unlinked: "unlinked";
}>;
export type DomainStageStatus = z.infer<typeof DomainStageStatusSchema>;
export declare const DomainStageDetailSchema: z.ZodObject<{
    status: z.ZodEnum<{
        failed: "failed";
        pending: "pending";
        in_progress: "in_progress";
        verified: "verified";
        unlinked: "unlinked";
    }>;
    checkedAt: z.ZodOptional<z.ZodString>;
    message: z.ZodOptional<z.ZodString>;
    retryable: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export type DomainStageDetail = z.infer<typeof DomainStageDetailSchema>;
export declare const SuggestedDnsRecordSchema: z.ZodObject<{
    type: z.ZodEnum<{
        A: "A";
        TXT: "TXT";
        AAAA: "AAAA";
        CNAME: "CNAME";
    }>;
    host: z.ZodString;
    value: z.ZodString;
    purpose: z.ZodEnum<{
        ownership: "ownership";
        root: "root";
        www: "www";
    }>;
}, z.core.$strip>;
export type SuggestedDnsRecord = z.infer<typeof SuggestedDnsRecordSchema>;
export declare const DomainVerificationStateSchema: z.ZodObject<{
    domain: z.ZodString;
    siteId: z.ZodString;
    projectId: z.ZodString;
    status: z.ZodEnum<{
        failed: "failed";
        pending: "pending";
        in_progress: "in_progress";
        verified: "verified";
        unlinked: "unlinked";
    }>;
    stages: z.ZodObject<{
        ownership: z.ZodObject<{
            status: z.ZodEnum<{
                failed: "failed";
                pending: "pending";
                in_progress: "in_progress";
                verified: "verified";
                unlinked: "unlinked";
            }>;
            checkedAt: z.ZodOptional<z.ZodString>;
            message: z.ZodOptional<z.ZodString>;
            retryable: z.ZodOptional<z.ZodBoolean>;
        }, z.core.$strip>;
        dns: z.ZodObject<{
            status: z.ZodEnum<{
                failed: "failed";
                pending: "pending";
                in_progress: "in_progress";
                verified: "verified";
                unlinked: "unlinked";
            }>;
            checkedAt: z.ZodOptional<z.ZodString>;
            message: z.ZodOptional<z.ZodString>;
            retryable: z.ZodOptional<z.ZodBoolean>;
        }, z.core.$strip>;
        route: z.ZodObject<{
            status: z.ZodEnum<{
                failed: "failed";
                pending: "pending";
                in_progress: "in_progress";
                verified: "verified";
                unlinked: "unlinked";
            }>;
            checkedAt: z.ZodOptional<z.ZodString>;
            message: z.ZodOptional<z.ZodString>;
            retryable: z.ZodOptional<z.ZodBoolean>;
        }, z.core.$strip>;
        tls: z.ZodObject<{
            status: z.ZodEnum<{
                failed: "failed";
                pending: "pending";
                in_progress: "in_progress";
                verified: "verified";
                unlinked: "unlinked";
            }>;
            checkedAt: z.ZodOptional<z.ZodString>;
            message: z.ZodOptional<z.ZodString>;
            retryable: z.ZodOptional<z.ZodBoolean>;
        }, z.core.$strip>;
        project_check: z.ZodObject<{
            status: z.ZodEnum<{
                failed: "failed";
                pending: "pending";
                in_progress: "in_progress";
                verified: "verified";
                unlinked: "unlinked";
            }>;
            checkedAt: z.ZodOptional<z.ZodString>;
            message: z.ZodOptional<z.ZodString>;
            retryable: z.ZodOptional<z.ZodBoolean>;
        }, z.core.$strip>;
    }, z.core.$strip>;
    failedStage: z.ZodOptional<z.ZodNullable<z.ZodEnum<{
        tls: "tls";
        ownership: "ownership";
        dns: "dns";
        route: "route";
        project_check: "project_check";
    }>>>;
    retryable: z.ZodBoolean;
    checkedAt: z.ZodString;
    operationId: z.ZodString;
    suggestedDnsRecords: z.ZodDefault<z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<{
            A: "A";
            TXT: "TXT";
            AAAA: "AAAA";
            CNAME: "CNAME";
        }>;
        host: z.ZodString;
        value: z.ZodString;
        purpose: z.ZodEnum<{
            ownership: "ownership";
            root: "root";
            www: "www";
        }>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export type DomainVerificationState = z.infer<typeof DomainVerificationStateSchema>;
/**
 * Strips any accidental provider secret, token, or private/RFC1918 IP fields
 * before returning domain verification state to Studio or client consumers.
 */
export declare function sanitizeDomainVerification(raw: Record<string, unknown>): DomainVerificationState;
