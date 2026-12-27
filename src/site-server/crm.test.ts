import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CRM_SQL_FILENAME, enqueueCrm, enqueueTourRequest } from './crm';

const lead = {
	type: 'lead_created' as const,
	eventId: 'f:1',
	source: 'homepage',
	email: ' QA+Form@Example.test ',
	originalCreatedAt: '2026-01-01',
};

describe('CRM transactional outbox (ported from webs-sdk 8eba736)', () => {
	test('accept minimal form and drop unrelated fields', async () => {
		const raw = { ...lead, password: 'omit', sourceUrl: 'https://example.test/?token=secret' };
		await enqueueCrm(async (_sql, values) => {
			expect(JSON.parse(values[1]!)).toEqual({
				...lead,
				email: 'qa+form@example.test',
				sourceUrl: 'https://example.test/',
				utm: {},
			});
		}, raw);
	});

	test('refuse implicit marketing consent', async () => {
		await expect(enqueueCrm(async () => {}, { ...lead, type: 'newsletter_subscribed' })).rejects.toThrow(
			'missing_consent_evidence',
		);
	});

	test('enqueueTourRequest supports phone-only without fabricated email', async () => {
		let capturedSql = '';
		let capturedValues: string[] = [];
		await enqueueTourRequest(
			async (sql, values) => {
				capturedSql = sql;
				capturedValues = values;
			},
			{
				siteId: '007',
				environment: 'production',
				eventId: 'tour_evt_20261226_001',
				inquiry: {
					tourId: 't1',
					tourTitle: 'Coast Escape',
					adults: 2,
					children: 0,
					name: 'Ana',
					phone: '+351900000000',
					channel: 'site',
					source: 'tour-page',
					locale: 'en',
					marketingConsent: false,
				},
			},
		);
		expect(capturedSql).toContain('webs_crm.tour_request');
		expect(capturedValues[0]).toBe('007');
		const payload = JSON.parse(capturedValues[3]!);
		expect(payload.email).toBeNull();
		expect(payload.phone).toBe('+351900000000');
		expect(payload.adults).toBe('2');
	});

	test('ships crm.sql alongside crm.ts', () => {
		const sql = readFileSync(join(import.meta.dir, CRM_SQL_FILENAME), 'utf8');
		expect(sql).toContain('create table if not exists webs_crm.outbox');
		expect(sql).toContain('webs_crm.capture_row');
		expect(sql).toContain('webs_crm.enqueue');
	});
});
