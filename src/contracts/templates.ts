/**
 * Data-only template manifest contract for Studio templates.
 * Strictly forbids functions, inline scripts, event handlers, and arbitrary exec strings.
 */
import { z } from 'zod';
import { SdkError, type SdkErrorIssue } from './errors';
import { FONT_PRESET_IDS, THEME_MODES, THEME_STYLES } from './prefs';

export const TEMPLATE_KINDS = [
	'storefront',
	'directory-local',
	'directory-resource',
	'travel-agency',
	'personal',
	'landing',
] as const;

export const TemplateKindSchema = z.enum(TEMPLATE_KINDS);
export type TemplateKind = z.infer<typeof TemplateKindSchema>;

export const TemplateRouteSchema = z.object({
	path: z.string().min(1),
	pageType: z.string().min(1),
	required: z.boolean().default(true),
});

export type TemplateRoute = z.infer<typeof TemplateRouteSchema>;

export const TemplateThemePresetSchema = z.object({
	id: z.string().min(1),
	label: z.string().min(1),
	mode: z.enum(THEME_MODES),
	style: z.enum(THEME_STYLES),
	palette: z.string().min(1),
	font: z.enum(FONT_PRESET_IDS),
});

export type TemplateThemePreset = z.infer<typeof TemplateThemePresetSchema>;

export const TemplateManifestSchema = z.object({
	id: z.string().min(1),
	version: z.string().min(1),
	kind: TemplateKindSchema,
	name: z.string().min(1),
	description: z.string().min(1),
	compatibleRendererVersions: z.array(z.string().min(1)).min(1),
	routes: z.array(TemplateRouteSchema).min(1),
	allowedBlockTypes: z.array(z.string().min(1)).min(1),
	blockVariants: z.record(z.string(), z.array(z.string().min(1))),
	requiredFields: z.array(z.string().min(1)),
	capabilities: z.array(z.string().min(1)),
	themePresets: z.array(TemplateThemePresetSchema),
	initialSettings: z.record(z.string(), z.unknown()),
});

export type TemplateManifest = z.infer<typeof TemplateManifestSchema>;

const UNSAFE_EXEC_PATTERNS: ReadonlyArray<{ label: string; re: RegExp }> = [
	{ label: 'script tag', re: /<\s*script\b/i },
	{ label: 'javascript: URL', re: /javascript\s*:/i },
	{ label: 'inline event handler', re: /\bon[a-z]+\s*=/i },
	{ label: 'eval() call', re: /\beval\s*\(/i },
	{ label: 'new Function()', re: /\bnew\s+Function\s*\(/i },
	{ label: 'template exec expression', re: /\$\{[^}]+\}/ },
];

function scanForUnsafeValues(value: unknown, path: string, issues: SdkErrorIssue[], depth = 0): void {
	if (depth > 20) {
		issues.push({ path, message: 'Manifest nesting depth exceeded maximum (20)', code: 'MAX_DEPTH' });
		return;
	}
	if (typeof value === 'function') {
		issues.push({ path, message: 'Functions are forbidden in data-only template manifests', code: 'FUNCTION_FORBIDDEN' });
		return;
	}
	if (typeof value === 'symbol' || typeof value === 'bigint') {
		issues.push({ path, message: `Unsupported non-JSON value type: ${typeof value}`, code: 'NON_JSON_VALUE' });
		return;
	}
	if (typeof value === 'string') {
		for (const p of UNSAFE_EXEC_PATTERNS) {
			if (p.re.test(value)) {
				issues.push({ path, message: `Unsafe executable content detected (${p.label})`, code: 'UNSAFE_STRING' });
				break;
			}
		}
		return;
	}
	if (Array.isArray(value)) {
		value.forEach((item, idx) => scanForUnsafeValues(item, `${path}[${idx}]`, issues, depth + 1));
		return;
	}
	if (value && typeof value === 'object') {
		for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
			const nextPath = path ? `${path}.${k}` : k;
			scanForUnsafeValues(v, nextPath, issues, depth + 1);
		}
	}
}

/**
 * Validates that a template manifest is strictly data-only (no functions,
 * scripts, event handlers, or arbitrary exec templates) and conforms to schema.
 */
export function assertSafeTemplateManifest(input: unknown): TemplateManifest {
	const issues: SdkErrorIssue[] = [];
	scanForUnsafeValues(input, '', issues);
	if (issues.length > 0) {
		throw new SdkError({
			code: 'validation',
			apiCode: 'VALIDATION_FAILED',
			message: `Template manifest contains forbidden executable data at ${issues[0].path || 'root'}: ${issues[0].message}`,
			issues,
		});
	}
	const parsed = TemplateManifestSchema.safeParse(input);
	if (!parsed.success) {
		const zodIssues: SdkErrorIssue[] = parsed.error.issues.map((issue) => ({
			path: issue.path.join('.'),
			message: issue.message,
			code: issue.code,
		}));
		throw new SdkError({
			code: 'validation',
			apiCode: 'VALIDATION_FAILED',
			message: `Invalid template manifest: ${zodIssues[0]?.message ?? 'schema mismatch'}`,
			issues: zodIssues,
		});
	}
	return parsed.data;
}
