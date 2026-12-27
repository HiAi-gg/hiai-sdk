import { z } from 'zod';

export const RecognizedRoles = [
  'viewer',
  'editor',
  'admin',
  'user',
  'guest',
  'super_admin',
] as const;

export const JwtRoleSchema = z.enum(RecognizedRoles);

const NumericJwtSubject = /^\d+$/;

export const JwtPayloadSchema = z
  .object({
    sub: z.string().trim().min(1),
    email: z.string().email(),
    role: JwtRoleSchema,
    iat: z.number().int().positive(),
    exp: z.number().int().positive(),
  })
  .strict();

export type JwtPayload = z.infer<typeof JwtPayloadSchema>;

export function isRecognizedRole(role: unknown): role is JwtPayload['role'] {
  return typeof role === 'string' && (RecognizedRoles as readonly string[]).includes(role);
}

export function isNumericJwtSub(sub: string): boolean {
  return NumericJwtSubject.test(sub.trim());
}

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
