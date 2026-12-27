import { RecognizedRoles, type JwtPayload } from '../contracts/auth';
export declare function validateApiKey(key: string | null, expectedKey: string): boolean;
export declare function signJWT(payload: Omit<JwtPayload, 'iat' | 'exp'>, secret: string, expiresIn?: string): Promise<string>;
export interface VerifyJWTOptions {
    issuer?: string;
    audience?: string;
}
export declare function verifyJWT(token: string, secret: string, options?: VerifyJWTOptions): Promise<JwtPayload | null>;
export declare function getRateLimitKey(ip: string, endpoint: string): string;
export declare const Permissions: {
    readonly canRead: (role: string) => boolean;
    readonly canWrite: (role: string) => boolean;
    readonly canDelete: (role: string) => role is "admin" | "super_admin";
    readonly canManage: (role: string) => role is "admin" | "super_admin";
};
export { RecognizedRoles };
