import { describe, expect, it } from 'bun:test';
import {
  CANONICAL_LANGUAGE_CODES,
  CANONICAL_LANGUAGES,
  TOP_WORLD_LANGUAGE_CODES,
  TOP_WORLD_LANGUAGES,
  createT,
  createSiteLanguageModel,
  getLanguageDir,
  isRtlLanguage,
  langToOgLocale,
  normalizeLanguageCode,
} from './i18n';

describe('i18n contract', () => {
  it('covers the 24-language set with Portugal for pt', () => {
    expect(CANONICAL_LANGUAGE_CODES).toHaveLength(24);
    expect(CANONICAL_LANGUAGES).toHaveLength(24);
    expect(CANONICAL_LANGUAGES.find((l) => l.code === 'pt')?.flagCountry).toBe('pt');
    expect(normalizeLanguageCode('pt-BR')).toBe('pt');
    expect(normalizeLanguageCode('en-GB')).toBe('en');
  });

  it('maps OG locale and RTL', () => {
    expect(langToOgLocale('pt')).toBe('pt_PT');
    expect(langToOgLocale('en')).toBe('en_US');
    expect(isRtlLanguage('ar')).toBe(true);
    expect(isRtlLanguage('en')).toBe(false);
  });

  it('createT prefers copy over echoed keys', () => {
    const t = createT({ 'hero.cta': 'Get Involved' });
    expect(t('hero.cta', 'Join')).toBe('Get Involved');
    expect(t('hero.cta', '')).toBe('Get Involved');
    expect(t('missing', 'Fallback')).toBe('Fallback');
    expect(t('hero.cta')).toBe('Get Involved');
    const echoed = createT({ 'hero.cta': 'hero.cta' });
    expect(echoed('hero.cta', 'Join')).toBe('Join');
  });

  it('exposes the top 10 world languages matching hiai-ui with RTL direction', () => {
    expect(TOP_WORLD_LANGUAGE_CODES).toEqual(['en', 'pt', 'ru', 'es', 'fr', 'zh', 'hi', 'ar', 'bn', 'id']);
    expect(TOP_WORLD_LANGUAGES).toHaveLength(10);
    expect(getLanguageDir('ar')).toBe('rtl');
    expect(getLanguageDir('ar-SA')).toBe('rtl');
    expect(getLanguageDir('en')).toBe('ltr');
    expect(TOP_WORLD_LANGUAGES.find((l) => l.code === 'ar')?.dir).toBe('rtl');
  });

  it('builds a language model from site settings', () => {
    const model = createSiteLanguageModel({
      defaultLanguage: 'en',
      availableLanguages: ['en', 'pt', 'ru', 'en'],
    });
    expect(model.availableLanguages).toEqual(['en', 'pt', 'ru']);
    expect(model.isMultilingual).toBe(true);
  });
});
