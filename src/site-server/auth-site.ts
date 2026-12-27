export interface SiteAuthSchema {
  user: unknown;
  session: unknown;
  account: unknown;
  verification: unknown;
}

export interface CreateSiteAuthOptions {
  /** Drizzle database from the host-stack `app_<slug>` DB. */
  db: unknown;
  schema: SiteAuthSchema;
  secret: string;
  baseURL: string;
  trustedOrigins: string[];
  /** Optional Better Auth cookie/advanced flags. HTTP localhost + HTTPS LAN need Secure=false. */
  advanced?: {
    useSecureCookies?: boolean;
    defaultCookieAttributes?: {
      sameSite?: "lax" | "strict" | "none";
      secure?: boolean;
      httpOnly?: boolean;
      path?: string;
    };
  };
}

/**
 * Own-API Better Auth factory (own-api). Platform-client sites use
 * `createWebsClient().auth` against the central webs `/api/auth` instead.
 * Peers: `better-auth`, `drizzle-orm`.
 */
export async function createSiteAuth(opts: CreateSiteAuthOptions) {
  const secret = opts.secret?.trim();
  if (!secret) throw new Error('BETTER_AUTH_SECRET is not set');
  if (!opts.baseURL) throw new Error('BETTER_AUTH_URL / baseURL is not set');

  const { betterAuth } = await import('better-auth');
  const { drizzleAdapter } = await import('better-auth/adapters/drizzle');

  return betterAuth({
    secret,
    baseURL: opts.baseURL,
    trustedOrigins: opts.trustedOrigins,
    ...(opts.advanced ? { advanced: opts.advanced } : {}),
    database: drizzleAdapter(opts.db as never, {
      provider: 'pg',
      schema: {
        user: opts.schema.user as never,
        session: opts.schema.session as never,
        account: opts.schema.account as never,
        verification: opts.schema.verification as never,
      },
    }),
    emailAndPassword: { enabled: true },
  });
}
