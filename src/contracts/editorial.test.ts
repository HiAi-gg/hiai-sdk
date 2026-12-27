import { describe, expect, it } from 'bun:test';
import { ARTICLE_BLOCK_TYPES, type ArticleBlock } from './editorial';

describe('editorial contracts', () => {
  it('keeps legacy block types while adding field-journal blocks', () => {
    expect(ARTICLE_BLOCK_TYPES).toContain('intro');
    expect(ARTICLE_BLOCK_TYPES).toContain('paragraph');
    expect(ARTICLE_BLOCK_TYPES).toContain('fact_callout');
    expect(ARTICLE_BLOCK_TYPES).toContain('technical_explanation');
    expect(ARTICLE_BLOCK_TYPES).toContain('source_list');
    expect(ARTICLE_BLOCK_TYPES).toContain('lead');
    expect(ARTICLE_BLOCK_TYPES).toContain('product_group');
    expect(ARTICLE_BLOCK_TYPES).toContain('look');
    expect(ARTICLE_BLOCK_TYPES).toContain('brand_reference');
    expect(ARTICLE_BLOCK_TYPES).toContain('full_bleed');
  });

  it('accepts a typed technical explanation block', () => {
    const block: ArticleBlock = {
      type: 'technical_explanation',
      html: 'Continuous torque density must exceed 35 Nm/kg.',
      formula: 'P_loss = I^2 R',
      label: 'THERMAL EFFICIENCY',
    };
    expect(block.type).toBe('technical_explanation');
  });
});
