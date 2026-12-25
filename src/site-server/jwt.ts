import { timingSafeEqual } from 'node:crypto';
import { SignJWT, jwtVerify, type JWTVerifyOptions } from 'jose';
import {
  JwtPayloadSchema,
  RecognizedRoles,
  type JwtPayload,
} from '../contracts/auth';

export function validateApiKey(key: string | null, expectedKey: string): boolean {
  if (!key || !expectedKey) return false;
  if (key.length !== expectedKey.length) return false;
  return timingSafeEqual(Buffer.from(key), Buffer.from(expectedKey));
}

export async function signJWT(
  payload: Omit<JwtPayload, 'iat' | 'exp'>,
  secret: string,
  expiresIn: string = '1h',
): Promise<string> {
  const secretKey = new TextEncoder().encode(secret);
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secretKey);
}

export interface VerifyJWTOptions {
  issuer?: string;
  audience?: string;
}

let warnedAboutMissingJwtClaims = false;

export async function verifyJWT(
  token: string,
  secret: string,
  options?: VerifyJWTOptions,
): Promise<JwtPayload | null> {
  try {
    const secretKey = new TextEncoder().encode(secret);
    const verifyOptions: JWTVerifyOptions = { algorithms: ['HS256'] };
    const issuer = options?.issuer?.trim();
    const audience = options?.audience?.trim();

    if (issuer) verifyOptions.issuer = issuer;
    if (audience) verifyOptions.audience = audience;

    if (!issuer && !audience && !warnedAboutMissingJwtClaims) {
      warnedAboutMissingJwtClaims = true;
      console.warn(
        '[auth] verifyJWT called without issuer/audience validation. ' +
          'Set JWT_ISSUER and JWT_AUDIENCE to enable strict iss/aud claim validation.',
      );
    }

    const { payload } = await jwtVerify(token, secretKey, verifyOptions);
    return JwtPayloadSchema.parse({
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      iat: payload.iat,
      exp: payload.exp,
    });
  } catch {
    return null;
  }
}

export function getRateLimitKey(ip: string, endpoint: string): string {
  return `ratelimit:${ip}:${endpoint}`;
}

export const Permissions = {
  canRead: (role: string) =>
    ['admin', 'user', 'guest', 'super_admin', 'viewer', 'editor'].includes(role),
  canWrite: (role: string) => ['admin', 'user', 'super_admin', 'editor'].includes(role),
  canDelete: (role: string) => role === 'admin' || role === 'super_admin',
  canManage: (role: string) => role === 'admin' || role === 'super_admin',
} as const;

export { RecognizedRoles };
