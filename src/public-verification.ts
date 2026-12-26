import {
  type PublicVerifyPolicy,
  type PublicVerifySitePolicy,
  DEFAULT_PUBLIC_VERIFY_HOSTS,
  DEFAULT_PUBLIC_VERIFY_POLICY,
  assessPublicArticleTranslation,
  isAllowedPublicVerifyUrl,
  parsePublicVerifySitePolicy,
  resolvePublicTranslationVerifyUrl,
  urlMatchesParsedSite,
} from "./contract";

export async function fetchAnonymousPublicArticle(
	url: string,
	opts?: {
		fetch?: typeof fetch;
		policy?: Partial<PublicVerifyPolicy>;
		site?: PublicVerifySitePolicy;
	},
): Promise<{ ok: boolean; status?: number; json?: Record<string, unknown>; reason?: string }> {
	const policy: PublicVerifyPolicy = { ...DEFAULT_PUBLIC_VERIFY_POLICY, ...opts?.policy };
	if (opts?.site) {
		const parsed = parsePublicVerifySitePolicy(opts.site);
		if (!parsed) return { ok: false, reason: "site_policy_invalid" };
		let target: URL;
		try {
			target = new URL(url);
		} catch {
			return { ok: false, reason: "host_not_allowlisted" };
		}
		if (!urlMatchesParsedSite(target, parsed)) return { ok: false, reason: "host_not_allowlisted" };
	} else if (!isAllowedPublicVerifyUrl(url, policy.allowHosts)) {
		return { ok: false, reason: "host_not_allowlisted" };
	}
	const fetchImpl = opts?.fetch ?? fetch;
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), policy.timeoutMs);
	try {
		const res = await fetchImpl(url, {
			method: "GET",
			redirect: "error",
			headers: { accept: "application/json" },
			signal: controller.signal,
		});
		if (res.type === "opaqueredirect" || (res.status >= 300 && res.status < 400)) {
			await res.body?.cancel().catch(() => undefined);
			return { ok: false, status: res.status, reason: "redirect_denied" };
		}
		const buf = await res.arrayBuffer();
		if (buf.byteLength > policy.maxBytes) return { ok: false, status: res.status, reason: "response_too_large" };
		if (!res.ok) return { ok: false, status: res.status, reason: "http_not_ok" };
		const text = new TextDecoder().decode(buf);
		let json: Record<string, unknown>;
		try {
			json = JSON.parse(text) as Record<string, unknown>;
		} catch {
			return { ok: false, status: res.status, reason: "not_json" };
		}
		return { ok: true, status: res.status, json };
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		if (/abort/i.test(message)) return { ok: false, reason: "timeout" };
		if (/redirect/i.test(message)) return { ok: false, reason: "redirect_denied" };
		return { ok: false, reason: "fetch_failed" };
	} finally {
		clearTimeout(timer);
	}
}

/**
 * Keys that must never appear on an anonymous public article body.
 * Matched case-insensitively at the top level only, so article copy can contain the words.
 */
export async function verifyPublicArticleTranslation(input: {
	readonly publicBaseUrl?: string;
	readonly articleId: string;
	readonly targetLocale: string;
	readonly sourceLocale?: string;
	readonly revision: string;
	readonly sourceArticleRevision?: string;
	readonly fetch?: typeof fetch;
	readonly policy?: Partial<PublicVerifyPolicy>;
	/** Per-site origin and exact hosts. Replaces the default allowlist for this call. */
	readonly site?: PublicVerifySitePolicy;
}): Promise<
	| {
			readonly ok: true;
			readonly url: string;
			readonly locale: string;
			readonly revision: string;
			readonly articleId: string;
			readonly sourceArticleRevision: string;
	  }
	| { readonly ok: false; readonly url?: string; readonly reason: string }
> {
	const resolved = resolvePublicTranslationVerifyUrl({
		publicBaseUrl: input.publicBaseUrl,
		articleId: input.articleId,
		targetLocale: input.targetLocale,
		allowHosts: input.policy?.allowHosts,
		site: input.site,
	});
	if (!resolved.ok) return resolved;
	const fetched = await fetchAnonymousPublicArticle(resolved.url, {
		fetch: input.fetch,
		policy: input.policy,
		site: input.site,
	});
	if (!fetched.ok || !fetched.json) {
		return { ok: false, url: resolved.url, reason: fetched.reason ?? "public_get_failed" };
	}
	const assessed = assessPublicArticleTranslation({
		json: fetched.json,
		articleId: input.articleId,
		targetLocale: input.targetLocale,
		sourceLocale: input.sourceLocale,
		revision: input.revision,
		sourceArticleRevision: input.sourceArticleRevision,
		site: input.site,
		canonicalOrigin: input.site?.canonicalOrigin,
		articleHtmlPath: input.site?.articleHtmlPath,
	});
	if (!assessed.ok) return { ok: false, url: resolved.url, reason: assessed.reason };
	return {
		ok: true,
		url: resolved.url,
		locale: assessed.locale,
		revision: assessed.revision,
		articleId: assessed.articleId,
		sourceArticleRevision: assessed.sourceArticleRevision,
	};
}
