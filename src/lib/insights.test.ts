import { describe, expect, it, vi } from 'vitest';
import { articlePath, categoryFor, getInsights, formatDate, reliabilitySeries, seriesPart, type InsightPost } from './insights';

const post: InsightPost = { id: 1, title: 'Example article', slug: 'example-article', excerpt: null, content: 'Example', author: 'John Svercek', publishedDate: null, createdAt: null, updatedAt: null };

describe('Insights publication routing', () => {
  it('provides a permanent path for published content', () => {
    expect(articlePath(post)).toBe('/insights/example-article');
  });
  it('recognizes published series entries', () => {
    expect(seriesPart({ ...post, slug: reliabilitySeries[0].slug })?.part).toBe(1);
    expect(seriesPart({ ...post, title: 'Unpublished companion' })).toBeUndefined();
  });
  it('recognizes approved series and generic categories', () => {
    expect(categoryFor({ ...post, slug: reliabilitySeries[0].slug })).toBe('AI Reliability');
    expect(categoryFor(post)).toBe('Other Insights');
  });
  it('does not show invalid dates', () => {
    expect(formatDate(null)).toBe('');
    expect(formatDate('invalid')).toBe('');
  });
  it('publishes the first article but not the second when the CMS has no posts', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));
    try {
      const posts = getInsights();
      expect(posts.map(item => item.slug)).toEqual(['ai-instruction-drift']);
      expect(posts[0].draft).toBe(false);
      expect(formatDate(posts[0].publishedDate)).toBe('November 29, 2026');
    } finally { vi.unstubAllGlobals(); }
  });
});
