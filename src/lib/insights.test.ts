import { describe, expect, it, vi } from 'vitest';
import { articlePath, categoryFor, fetchInsights, formatDate, reliabilitySeries, seriesPart, type InsightPost } from './insights';

const post: InsightPost = { id: 1, title: 'Example article', slug: 'example-article', excerpt: null, content: 'Example', author: 'John Svercek', publishedDate: null, createdAt: null, updatedAt: null };

describe('Insights publication routing', () => {
  it('provides a permanent path for published content', () => {
    expect(articlePath(post)).toBe('/insights/example-article');
  });
  it('recognizes series by exact title or planned slug', () => {
    expect(seriesPart({ ...post, slug: reliabilitySeries[0].slug })?.part).toBe(1);
    expect(seriesPart({ ...post, title: reliabilitySeries[1].title })?.part).toBe(2);
  });
  it('preserves older articles under relevant categories', () => {
    expect(categoryFor({ ...post, title: '17 short prompts for deeper thinking' })).toBe('Prompt Engineering');
    expect(categoryFor({ ...post, title: 'First Native Generated Post' })).toBe('AI Product Development');
    expect(categoryFor(post)).toBe('Other Insights');
  });
  it('does not show invalid dates', () => {
    expect(formatDate(null)).toBe('');
    expect(formatDate('invalid')).toBe('');
  });
  it('publishes the first article but not the second when the CMS has no posts', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));
    try {
      const posts = await fetchInsights();
      expect(posts.map(item => item.slug)).toEqual(['ai-instruction-drift']);
      expect(posts[0].draft).toBe(false);
      expect(formatDate(posts[0].publishedDate)).toBe('November 29, 2026');
    } finally { vi.unstubAllGlobals(); }
  });
});
