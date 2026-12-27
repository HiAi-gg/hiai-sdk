import { z } from 'zod';
export declare const RecognizedRoles: readonly ["viewer", "editor", "admin", "user", "guest", "super_admin"];
export declare const JwtRoleSchema: z.ZodEnum<{
    viewer: "viewer";
    editor: "editor";
    admin: "admin";
    user: "user";
    guest: "guest";
    super_admin: "super_admin";
}>;
export declare const JwtPayloadSchema: z.ZodObject<{
    sub: z.ZodString;
    email: z.ZodString;
    role: z.ZodEnum<{
        viewer: "viewer";
        editor: "editor";
        admin: "admin";
        user: "user";
        guest: "guest";
        super_admin: "super_admin";
    }>;
    iat: z.ZodNumber;
    exp: z.ZodNumber;
}, z.core.$strict>;
export type JwtPayload = z.infer<typeof JwtPayloadSchema>;
export declare function isRecognizedRole(role: unknown): role is JwtPayload['role'];
export declare function isNumericJwtSub(sub: string): boolean;
export interface SignInEmailPayload {
    email: string;
    password: string;
}
export interface SignUpEmailPayload {
    email: string;
    password: string;
    name?: string;
}
export interface AuthSessionUser {
    id: string;
    email?: string | null;
    name?: string | null;
}
export { z };
