import { describe, expect, test } from "bun:test";
import {
	DEFAULT_PUBLIC_VERIFY_HOSTS,
	assessPublicArticleTranslation,
	classifyDisallowedPublicRedirect,
	expectedPublicTranslationCanonical,
	fetchAnonymousPublicArticle,
	isAllowedPublicVerifyUrl,
	parsePublicVerifySitePolicy,
	resolvePublicTranslationVerifyUrl,
	resolvePublicVerifyUrl,
	verifyPublicArticleTranslation,
} from "./index";

const ARTICLE_ID = "gyokuro";
const TARGET = "ru";
const SOURCE = "en";
const EXAMPLE_SITE = "https://site.example.com";
const EXAMPLE_SUBPATH = "http://127.0.0.1/app";

function published(overrides: Record<string, unknown> = {}): Record<string, unknown> {
	return {
		id: ARTICLE_ID,
		locale: TARGET,
		revision: "rev-2",
		status: "published",
		sourceArticleRevision: "rev-9",
		title: "Gyokuro",
		content: "Public",
		canonical: `${EXAMPLE_SITE}/articles/${ARTICLE_ID}?lang=${TARGET}`,
		...overrides,
	};
}

function jsonFetch(
	body: unknown,
	status = 200,
	headers?: HeadersInit,
	seen?: { url: string; init?: RequestInit }[],
): typeof fetch {
	return (async (input: RequestInfo | URL, init?: RequestInit) => {
		const url = String(input);
		seen?.push({ url, init });
		if (seen && seen.length > 1) throw new Error(`followed redirect to ${url}`);
		return new Response(JSON.stringify(body), { status, headers });
	}) as unknown as typeof fetch;
}

describe("public verify site policy", () => {
	test("default allowlist stays local and brand hosts", () => {
		expect([...DEFAULT_PUBLIC_VERIFY_HOSTS]).toEqual([
			"127.0.0.1",
			"localhost",
		]);
		expect(isAllowedPublicVerifyUrl(`${EXAMPLE_SITE}/articles/${ARTICLE_ID}`)).toBe(false);
		expect(isAllowedPublicVerifyUrl("https://evil.example/ssrf")).toBe(false);
		expect(isAllowedPublicVerifyUrl("http://127.0.0.1:3018/articles/x")).toBe(true);
		expect(resolvePublicVerifyUrl("/articles/x", "http://127.0.0.1:3018")).toBe(
			"http://127.0.0.1:3018/articles/x",
		);
		expect(resolvePublicVerifyUrl("/api/public/articles/x", "http://127.0.0.1:3018")).toBe(
			"http://127.0.0.1:3018/api/public/articles/x",
		);
	});

	test("site.example.com verifies only when the caller supplies that origin", async () => {
		const seen: { url: string; init?: RequestInit }[] = [];
		const blocked = await verifyPublicArticleTranslation({
			publicBaseUrl: EXAMPLE_SITE,
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			sourceLocale: SOURCE,
			revision: "rev-2",
			sourceArticleRevision: "rev-9",
			fetch: jsonFetch(published(), 200, undefined, seen),
		});
		expect(blocked).toEqual({ ok: false, reason: "host_not_allowlisted" });
		expect(seen).toHaveLength(0);

		const verified = await verifyPublicArticleTranslation({
			site: { canonicalOrigin: EXAMPLE_SITE },
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			sourceLocale: SOURCE,
			revision: "rev-2",
			sourceArticleRevision: "rev-9",
			fetch: jsonFetch(published(), 200, undefined, seen),
		});
		expect(verified.ok).toBe(true);
		if (verified.ok) {
			expect(verified.url).toBe(`${EXAMPLE_SITE}/articles/${ARTICLE_ID}?lang=${TARGET}`);
			expect(verified.locale).toBe(TARGET);
			expect(verified.articleId).toBe(ARTICLE_ID);
		}
		expect(seen).toHaveLength(1);
		expect(seen[0]?.init?.redirect).toBe("error");
		expect(new Headers(seen[0]?.init?.headers).get("authorization")).toBeNull();
	});

	test("root-absolute /articles keeps a /app deployment base path", async () => {
		expect(resolvePublicVerifyUrl(`/articles/${ARTICLE_ID}?lang=${TARGET}`, EXAMPLE_SUBPATH)).toBe(
			`${EXAMPLE_SUBPATH}/articles/${ARTICLE_ID}?lang=${TARGET}`,
		);
		expect(resolvePublicVerifyUrl(`/articles/${ARTICLE_ID}?lang=${TARGET}`, `${EXAMPLE_SUBPATH}/`)).toBe(
			`${EXAMPLE_SUBPATH}/articles/${ARTICLE_ID}?lang=${TARGET}`,
		);
		expect(expectedPublicTranslationCanonical({
			canonicalOrigin: EXAMPLE_SUBPATH,
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
		})).toBe(`${EXAMPLE_SUBPATH}/articles/${ARTICLE_ID}?lang=${TARGET}`);

		const seen: { url: string }[] = [];
		const verified = await verifyPublicArticleTranslation({
			site: { canonicalOrigin: EXAMPLE_SUBPATH },
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			sourceLocale: SOURCE,
			revision: "rev-2",
			sourceArticleRevision: "rev-9",
			fetch: jsonFetch(
				published({ canonical: `${EXAMPLE_SUBPATH}/articles/${ARTICLE_ID}?lang=${TARGET}` }),
				200,
				undefined,
				seen,
			),
		});
		expect(verified.ok).toBe(true);
		if (verified.ok) expect(verified.url).toBe(`${EXAMPLE_SUBPATH}/articles/${ARTICLE_ID}?lang=${TARGET}`);
		expect(seen.map((call) => call.url)).toEqual([`${EXAMPLE_SUBPATH}/articles/${ARTICLE_ID}?lang=${TARGET}`]);

		const escaped = await fetchAnonymousPublicArticle(`http://127.0.0.1/articles/${ARTICLE_ID}`, {
			site: { canonicalOrigin: EXAMPLE_SUBPATH },
			fetch: jsonFetch(published()),
		});
		expect(escaped).toEqual({ ok: false, reason: "host_not_allowlisted" });
		const prefixedEvil = await fetchAnonymousPublicArticle(`http://127.0.0.1/app-evil/articles/${ARTICLE_ID}`, {
			site: { canonicalOrigin: EXAMPLE_SUBPATH },
			fetch: jsonFetch(published()),
		});
		expect(prefixedEvil).toEqual({ ok: false, reason: "host_not_allowlisted" });
	});

	test("canonical URL and target locale are both required under a site policy", () => {
		const site = { canonicalOrigin: EXAMPLE_SITE };
		const base = {
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			sourceLocale: SOURCE,
			revision: "rev-2",
			sourceArticleRevision: "rev-9",
			canonicalOrigin: site.canonicalOrigin,
		};
		expect(assessPublicArticleTranslation({ ...base, json: published() }).ok).toBe(true);
		expect(
			assessPublicArticleTranslation({
				...base,
				json: published({ canonical: `https://Site.Example.Com./articles/${ARTICLE_ID}?lang=${TARGET}` }),
			}).ok,
		).toBe(true);

		const wrongLocale = assessPublicArticleTranslation({
			...base,
			json: published({ locale: "pt" }),
		});
		expect(wrongLocale).toEqual({ ok: false, reason: "public_locale_mismatch" });

		const missing = assessPublicArticleTranslation({
			...base,
			json: published({ canonical: undefined }),
		});
		expect(missing).toEqual({ ok: false, reason: "public_canonical_missing" });

		const external = assessPublicArticleTranslation({
			...base,
			json: published({ canonical: `https://evil.example/articles/${ARTICLE_ID}?lang=${TARGET}` }),
		});
		expect(external).toEqual({ ok: false, reason: "public_canonical_mismatch" });

		const wrongLang = assessPublicArticleTranslation({
			...base,
			json: published({ canonical: `${EXAMPLE_SITE}/articles/${ARTICLE_ID}?lang=${SOURCE}` }),
		});
		expect(wrongLang).toEqual({ ok: false, reason: "public_canonical_mismatch" });

		const droppedBase = assessPublicArticleTranslation({
			...base,
			canonicalOrigin: EXAMPLE_SUBPATH,
			json: published({ canonical: `http://127.0.0.1/articles/${ARTICLE_ID}?lang=${TARGET}` }),
		});
		expect(droppedBase).toEqual({ ok: false, reason: "public_canonical_mismatch" });
	});

	test("site policy does not keep loopback or suffix hosts fetchable", async () => {
		const site = { canonicalOrigin: EXAMPLE_SITE, allowHosts: ["www.site.example.com"] };
		expect(parsePublicVerifySitePolicy(site)?.hosts).toEqual(["site.example.com", "www.site.example.com"]);

		const loopback = await fetchAnonymousPublicArticle("http://127.0.0.1/latest", {
			site,
			fetch: jsonFetch({}),
		});
		expect(loopback).toEqual({ ok: false, reason: "host_not_allowlisted" });

		const obfuscated = await fetchAnonymousPublicArticle("http://2130706433/latest", {
			site,
			fetch: jsonFetch({}),
		});
		expect(obfuscated).toEqual({ ok: false, reason: "host_not_allowlisted" });

		const downgrade = await fetchAnonymousPublicArticle(`http://site.example.com/articles/${ARTICLE_ID}`, {
			site,
			fetch: jsonFetch({}),
		});
		expect(downgrade).toEqual({ ok: false, reason: "host_not_allowlisted" });

		const suffix = await fetchAnonymousPublicArticle(`https://evil.site.example.com/articles/${ARTICLE_ID}`, {
			site,
			fetch: jsonFetch({}),
		});
		expect(suffix).toEqual({ ok: false, reason: "host_not_allowlisted" });

		const www = await fetchAnonymousPublicArticle(`https://www.site.example.com/articles/${ARTICLE_ID}`, {
			site,
			fetch: jsonFetch({ ok: true }),
		});
		expect(www.ok).toBe(true);

		const calls: { url: string }[] = [];
		const merged = await verifyPublicArticleTranslation({
			site,
			publicBaseUrl: "http://127.0.0.1:3018",
			policy: { allowHosts: ["127.0.0.1", "site.example.com"] },
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			revision: "rev-2",
			fetch: jsonFetch(published(), 200, undefined, calls),
		});
		expect(merged).toEqual({ ok: false, reason: "site_policy_invalid" });
		expect(calls).toHaveLength(0);

		expect(parsePublicVerifySitePolicy({ canonicalOrigin: EXAMPLE_SITE, allowHosts: ["*"] })).toBeNull();
		expect(parsePublicVerifySitePolicy({ canonicalOrigin: EXAMPLE_SITE, allowHosts: ["127.0.0.1"] })).toBeNull();
		expect(parsePublicVerifySitePolicy({ canonicalOrigin: "https://user:pass@site.example.com" })).toBeNull();
		expect(parsePublicVerifySitePolicy({ canonicalOrigin: "https://site.example.com@evil.example" })).toBeNull();
		expect(resolvePublicVerifyUrl("//evil.example/articles/x", EXAMPLE_SITE)).toBeNull();
		expect(resolvePublicVerifyUrl("file:///etc/passwd", EXAMPLE_SITE)).toBeNull();
		expect(resolvePublicVerifyUrl("javascript:alert(1)", EXAMPLE_SITE)).toBeNull();
	});

	test("external and loopback redirects are denied and not followed", async () => {
		const requestUrl = `${EXAMPLE_SITE}/articles/${ARTICLE_ID}?lang=${TARGET}`;
		const site = { canonicalOrigin: EXAMPLE_SITE };
		expect(classifyDisallowedPublicRedirect("https://evil.example/articles/x", requestUrl, { site })).toBe(
			"external",
		);
		expect(classifyDisallowedPublicRedirect("http://127.0.0.1/latest", requestUrl, { site })).toBe("loopback");
		expect(classifyDisallowedPublicRedirect("http://2130706433/latest", requestUrl, { site })).toBe("loopback");
		expect(classifyDisallowedPublicRedirect("http://169.254.169.254/latest/meta-data", requestUrl, { site })).toBe(
			"loopback",
		);
		expect(classifyDisallowedPublicRedirect("http://[::1]/", requestUrl, { site })).toBe("loopback");
		expect(classifyDisallowedPublicRedirect(`${EXAMPLE_SITE}/login`, requestUrl, { site })).toBeNull();

		for (const location of ["https://evil.example/articles/x", "http://127.0.0.1/latest", `${EXAMPLE_SITE}/login`]) {
			const calls: string[] = [];
			const redirected = await verifyPublicArticleTranslation({
				site,
				articleId: ARTICLE_ID,
				targetLocale: TARGET,
				sourceLocale: SOURCE,
				revision: "rev-2",
				sourceArticleRevision: "rev-9",
				fetch: (async (input: RequestInfo | URL) => {
					calls.push(String(input));
					return new Response(null, { status: 302, headers: { location } });
				}) as unknown as typeof fetch,
			});
			expect(redirected.ok).toBe(false);
			if (!redirected.ok) expect(redirected.reason).toBe("redirect_denied");
			expect(calls).toEqual([requestUrl]);
		}
	});

	test("explicit allowHosts still replaces the default list when no site policy is passed", async () => {
		const seen: string[] = [];
		const verified = await verifyPublicArticleTranslation({
			publicBaseUrl: EXAMPLE_SITE,
			policy: { allowHosts: ["site.example.com"] },
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			sourceLocale: SOURCE,
			revision: "rev-2",
			sourceArticleRevision: "rev-9",
			fetch: (async (input: RequestInfo | URL) => {
				seen.push(String(input));
				return new Response(JSON.stringify(published({ canonical: undefined })), {
					status: 200,
					headers: { "content-type": "application/json" },
				});
			}) as unknown as typeof fetch,
		});
		expect(verified.ok).toBe(true);
		expect(seen).toEqual([`${EXAMPLE_SITE}/articles/${ARTICLE_ID}?lang=${TARGET}`]);

		const closed = await verifyPublicArticleTranslation({
			publicBaseUrl: "http://127.0.0.1:3018",
			policy: { allowHosts: [] },
			articleId: ARTICLE_ID,
			targetLocale: TARGET,
			revision: "rev-2",
			fetch: jsonFetch(published()),
		});
		expect(closed).toEqual({ ok: false, reason: "host_not_allowlisted" });
	});

	test("translation URL resolution reports an invalid locale before any fetch", () => {
		expect(
			resolvePublicTranslationVerifyUrl({
				site: { canonicalOrigin: EXAMPLE_SITE },
				articleId: ARTICLE_ID,
				targetLocale: "RU",
			}),
		).toEqual({ ok: false, reason: "locale_invalid" });
	});
});
